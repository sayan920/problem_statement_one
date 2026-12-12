import { promises as fs } from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  AnalyticsEvent,
  AnalyticsEventType,
  FunnelStats,
  GameSession,
} from "./types";
import { createShortId } from "./sanitize";

interface LocalStoreData {
  sessions: Record<string, GameSession>;
  events: AnalyticsEvent[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

// In-memory cache so even read-only serverless runtimes work cleanly
const memoryStore: LocalStoreData = {
  sessions: {},
  events: [],
};

let supabaseClient: SupabaseClient | null | undefined;

function getSupabase(): SupabaseClient | null {
  if (supabaseClient !== undefined) return supabaseClient;
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (url && key) {
    supabaseClient = createClient(url, key, {
      auth: { persistSession: false },
    });
  } else {
    supabaseClient = null;
  }
  return supabaseClient;
}

async function readLocalStore(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalStoreData;
    return {
      sessions: parsed.sessions ?? {},
      events: Array.isArray(parsed.events) ? parsed.events : [],
    };
  } catch {
    return memoryStore;
  }
}

async function writeLocalStore(data: LocalStoreData): Promise<void> {
  memoryStore.sessions = data.sessions;
  memoryStore.events = data.events;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Ignore read-only filesystem errors; memoryStore remains intact
  }
}

export async function saveSession(session: GameSession): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("sessions").upsert({
      id: session.id,
      brand_name: session.brandName,
      brand_url: session.brandUrl,
      brand_pitch: session.brandPitch,
      vibe: session.vibe,
      source_mode: session.sourceMode,
      rounds: session.rounds,
      brand_memory_tip: session.brandMemoryTip ?? null,
      banned_words: session.bannedWords ?? null,
      answers: session.answers ?? null,
      score: session.score ?? null,
      verdict: session.verdict ?? null,
      referred_by_session_id: session.referredBySessionId,
      utm_source: session.utmSource,
      created_at: session.createdAt,
      completed_at: session.completedAt ?? null,
    });
    if (!error) return;
  }

  const data = await readLocalStore();
  data.sessions[session.id] = session;
  await writeLocalStore(data);
}

export async function getSession(id: string): Promise<GameSession | null> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("sessions")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return {
        id: data.id,
        brandName: data.brand_name,
        brandUrl: data.brand_url,
        brandPitch: data.brand_pitch,
        vibe: data.vibe,
        sourceMode: data.source_mode,
        rounds: data.rounds,
        brandMemoryTip: data.brand_memory_tip ?? undefined,
        bannedWords: data.banned_words ?? undefined,
        answers: data.answers ?? undefined,
        score: data.score ?? undefined,
        verdict: data.verdict ?? undefined,
        referredBySessionId: data.referred_by_session_id,
        utmSource: data.utm_source,
        createdAt: data.created_at,
        completedAt: data.completed_at ?? undefined,
      };
    }
  }

  const local = await readLocalStore();
  return local.sessions[id] ?? null;
}

export async function recordEvent(params: {
  sessionId?: string | null;
  eventType: AnalyticsEventType;
  utmSource?: string | null;
}): Promise<void> {
  const evt: AnalyticsEvent = {
    id: createShortId(),
    sessionId: params.sessionId ?? null,
    eventType: params.eventType,
    utmSource: params.utmSource ?? null,
    createdAt: new Date().toISOString(),
  };

  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("events").insert({
      id: evt.id,
      session_id: evt.sessionId,
      event_type: evt.eventType,
      utm_source: evt.utmSource,
      created_at: evt.createdAt,
    });
    if (!error) return;
  }

  const local = await readLocalStore();
  local.events.push(evt);
  // Keep local event log bounded
  if (local.events.length > 5000) {
    local.events = local.events.slice(-5000);
  }
  await writeLocalStore(local);
}

export async function getFunnelStats(): Promise<FunnelStats> {
  const sb = getSupabase();
  let events: Array<{ eventType: AnalyticsEventType }> = [];
  let totalSessions = 0;
  let referredSessions = 0;

  if (sb) {
    const [evtRes, sessRes, refRes] = await Promise.all([
      sb.from("events").select("event_type"),
      sb.from("sessions").select("id", { count: "exact", head: true }),
      sb
        .from("sessions")
        .select("id", { count: "exact", head: true })
        .not("referred_by_session_id", "is", null),
    ]);

    if (!evtRes.error && evtRes.data) {
      events = evtRes.data.map((row) => ({
        eventType: row.event_type as AnalyticsEventType,
      }));
      totalSessions = sessRes.count ?? 0;
      referredSessions = refRes.count ?? 0;
    }
  }

  if (events.length === 0 && totalSessions === 0) {
    const local = await readLocalStore();
    const sessionValues = Object.values(local.sessions);
    totalSessions = sessionValues.length;
    referredSessions = sessionValues.filter(
      (s) => Boolean(s.referredBySessionId)
    ).length;
    events = local.events.map((e) => ({ eventType: e.eventType }));
  }

  const count = (type: AnalyticsEventType) =>
    events.filter((e) => e.eventType === type).length;

  const totalPageViews = count("page_view");
  const gamesStarted = Math.max(count("game_start"), totalSessions);
  const gamesCompleted = count("game_complete");
  const cardsDownloaded = count("card_downloaded");
  const sharesClicked = count("share_clicked");
  const waitlistClicked = count("waitlist_clicked");

  const safeDiv = (num: number, den: number) =>
    den > 0 ? Number((num / den).toFixed(2)) : 0;

  return {
    totalPageViews,
    gamesStarted,
    gamesCompleted,
    cardsDownloaded,
    sharesClicked,
    waitlistClicked,
    referredSessions,
    completionRate: safeDiv(gamesCompleted, gamesStarted),
    shareRate: safeDiv(cardsDownloaded + sharesClicked, gamesCompleted),
    kFactor: safeDiv(referredSessions, gamesStarted),
    waitlistConversion: safeDiv(waitlistClicked, gamesCompleted),
  };
}
