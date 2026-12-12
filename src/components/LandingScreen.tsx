"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Sparkles, Zap } from "lucide-react";
import { createClientBlindTest } from "@/lib/client-engine";
import { recordClientEvent, saveClientSession } from "@/lib/client-store";
import {
  createShortId,
  sanitizeBrandUrl,
  sanitizeSlug,
  sanitizeText,
  sanitizeVibe,
} from "@/lib/sanitize";
import type { BlindTestRound, GameSession, SourceMode, VibeTag } from "@/lib/types";
import { GravityDropCanvas } from "./GravityDropCanvas";

const VIBES: VibeTag[] = ["Bold", "Witty", "Luxury", "Minimal", "Chaotic", "Desi"];

const LOADING_QUIPS = [
  "Reading your brand's vibe...",
  "Deleting empty agency buzzwords...",
  "Hiding ChatGPT slop in plain sight...",
];

const FAMOUS_CHIPS = [
  { name: "Zomato", vibe: "Witty" as VibeTag },
  { name: "boAt", vibe: "Bold" as VibeTag },
  { name: "CRED", vibe: "Minimal" as VibeTag },
];

export interface StartedGamePayload {
  sessionId: string;
  brandName: string;
  vibe: VibeTag;
  sourceMode: SourceMode;
  rounds: BlindTestRound[];
}

interface LandingScreenProps {
  referredBy: string | null;
  utmSource: string | null;
  onGameStarted: (payload: StartedGamePayload) => void;
}

function looksLikeUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  return /^https?:\/\//i.test(trimmed) || /\.[a-z]{2,}$/i.test(trimmed);
}

export function LandingScreen({
  referredBy,
  utmSource,
  onGameStarted,
}: LandingScreenProps) {
  const [brandName, setBrandName] = useState("");
  const [urlOrPitch, setUrlOrPitch] = useState("");
  const [vibe, setVibe] = useState<VibeTag>("Witty");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingIdx, setLoadingIdx] = useState(0);

  function launchGame(params: {
    name: string;
    extra: string;
    chosenVibe: VibeTag;
  }) {
    const cleanName = sanitizeText(params.name, 60);
    if (!cleanName) {
      setError("Enter a brand—even your imaginary side hustle works.");
      return;
    }

    setError(null);
    setIsLoading(true);
    setLoadingIdx(0);

    const extra = params.extra.trim();
    const isUrl = looksLikeUrl(extra);
    const cleanUrl = isUrl ? sanitizeBrandUrl(extra) : null;
    const cleanPitch = isUrl ? "" : sanitizeText(extra, 140);
    const cleanVibe = sanitizeVibe(params.chosenVibe);

    const generated = createClientBlindTest({
      brandName: cleanName,
      brandUrl: cleanUrl,
      brandPitch: cleanPitch,
      vibe: cleanVibe,
    });

    const sessionId = createShortId();
    const cleanUtm = sanitizeSlug(utmSource);
    const session: GameSession = {
      id: sessionId,
      brandName: cleanName,
      brandUrl: cleanUrl,
      brandPitch: cleanPitch || null,
      vibe: cleanVibe,
      sourceMode: generated.sourceMode,
      rounds: generated.rounds,
      brandMemoryTip: generated.brandMemoryTip,
      bannedWords: generated.bannedWords,
      referredBySessionId: sanitizeSlug(referredBy),
      utmSource: cleanUtm,
      createdAt: new Date().toISOString(),
    };

    saveClientSession(session);
    recordClientEvent({
      sessionId,
      eventType: "game_start",
      utmSource: cleanUtm,
    });

    const ticker = setInterval(() => {
      setLoadingIdx((prev) => (prev + 1) % LOADING_QUIPS.length);
    }, 320);

    setTimeout(() => {
      clearInterval(ticker);
      onGameStarted({
        sessionId,
        brandName: cleanName,
        vibe: cleanVibe,
        sourceMode: generated.sourceMode,
        rounds: generated.rounds,
      });
    }, 650);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    launchGame({
      name: brandName,
      extra: urlOrPitch,
      chosenVibe: vibe,
    });
  }

  return (
    <div className="poster-grid flex min-h-[100dvh] flex-col justify-between">
      {/* Top Banner */}
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-jammie-ink bg-jammie-acid px-3 py-1 shadow-brutal-sm">
            <Sparkles className="h-3.5 w-3.5 text-jammie-ink" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-tight">
              Jammie ke Jim Jam pe swagat hai
            </span>
          </div>
          <span className="rounded-md border-2 border-jammie-ink bg-white px-2 py-0.5 font-mono text-[11px] font-bold">
            45 SEC
          </span>
        </div>

        {/* Hero Headline */}
        <div className="mt-4">
          <h1 className="font-display text-[32px] font-extrabold leading-[1.02] tracking-tight text-jammie-ink">
            Can you spot{" "}
            <span className="inline-block bg-jammie-red px-1.5 text-jammie-cream">
              your own brand
            </span>{" "}
            out of AI slop?
          </h1>
          <p className="mt-2 text-[14px] leading-snug text-jammie-ink/80">
            3 unlabeled ad lines. 1 real brand voice, 1 cliché competitor, 1
            ChatGPT clone. Zero signup—just an ego check.
          </p>
        </div>

        {/* Unobstructed Input Card */}
        <form
          onSubmit={handleSubmit}
          className="mt-4 rounded-2xl border-2 border-jammie-ink bg-white p-4 shadow-brutal-lg"
        >
          <div>
            <label
              htmlFor="brand-name"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-jammie-ink/75"
            >
              1. Your Brand / Startup Name *
            </label>
            <input
              id="brand-name"
              type="text"
              maxLength={60}
              value={brandName}
              onChange={(e) => {
                setBrandName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., Mokobara, Sleepy Owl, or My Side Hustle"
              className="mt-1.5 h-12 w-full rounded-xl border-2 border-jammie-ink bg-jammie-cream px-3 text-[15px] font-medium text-jammie-ink placeholder:text-jammie-ink/40 focus:border-jammie-red focus:outline-none"
              disabled={isLoading}
            />
          </div>

          <div className="mt-3">
            <label
              htmlFor="brand-context"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-jammie-ink/75"
            >
              2. Website URL or 1-Line Pitch (Optional)
            </label>
            <input
              id="brand-context"
              type="text"
              maxLength={140}
              value={urlOrPitch}
              onChange={(e) => setUrlOrPitch(e.target.value)}
              placeholder="yourbrand.in OR 'sarcastic matcha for tired founders'"
              className="mt-1.5 h-11 w-full rounded-xl border-2 border-jammie-ink bg-jammie-cream px-3 text-[14px] text-jammie-ink placeholder:text-jammie-ink/40 focus:border-jammie-red focus:outline-none"
              disabled={isLoading}
            />
          </div>

          <div className="mt-3">
            <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-jammie-ink/75">
              3. Brand Vibe
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {VIBES.map((item) => {
                const active = vibe === item;
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={isLoading}
                    onClick={() => setVibe(item)}
                    className={`min-h-[36px] rounded-lg border-2 border-jammie-ink px-2.5 py-1 font-mono text-[12px] font-bold transition ${
                      active
                        ? "bg-jammie-ink text-jammie-acid shadow-brutal-sm"
                        : "bg-jammie-cream text-jammie-ink hover:bg-jammie-cream-deep"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-3 rounded-xl border-2 border-jammie-ink bg-jammie-red/15 px-3 py-2 text-[13px] font-semibold text-jammie-red-dark"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="brutal-btn mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-jammie-ink bg-jammie-red px-4 font-display text-[16px] font-extrabold text-jammie-cream shadow-brutal disabled:cursor-wait disabled:opacity-90"
          >
            {isLoading ? (
              <span className="font-mono text-[13px] font-bold">
                {LOADING_QUIPS[loadingIdx]}
              </span>
            ) : (
              <>
                <span>Test My Ego</span>
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>

          {/* Famous brand 1-tap presets */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-jammie-ink/15 pt-2.5">
            <span className="flex items-center gap-1 font-mono text-[11px] font-bold text-jammie-ink/70">
              <Zap className="h-3 w-3 text-jammie-red" />
              No brand? Try:
            </span>
            <div className="flex gap-1.5">
              {FAMOUS_CHIPS.map((chip) => (
                <button
                  key={chip.name}
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setBrandName(chip.name);
                    setUrlOrPitch("");
                    setVibe(chip.vibe);
                    launchGame({
                      name: chip.name,
                      extra: "",
                      chosenVibe: chip.vibe,
                    });
                  }}
                  className="min-h-[32px] rounded-full border-2 border-jammie-ink bg-jammie-cream px-2.5 py-0.5 font-mono text-[11px] font-bold text-jammie-ink hover:bg-jammie-acid"
                >
                  {chip.name}
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>

      {/* Gravity Drop Interactive Physics Pile at bottom */}
      <div className="mt-4">
        <GravityDropCanvas />
      </div>
    </div>
  );
}
