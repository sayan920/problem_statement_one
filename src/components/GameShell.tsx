"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BlindTestPlay } from "./BlindTestPlay";
import { LandingScreen, type StartedGamePayload } from "./LandingScreen";

export function GameShell() {
  const router = useRouter();
  const [activeGame, setActiveGame] = useState<StartedGamePayload | null>(null);
  const [referredBy, setReferredBy] = useState<string | null>(null);
  const [utmSource, setUtmSource] = useState<string | null>(null);
  const viewLogged = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get("ref");
    const utmParam = params.get("utm_source");
    setReferredBy(refParam);
    setUtmSource(utmParam);

    if (viewLogged.current) return;
    viewLogged.current = true;
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "page_view",
        utmSource: utmParam,
      }),
    }).catch(() => {});
  }, []);

  if (activeGame) {
    return (
      <BlindTestPlay
        game={activeGame}
        onCompleted={(sessionId) => {
          router.push(`/result/${sessionId}?reveal=1`);
        }}
      />
    );
  }

  return (
    <LandingScreen
      referredBy={referredBy}
      utmSource={utmSource}
      onGameStarted={(payload) => setActiveGame(payload)}
    />
  );
}
