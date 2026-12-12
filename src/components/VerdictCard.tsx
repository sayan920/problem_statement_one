"use client";

import { forwardRef } from "react";
import type { GameSession } from "@/lib/types";

export type CardAspectRatio = "story" | "feed";

interface VerdictCardProps {
  session: GameSession;
  aspect: CardAspectRatio;
}

export const VerdictCard = forwardRef<HTMLDivElement, VerdictCardProps>(
  function VerdictCard({ session, aspect }, ref) {
    const verdict = session.verdict;
    if (!verdict) return null;

    const isStory = aspect === "story";
    const scoreAccent =
      verdict.score === 3
        ? "bg-jammie-acid text-jammie-ink"
        : verdict.score === 2
        ? "bg-jammie-cobalt text-jammie-cream"
        : "bg-jammie-red text-jammie-cream";

    return (
      <div
        ref={ref}
        className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border-[3px] border-jammie-ink bg-jammie-cream text-jammie-ink shadow-brutal-lg ${
          isStory ? "aspect-[9/16] p-5" : "aspect-[4/5] p-4"
        }`}
      >
        {/* Top Stamp Bar */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-block rounded-lg border-2 border-jammie-ink px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${scoreAccent}`}
            >
              {verdict.archetypeBadge}
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-jammie-ink/70">
              BRAND BLIND TEST
            </span>
          </div>

          {/* Brand Name + Archetype Headline */}
          <div className={isStory ? "mt-5" : "mt-3.5"}>
            <p className="font-mono text-[12px] font-bold uppercase tracking-widest text-jammie-red">
              {session.brandName}
            </p>
            <h2
              className={`mt-1 font-display font-extrabold leading-[1.03] tracking-tight text-jammie-ink ${
                isStory ? "text-[30px]" : "text-[26px]"
              }`}
            >
              {verdict.archetypeTitle}
            </h2>
            <p
              className={`mt-2 leading-snug text-jammie-ink/85 ${
                isStory ? "text-[14px]" : "text-[13px]"
              }`}
            >
              {verdict.roastSummary}
            </p>
          </div>

          {/* The Line That Fooled / Nailed Them */}
          {verdict.fooledLine && (
            <div
              className={`rounded-xl border-2 border-jammie-ink bg-white p-3 ${
                isStory ? "mt-5" : "mt-3.5"
              }`}
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-jammie-red">
                {verdict.fooledLabel}
              </p>
              <p
                className={`mt-1 font-medium leading-snug text-jammie-ink ${
                  isStory ? "text-[13px]" : "text-[12px]"
                }`}
              >
                &ldquo;{verdict.fooledLine}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Bottom Brand Memory Insight + Made with Jammie Footer */}
        <div>
          <div className="rounded-xl border-2 border-jammie-ink bg-jammie-ink p-3 text-jammie-cream">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-jammie-acid">
              BRAND MEMORY FIX
            </p>
            <p
              className={`mt-1 leading-snug text-jammie-cream/95 ${
                isStory ? "text-[12.5px]" : "text-[11.5px]"
              }`}
            >
              {verdict.brandMemoryTip}
            </p>

            {verdict.bannedWords && verdict.bannedWords.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <span className="font-mono text-[9.5px] font-bold uppercase text-jammie-cream/65">
                  BAN:
                </span>
                {verdict.bannedWords.slice(0, 3).map((word) => (
                  <span
                    key={word}
                    className="rounded border border-jammie-cream/30 bg-white/10 px-1.5 py-0.5 font-mono text-[9.5px] text-jammie-cream line-through"
                  >
                    {word}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between border-t-2 border-jammie-ink pt-2.5">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-jammie-ink/70">
                Can you spot your brand?
              </p>
              <p className="font-mono text-[10px] font-bold text-jammie-ink">
                jimjam · #{session.id}
              </p>
            </div>
            <div className="rounded-lg border-2 border-jammie-ink bg-jammie-acid px-2.5 py-1 font-mono text-[11px] font-bold text-jammie-ink">
              Made with Jammie
            </div>
          </div>
        </div>
      </div>
    );
  }
);
