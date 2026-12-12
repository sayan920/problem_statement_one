import { createShortId } from "./sanitize";
import type {
  AnalyticsEvent,
  AnalyticsEventType,
  FunnelStats,
  GameSession,
} from "./types";

const SESSIONS_KEY = "jammie_jimjam_sessions_v1";
const EVENTS_KEY = "jammie_jimjam_events_v1";

const memorySessions: Record<string, GameSession> = {};
let memoryEvents: AnalyticsEvent[] = [];

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/private-mode errors; memory fallback still holds data
  }
}

export function saveClientSession(session: GameSession): void {
  memorySessions[session.id] = session;
  const all = readStorage<Record<string, GameSession>>(SESSIONS_KEY, {});
  all[session.id] = session;
  // Keep latest 50 sessions in localStorage
  const keys = Object.keys(all);
  if (keys.length > 50) {
    delete all[keys[0]];
  }
  writeStorage(SESSIONS_KEY, all);
}

export function getClientSession(id: string): GameSession | null {
  if (memorySessions[id]) return memorySessions[id];
  const all = readStorage<Record<string, GameSession>>(SESSIONS_KEY, {});
  return all[id] ?? null;
}

export function recordClientEvent(params: {
  sessionId?: string | null;
  eventType: AnalyticsEventType;
  utmSource?: string | null;
}): void {
  const evt: AnalyticsEvent = {
    id: createShortId(),
    sessionId: params.sessionId ?? null,
    eventType: params.eventType,
    utmSource: params.utmSource ?? null,
    createdAt: new Date().toISOString(),
  };

  memoryEvents.push(evt);
  const all = readStorage<AnalyticsEvent[]>(EVENTS_KEY, []);
  all.push(evt);
  if (all.length > 1000) {
    all.splice(0, all.length - 1000);
  }
  memoryEvents = all;
  writeStorage(EVENTS_KEY, all);
}

export function getClientFunnelStats(): FunnelStats {
  const sessions = readStorage<Record<string, GameSession>>(
    SESSIONS_KEY,
    memorySessions
  );
  const events = readStorage<AnalyticsEvent[]>(EVENTS_KEY, memoryEvents);

  const sessionValues = Object.values(sessions);
  const totalSessions = sessionValues.length;
  const referredSessions = sessionValues.filter((s) =>
    Boolean(s.referredBySessionId)
  ).length;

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
