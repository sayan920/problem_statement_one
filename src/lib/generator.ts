import type {
  BlindTestRound,
  SourceMode,
  VibeTag,
} from "./types";
import { findPreset, getPresetRounds } from "./presets";
import { scrapeBrandContext } from "./scraper";
import { shuffleChoices } from "./verdict";

export interface GeneratedBlindTest {
  rounds: BlindTestRound[];
  brandMemoryTip: string;
  bannedWords: string[];
  sourceMode: SourceMode;
}

interface GeminiPayload {
  rounds: Array<{
    roundNumber: number;
    channelLabel: string;
    promptContext: string;
    authentic: { text: string; reaction: string };
    chatgptSlop: { text: string; reaction: string };
    clicheCompetitor: { text: string; reaction: string };
  }>;
  brandMemoryTip: string;
  bannedWords: string[];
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

function synthesizeFallbackTest(params: {
  brandName: string;
  vibe: VibeTag;
  pitch: string;
  scrapedSummary: string;
  sourceMode: SourceMode;
}): GeneratedBlindTest {
  const { brandName, vibe, pitch, scrapedSummary, sourceMode } = params;
  const style = VIBE_STYLE_GUIDE[vibe] ?? VIBE_STYLE_GUIDE.Witty;

  const contextHint =
    pitch ||
    (scrapedSummary ? scrapedSummary.split("|")[0]?.trim().slice(0, 72) : "");

  const rounds: BlindTestRound[] = [
    {
      roundNumber: 1,
      channelLabel: "Round 1 · Instagram Hook",
      promptContext: `Stopping a thumb mid-scroll for ${brandName}.`,
      choices: shuffleChoices([
        {
          id: "r1-auth",
          kind: "authentic",
          text: style.igAuthentic(brandName, contextHint),
          reaction: `Spot on—that actually carries ${brandName}'s ${vibe.toLowerCase()} pulse.`,
        },
        {
          id: "r1-slop",
          kind: "chatgpt_slop",
          text: `Elevate your everyday lifestyle with ${brandName}—where innovation meets seamless quality!`,
          reaction: "Caught by ChatGPT Slop! 'Elevate + seamless' is AI default mode.",
        },
        {
          id: "r1-cliche",
          kind: "cliche_competitor",
          text: `FLASH SALE! Flat 30% OFF across ${brandName} today only—Shop Now!!`,
          reaction: "Ouch—that's generic discount noise anyone could run.",
        },
      ]),
    },
    {
      roundNumber: 2,
      channelLabel: "Round 2 · Homepage Hero",
      promptContext: `First headline above the fold on ${brandName}'s site.`,
      choices: shuffleChoices([
        {
          id: "r2-auth",
          kind: "authentic",
          text: style.heroAuthentic(brandName, contextHint),
          reaction: `Clean pick. Sounds like a real founder wrote it, not an agency deck.`,
        },
        {
          id: "r2-slop",
          kind: "chatgpt_slop",
          text: `${brandName}: Redefining the modern ecosystem with next-gen, customer-centric solutions.`,
          reaction: "Pure AI Slop! Zero human beings talk like 'customer-centric ecosystem'.",
        },
        {
          id: "r2-cliche",
          kind: "cliche_competitor",
          text: `India's Fastest-Growing D2C Destination · Crafted With Passion Since Day One.`,
          reaction: "Trapped! Every brand on Instagram claims 'crafted with passion'.",
        },
      ]),
    },
    {
      roundNumber: 3,
      channelLabel: "Round 3 · Angry Customer Reply",
      promptContext: `Replying to a spicy tweet about a delayed order from ${brandName}.`,
      choices: shuffleChoices([
        {
          id: "r3-auth",
          kind: "authentic",
          text: style.replyAuthentic(brandName),
          reaction: `Nailed it! Human accountability without sounding like a robot.`,
        },
        {
          id: "r3-slop",
          kind: "chatgpt_slop",
          text: `We sincerely apologize for the inconvenience caused and remain committed to delivering excellence.`,
          reaction: "Busted! That's a 100% synthetic customer-support bot.",
        },
        {
          id: "r3-cliche",
          kind: "cliche_competitor",
          text: `Hi! Please email support@helpdesk with your ticket ID and expect a reply in 48–72 hours.`,
          reaction: "Wrong vibe—that reads like an automated telecom rejection.",
        },
      ]),
    },
  ];

  return {
    rounds,
    brandMemoryTip: style.tip(brandName),
    bannedWords: style.banned,
    sourceMode,
  };
}

async function generateWithGemini(params: {
  brandName: string;
  vibe: VibeTag;
  pitch: string;
  scrapedSummary: string;
}): Promise<GeminiPayload | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const systemInstruction = [
    "You are the razor-sharp comedy & brand-voice engine behind 'Jammie's Jim Jam', a 45-second Brand Blind Test for Indian founders and marketers.",
    "Rules:",
    "1. Never use profanity, slurs, defamation, fake revenue claims, or personal attacks. Roast only marketing clichés, WhatsApp brief chaos, and ChatGPT buzzwords.",
    "2. Generate 3 rounds: Round 1 = Instagram Hook, Round 2 = Homepage Hero, Round 3 = Angry Customer Reply.",
    "3. In every round, write 3 distinct, punchy options (max 140 chars each):",
    "   - authentic: genuinely captures the brand's requested vibe and real context.",
    "   - chatgptSlop: painfully generic AI copy full of 'elevate', 'seamless', 'redefine', 'ecosystem'.",
    "   - clicheCompetitor: lazy agency/discount-banner cliché anyone could run.",
    "4. Write a short witty micro-reaction (max 110 chars) for each choice.",
    "5. Provide 1 sharp Brand Memory tip and 3 concrete banned words/phrases this brand should ban.",
  ].join("\n");

  const userPrompt = JSON.stringify({
    brandName: params.brandName,
    requestedVibe: params.vibe,
    founderPitch: params.pitch || null,
    websiteCopyExcerpt: params.scrapedSummary || null,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7500);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.9,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            required: ["rounds", "brandMemoryTip", "bannedWords"],
            properties: {
              rounds: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  required: [
                    "roundNumber",
                    "channelLabel",
                    "promptContext",
                    "authentic",
                    "chatgptSlop",
                    "clicheCompetitor",
                  ],
                  properties: {
                    roundNumber: { type: "INTEGER" },
                    channelLabel: { type: "STRING" },
                    promptContext: { type: "STRING" },
                    authentic: {
                      type: "OBJECT",
                      required: ["text", "reaction"],
                      properties: {
                        text: { type: "STRING" },
                        reaction: { type: "STRING" },
                      },
                    },
                    chatgptSlop: {
                      type: "OBJECT",
                      required: ["text", "reaction"],
                      properties: {
                        text: { type: "STRING" },
                        reaction: { type: "STRING" },
                      },
                    },
                    clicheCompetitor: {
                      type: "OBJECT",
                      required: ["text", "reaction"],
                      properties: {
                        text: { type: "STRING" },
                        reaction: { type: "STRING" },
                      },
                    },
                  },
                },
              },
              brandMemoryTip: { type: "STRING" },
              bannedWords: {
                type: "ARRAY",
                items: { type: "STRING" },
              },
            },
          },
        },
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) return null;

    const parsed = JSON.parse(rawJson) as GeminiPayload;
    if (!Array.isArray(parsed.rounds) || parsed.rounds.length !== 3) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function createBlindTest(params: {
  brandName: string;
  brandUrl: string | null;
  brandPitch: string;
  vibe: VibeTag;
}): Promise<GeneratedBlindTest> {
  // 1. Instant famous brand preset check (zero latency, curated wit)
  const preset = findPreset(params.brandName);
  if (preset && !params.brandPitch) {
    return {
      rounds: getPresetRounds(preset),
      brandMemoryTip: preset.brandMemoryTip,
      bannedWords: preset.bannedWords,
      sourceMode: "preset",
    };
  }

  // 2. Attempt lightweight website scrape if URL provided
  let scrapedSummary = "";
  let scrapeSuccess = false;
  if (params.brandUrl) {
    const scraped = await scrapeBrandContext(params.brandUrl);
    if (scraped.ok) {
      scrapedSummary = scraped.summaryText;
      scrapeSuccess = true;
    }
  }

  // 3. Try Gemini Flash generation when API key is present
  const aiResult = await generateWithGemini({
    brandName: params.brandName,
    vibe: params.vibe,
    pitch: params.brandPitch,
    scrapedSummary,
  });

  if (aiResult) {
    const rounds: BlindTestRound[] = aiResult.rounds.map((r, idx) => {
      const roundNum = (idx + 1) as 1 | 2 | 3;
      const defaultLabels: Record<1 | 2 | 3, string> = {
        1: "Round 1 · Instagram Hook",
        2: "Round 2 · Homepage Hero",
        3: "Round 3 · Angry Customer Reply",
      };
      return {
        roundNumber: roundNum,
        channelLabel: r.channelLabel || defaultLabels[roundNum],
        promptContext: r.promptContext || `Testing ${params.brandName}'s voice.`,
        choices: shuffleChoices([
          {
            id: `r${roundNum}-auth`,
            kind: "authentic",
            text: r.authentic.text,
            reaction: r.authentic.reaction,
          },
          {
            id: `r${roundNum}-slop`,
            kind: "chatgpt_slop",
            text: r.chatgptSlop.text,
            reaction: r.chatgptSlop.reaction,
          },
          {
            id: `r${roundNum}-cliche`,
            kind: "cliche_competitor",
            text: r.clicheCompetitor.text,
            reaction: r.clicheCompetitor.reaction,
          },
        ]),
      };
    });

    return {
      rounds,
      brandMemoryTip: aiResult.brandMemoryTip,
      bannedWords: (aiResult.bannedWords ?? []).slice(0, 3),
      sourceMode: scrapeSuccess ? "scraped" : "pitch_ai",
    };
  }

  // 4. Guaranteed graceful offline/local synthesizer fallback
  return synthesizeFallbackTest({
    brandName: params.brandName,
    vibe: params.vibe,
    pitch: params.brandPitch,
    scrapedSummary,
    sourceMode: scrapeSuccess ? "scraped" : "fallback_ai",
  });
}
