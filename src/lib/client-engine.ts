import { findPreset, getPresetRounds } from "./presets";
import type {
  BlindTestRound,
  GameSession,
  SourceMode,
  VerdictResult,
  VibeTag,
} from "./types";
import { shuffleChoices } from "./verdict";

export interface GeneratedBlindTest {
  rounds: BlindTestRound[];
  brandMemoryTip: string;
  bannedWords: string[];
  sourceMode: SourceMode;
}

const VIBE_STYLE_GUIDE: Record<
  VibeTag,
  {
    igAuthentic: (b: string, p: string) => string;
    heroAuthentic: (b: string, p: string) => string;
    replyAuthentic: (b: string) => string;
    tip: (b: string) => string;
    banned: string[];
  }
> = {
  Bold: {
    igAuthentic: (b, p) =>
      `${b} wasn't built to whisper in a crowded feed. ${p ? `${p}. ` : ""}Zero apologies.`,
    heroAuthentic: (b, p) =>
      `${b}: built for people who hate boring${p ? ` — ${p.toLowerCase()}` : ""}.`,
    replyAuthentic: (b) =>
      `Not our best moment—and ${b} doesn't hide behind templates. DM your order #, fixing it today.`,
    tip: (b) =>
      `Keep ${b}'s edge razor-sharp: lead with a strong point of view and cut every polite corporate filler.`,
    banned: ["empowering", "elevate", "seamless"],
  },
  Witty: {
    igAuthentic: (b, p) =>
      `Your feed didn't ask for another beige brand. Lucky you, ${b} showed up${p ? ` (${p})` : ""}.`,
    heroAuthentic: (b, p) =>
      `${b}. ${p || "Less agency fluff, more stuff you actually wanted."}`,
    replyAuthentic: (b) =>
      `Ouch, we fumbled that one. Drop your details in DMs—${b} owes you a proper fix, not a copy-paste apology.`,
    tip: (b) =>
      `Anchor ${b}'s voice in specific, human observations—if a rival could paste it untouched, kill it.`,
    banned: ["game-changer", "redefine", "next-gen"],
  },
  Luxury: {
    igAuthentic: (b, p) =>
      `Quiet details outlast loud trends. ${b}${p ? ` — ${p}` : ""}.`,
    heroAuthentic: (b, p) =>
      `${b}. Considered craft${p ? `, ${p.toLowerCase()}` : ", never hurried"}.`,
    replyAuthentic: (b) =>
      `This falls short of ${b}'s standard. Please message us directly—a specialist will resolve it personally.`,
    tip: (b) =>
      `For ${b}, restraint is status: replace hyperbolic adjectives ('world-class', 'bespoke') with tactile specifics.`,
    banned: ["bespoke luxury", "unmatched excellence", "elevate"],
  },
  Minimal: {
    igAuthentic: (b, p) =>
      `${b.toLowerCase()}: ${p ? p.toLowerCase() : "do one thing well. skip the noise."}`,
    heroAuthentic: (b, p) =>
      `${p || `${b}: made to be used, not explained.`}`,
    replyAuthentic: (b) =>
      `That's on us. Send your order ID via DM and ${b} will sort it right away.`,
    tip: (b) =>
      `Cut ${b}'s copy by 40%: short lowercase truths beat bloated three-line agency taglines.`,
    banned: ["holistic", "synergy", "curated experience"],
  },
  Chaotic: {
    igAuthentic: (b, p) =>
      `Braincells: 2. Vibe: feral. ${b} really dropped ${p ? p.toLowerCase() : "this"} at 2 AM.`,
    heroAuthentic: (b, p) =>
      `Welcome to ${b}. ${p || "Unhinged standards, weirdly dependable results."}`,
    replyAuthentic: (b) =>
      `Screaming internally—that was totally on ${b}. Slide into DMs with your order #, fixing it ASAP.`,
    tip: (b) =>
      `Document ${b}'s chaos boundaries in Brand Memory so freelancers stay funny without going off-brand.`,
    banned: ["thought-leading", "streamlined", "crafted with passion"],
  },
  Desi: {
    igAuthentic: (b, p) =>
      `Mummy bhi approve karegi, group chat bhi forward karega. ${b}${p ? ` — ${p}` : ""}.`,
    heroAuthentic: (b, p) =>
      `${b}: desi dil, zero drama.${p ? ` ${p}.` : ""}`,
    replyAuthentic: (b) =>
      `Arre yaar, galti ${b} ki hai! DM mein order ID bhejo—aaj hi sort karte hain.`,
    tip: (b) =>
      `Let ${b} sound like real Indian conversations—ban translated Western ad-speak from every brief.`,
    banned: ["elevate your lifestyle", "crafted with love", "seamless"],
  },
};

export function createClientBlindTest(params: {
  brandName: string;
  brandUrl: string | null;
  brandPitch: string;
  vibe: VibeTag;
}): GeneratedBlindTest {
  const preset = findPreset(params.brandName);
  if (preset && !params.brandPitch) {
    return {
      rounds: getPresetRounds(preset),
      brandMemoryTip: preset.brandMemoryTip,
      bannedWords: preset.bannedWords,
      sourceMode: "preset",
    };
  }

  const style = VIBE_STYLE_GUIDE[params.vibe] ?? VIBE_STYLE_GUIDE.Witty;
  const hostHint = params.brandUrl
    ? (() => {
        try {
          return new URL(params.brandUrl).hostname.replace(/^www\./, "");
        } catch {
          return "";
        }
      })()
    : "";

  const contextHint = params.brandPitch || (hostHint ? `live at ${hostHint}` : "");

  const rounds: BlindTestRound[] = [
    {
      roundNumber: 1,
      channelLabel: "Round 1 · Instagram Hook",
      promptContext: `Stopping a thumb mid-scroll for ${params.brandName}.`,
      choices: shuffleChoices([
        {
          id: "r1-auth",
          kind: "authentic",
          text: style.igAuthentic(params.brandName, contextHint),
          reaction: `Spot on—that actually carries ${params.brandName}'s ${params.vibe.toLowerCase()} pulse.`,
        },
        {
          id: "r1-slop",
          kind: "chatgpt_slop",
          text: `Elevate your everyday lifestyle with ${params.brandName}—where innovation meets seamless quality!`,
          reaction: "Caught by ChatGPT Slop! 'Elevate + seamless' is AI default mode.",
        },
        {
          id: "r1-cliche",
          kind: "cliche_competitor",
          text: `FLASH SALE! Flat 30% OFF across ${params.brandName} today only—Shop Now!!`,
          reaction: "Ouch—that's generic discount noise anyone could run.",
        },
      ]),
    },
    {
      roundNumber: 2,
      channelLabel: "Round 2 · Homepage Hero",
      promptContext: `First headline above the fold on ${params.brandName}'s site.`,
      choices: shuffleChoices([
        {
          id: "r2-auth",
          kind: "authentic",
          text: style.heroAuthentic(params.brandName, contextHint),
          reaction: "Clean pick. Sounds like a real founder wrote it, not an agency deck.",
        },
        {
          id: "r2-slop",
          kind: "chatgpt_slop",
          text: `${params.brandName}: Redefining the modern ecosystem with next-gen, customer-centric solutions.`,
          reaction: "Pure AI Slop! Zero human beings talk like 'customer-centric ecosystem'.",
        },
        {
          id: "r2-cliche",
          kind: "cliche_competitor",
          text: "India's Fastest-Growing D2C Destination · Crafted With Passion Since Day One.",
          reaction: "Trapped! Every brand on Instagram claims 'crafted with passion'.",
        },
      ]),
    },
    {
      roundNumber: 3,
      channelLabel: "Round 3 · Angry Customer Reply",
      promptContext: `Replying to a spicy tweet about a delayed order from ${params.brandName}.`,
      choices: shuffleChoices([
        {
          id: "r3-auth",
          kind: "authentic",
          text: style.replyAuthentic(params.brandName),
          reaction: "Nailed it! Human accountability without sounding like a robot.",
        },
        {
          id: "r3-slop",
          kind: "chatgpt_slop",
          text: "We sincerely apologize for the inconvenience caused and remain committed to delivering excellence.",
          reaction: "Busted! That's a 100% synthetic customer-support bot.",
        },
        {
          id: "r3-cliche",
          kind: "cliche_competitor",
          text: "Hi! Please email support@helpdesk with your ticket ID and expect a reply in 48–72 hours.",
          reaction: "Wrong vibe—that reads like an automated telecom rejection.",
        },
      ]),
    },
  ];

  return {
    rounds,
    brandMemoryTip: style.tip(params.brandName),
    bannedWords: style.banned,
    sourceMode: params.brandUrl ? "scraped" : "pitch_ai",
  };
}

interface CompactSharePayload {
  i: string;
  b: string;
  v: VibeTag;
  s: number;
  r: VerdictResult;
  c: string;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlToBytes(b64u: string): Uint8Array {
  const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encodes a completed verdict into a compact UTF-8-safe base64url query string
 * so shared links work 100% statically on GitHub Pages without a backend DB.
 */
export function encodeSessionForUrl(session: GameSession): string {
  if (!session.verdict) return "";
  const payload: CompactSharePayload = {
    i: session.id,
    b: session.brandName,
    v: session.vibe,
    s: session.score ?? session.verdict.score,
    r: session.verdict,
    c: session.createdAt,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeSessionFromUrl(encoded: string): GameSession | null {
  try {
    const bytes = base64UrlToBytes(encoded.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as CompactSharePayload;
    if (!parsed?.i || !parsed?.b || !parsed?.r) return null;
    return {
      id: parsed.i,
      brandName: parsed.b,
      brandUrl: null,
      brandPitch: null,
      vibe: parsed.v ?? "Witty",
      sourceMode: "preset",
      rounds: [],
      score: parsed.s,
      verdict: parsed.r,
      referredBySessionId: null,
      utmSource: null,
      createdAt: parsed.c || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
