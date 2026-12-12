"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { encodeSessionForUrl } from "@/lib/client-engine";
import { recordClientEvent } from "@/lib/client-store";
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
    recordClientEvent({
      eventType: "page_view",
      utmSource: utmParam,
    });
  }, []);

  if (activeGame) {
    return (
      <BlindTestPlay
        game={activeGame}
        onCompleted={(completedSession) => {
          const encoded = encodeSessionForUrl(completedSession);
          const query = new URLSearchParams({
            id: completedSession.id,
            s: encoded,
            reveal: "1",
          });
          router.push(`/result/?${query.toString()}`);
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
