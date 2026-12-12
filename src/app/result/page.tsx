"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ResultExperience } from "@/components/ResultExperience";
import { decodeSessionFromUrl } from "@/lib/client-engine";
import { getClientSession } from "@/lib/client-store";
import type { GameSession } from "@/lib/types";

export default function ResultPage() {
  const [loaded, setLoaded] = useState(false);
  const [session, setSession] = useState<GameSession | null>(null);
  const [showReveal, setShowReveal] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const encoded = params.get("s");
    const reveal = params.get("reveal") === "1";

    let resolved: GameSession | null = null;
    if (encoded) {
      resolved = decodeSessionFromUrl(encoded);
    }
    if (!resolved && id) {
      resolved = getClientSession(id);
    }

    setSession(resolved);
    setShowReveal(reveal);
    setLoaded(true);
  }, []);

  if (!loaded) {
    return (
      <div className="poster-grid flex min-h-[100dvh] items-center justify-center p-6 font-mono text-xs font-bold uppercase">
        Loading Brand Verdict...
      </div>
    );
  }

  if (!session || !session.verdict) {
    return (
      <div className="poster-grid flex min-h-[100dvh] flex-col items-center justify-center p-6 text-center">
        <span className="rounded-full border-2 border-jammie-ink bg-jammie-acid px-3 py-1 font-mono text-[11px] font-bold uppercase">
          RESULT NOT FOUND
        </span>
        <h1 className="mt-4 font-display text-[28px] font-extrabold leading-tight">
          That brand verdict expired—test yours in 45 seconds.
        </h1>
        <Link
          href="/"
          className="brutal-btn mt-6 inline-flex h-12 items-center justify-center rounded-xl border-2 border-jammie-ink bg-jammie-red px-6 font-display text-[15px] font-extrabold text-jammie-cream shadow-brutal"
        >
          Play Jammie&apos;s Jim Jam →
        </Link>
      </div>
    );
  }

  return (
    <ResultExperience session={session} showRevealOverlay={showReveal} />
  );
}
