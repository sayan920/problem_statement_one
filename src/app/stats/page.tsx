"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getClientFunnelStats } from "@/lib/client-store";
import type { FunnelStats } from "@/lib/types";

function pct(val: number): string {
  return `${Math.round(val * 100)}%`;
}

export default function StatsPage() {
  const [stats, setStats] = useState<FunnelStats | null>(null);

  useEffect(() => {
    setStats(getClientFunnelStats());
  }, []);

  const cards = stats
    ? [
        { label: "Page Views", value: String(stats.totalPageViews) },
        { label: "Games Started", value: String(stats.gamesStarted) },
        { label: "Games Completed", value: String(stats.gamesCompleted) },
        { label: "Completion Rate", value: pct(stats.completionRate) },
        { label: "Share + PNG Rate", value: pct(stats.shareRate) },
        { label: "Viral K-Factor", value: stats.kFactor.toFixed(2) },
        { label: "Referred Plays", value: String(stats.referredSessions) },
        { label: "Waitlist Clicks", value: String(stats.waitlistClicked) },
      ]
    : [];

  return (
    <div className="poster-grid min-h-[100dvh] p-4">
      <div className="flex items-center justify-between">
        <span className="rounded-full border-2 border-jammie-ink bg-jammie-acid px-3 py-1 font-mono text-[11px] font-bold uppercase">
          LIVE FUNNEL TELEMETRY
        </span>
        <Link
          href="/"
          className="font-mono text-[12px] font-bold underline decoration-jammie-red decoration-2 underline-offset-4"
        >
          ← Back to Game
        </Link>
      </div>

      <h1 className="mt-4 font-display text-[26px] font-extrabold leading-tight">
        Jammie&apos;s Jim Jam — Flywheel Stats
      </h1>
      <p className="mt-1 text-[13px] text-jammie-ink/75">
        Conversion across Visit → Start → Complete → Share → Waitlist.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border-2 border-jammie-ink bg-white p-3.5 shadow-brutal-sm"
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-jammie-ink/65">
              {c.label}
            </p>
            <p className="mt-1 font-display text-[26px] font-extrabold text-jammie-ink">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border-2 border-jammie-ink bg-jammie-ink p-4 text-jammie-cream shadow-brutal">
        <p className="font-mono text-[11px] font-bold uppercase text-jammie-acid">
          Waitlist Conversion
        </p>
        <p className="mt-1 font-display text-[28px] font-extrabold">
          {stats ? pct(stats.waitlistConversion) : "0%"}
        </p>
        <p className="mt-1 text-[12px] text-jammie-cream/75">
          waitlist_clicked / game_complete
        </p>
      </div>
    </div>
  );
}
