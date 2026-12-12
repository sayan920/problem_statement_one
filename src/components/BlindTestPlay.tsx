"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Flame, Sparkles, XCircle } from "lucide-react";
import {
  getClientSession,
  recordClientEvent,
  saveClientSession,
} from "@/lib/client-store";
import type { BlindTestChoice, GameSession, RoundAnswer } from "@/lib/types";
import { buildVerdict } from "@/lib/verdict";
import type { StartedGamePayload } from "./LandingScreen";

interface BlindTestPlayProps {
  game: StartedGamePayload;
  onCompleted: (session: GameSession) => void;
}

const OPTION_LETTERS = ["A", "B", "C"];

const KIND_BADGES: Record<BlindTestChoice["kind"], { label: string; style: string }> = {
  authentic: {
    label: "YOUR REAL BRAND VOICE",
    style: "bg-jammie-acid text-jammie-ink",
  },
  chatgpt_slop: {
    label: "GENERIC CHATGPT SLOP",
    style: "bg-jammie-red text-jammie-cream",
  },
  cliche_competitor: {
    label: "CLICHÉ COMPETITOR",
    style: "bg-jammie-cream-deep text-jammie-ink",
  },
};

export function BlindTestPlay({ game, onCompleted }: BlindTestPlayProps) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<BlindTestChoice | null>(
    null
  );
  const [selections, setSelections] = useState<
    Array<{ roundNumber: 1 | 2 | 3; choiceId: string }>
  >([]);
  const [submitting, setSubmitting] = useState(false);

  const currentRound = game.rounds[roundIndex];
  const isLastRound = roundIndex === game.rounds.length - 1;

  function handleSelect(choice: BlindTestChoice) {
    if (selectedChoice || submitting) return;
    setSelectedChoice(choice);
  }

  function handleAdvance() {
    if (!selectedChoice || submitting) return;

    const updatedSelections = [
      ...selections,
      {
        roundNumber: currentRound.roundNumber,
        choiceId: selectedChoice.id,
      },
    ];

    if (!isLastRound) {
      setSelections(updatedSelections);
      setSelectedChoice(null);
      setRoundIndex((prev) => prev + 1);
      return;
    }

    setSubmitting(true);
    const existing = getClientSession(game.sessionId);

    const answers: RoundAnswer[] = game.rounds.map((round) => {
      const match = updatedSelections.find(
        (s) => s.roundNumber === round.roundNumber
      );
      const picked =
        round.choices.find((c) => c.id === match?.choiceId) ?? round.choices[0];
      return {
        roundNumber: round.roundNumber,
        selectedChoiceId: picked.id,
        selectedKind: picked.kind,
        isCorrect: picked.kind === "authentic",
      };
    });

    const verdict = buildVerdict({
      brandName: game.brandName,
      rounds: game.rounds,
      answers,
      brandMemoryTip:
        existing?.brandMemoryTip ||
        `Document ${game.brandName}'s exact tone and banned words in Brand Memory so freelancers never default to ChatGPT fluff.`,
      bannedWords: existing?.bannedWords ?? ["elevate", "seamless", "redefine"],
    });

    const completedSession: GameSession = {
      id: game.sessionId,
      brandName: game.brandName,
      brandUrl: existing?.brandUrl ?? null,
      brandPitch: existing?.brandPitch ?? null,
      vibe: game.vibe,
      sourceMode: game.sourceMode,
      rounds: game.rounds,
      brandMemoryTip: existing?.brandMemoryTip,
      bannedWords: existing?.bannedWords,
      answers,
      score: verdict.score,
      verdict,
      referredBySessionId: existing?.referredBySessionId ?? null,
      utmSource: existing?.utmSource ?? null,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };

    saveClientSession(completedSession);
    recordClientEvent({
      sessionId: game.sessionId,
      eventType: "game_complete",
      utmSource: completedSession.utmSource,
    });

    onCompleted(completedSession);
  }

  if (!currentRound) return null;

  return (
    <div className="poster-grid flex min-h-[100dvh] flex-col justify-between p-4">
      <div>
        {/* Top Progress Header */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-jammie-ink bg-white px-3 py-1 shadow-brutal-sm">
            <Flame className="h-3.5 w-3.5 text-jammie-red" />
            <span className="font-mono text-[11px] font-bold uppercase">
              {game.brandName}
            </span>
          </div>
          <span className="font-mono text-[12px] font-bold text-jammie-ink">
            ROUND {roundIndex + 1} / {game.rounds.length}
          </span>
        </div>

        {/* Step Bar */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {game.rounds.map((r, idx) => (
            <div
              key={r.roundNumber}
              className={`h-2.5 rounded-full border-2 border-jammie-ink transition-colors ${
                idx < roundIndex
                  ? "bg-jammie-acid"
                  : idx === roundIndex
                  ? "bg-jammie-red"
                  : "bg-white"
              }`}
            />
          ))}
        </div>

        {/* Round Prompt Card */}
        <div className="mt-5 rounded-2xl border-2 border-jammie-ink bg-jammie-ink p-4 text-jammie-cream shadow-brutal">
          <span className="inline-block rounded-md bg-jammie-red px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-jammie-cream">
            {currentRound.channelLabel}
          </span>
          <h2 className="mt-2 font-display text-[22px] font-extrabold leading-tight">
            Which one actually sounds like {game.brandName}?
          </h2>
          <p className="mt-1 text-[13px] text-jammie-cream/75">
            Scenario: {currentRound.promptContext}
          </p>
        </div>

        {/* 3 Unlabeled Choices */}
        <div className="mt-4 space-y-3">
          {currentRound.choices.map((choice, idx) => {
            const isRevealed = Boolean(selectedChoice);
            const isPicked = selectedChoice?.id === choice.id;
            const isAuthentic = choice.kind === "authentic";

            let cardStyle =
              "bg-white hover:bg-jammie-cream-deep border-jammie-ink";
            if (isRevealed) {
              if (isAuthentic) {
                cardStyle = "bg-jammie-acid/45 border-jammie-ink";
              } else if (isPicked) {
                cardStyle = "bg-jammie-red/20 border-jammie-red";
              } else {
                cardStyle = "bg-white/70 border-jammie-ink/50 opacity-75";
              }
            }

            return (
              <button
                key={choice.id}
                type="button"
                disabled={isRevealed}
                onClick={() => handleSelect(choice)}
                className={`brutal-btn flex min-h-[72px] w-full flex-col items-start rounded-2xl border-2 p-3.5 text-left shadow-brutal transition ${cardStyle}`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border-2 border-jammie-ink bg-jammie-cream font-mono text-[12px] font-bold">
                    {OPTION_LETTERS[idx]}
                  </span>

                  {isRevealed && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border border-jammie-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${KIND_BADGES[choice.kind].style}`}
                    >
                      {isAuthentic ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <XCircle className="h-3 w-3" />
                      )}
                      {KIND_BADGES[choice.kind].label}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-[15px] font-medium leading-snug text-jammie-ink">
                  &ldquo;{choice.text}&rdquo;
                </p>
              </button>
            );
          })}
        </div>

        {/* Instant Sarcastic Micro-Reaction */}
        {selectedChoice && (
          <div className="mt-4 rounded-2xl border-2 border-jammie-ink bg-white p-3.5 shadow-brutal">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-jammie-red" />
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-jammie-ink/70">
                  {selectedChoice.kind === "authentic"
                    ? "NICE SPOT — VOICE INTACT"
                    : "CAUGHT IN THE TRAP"}
                </p>
                <p className="mt-0.5 text-[14px] font-semibold leading-snug text-jammie-ink">
                  {selectedChoice.reaction}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Next CTA */}
      <div className="mt-5 pb-2">
        {selectedChoice ? (
          <button
            type="button"
            disabled={submitting}
            onClick={handleAdvance}
            className="brutal-btn flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-jammie-ink bg-jammie-ink px-4 font-display text-[16px] font-extrabold text-jammie-acid shadow-brutal disabled:opacity-75"
          >
            <span>
              {submitting
                ? "Calculating Ego Damage..."
                : isLastRound
                ? "Reveal My Verdict"
                : "Next Round"}
            </span>
            <ArrowRight className="h-5 w-5" />
          </button>
        ) : (
          <p className="text-center font-mono text-[11px] font-bold uppercase tracking-wider text-jammie-ink/55">
            Tap the line your founder would actually ship
          </p>
        )}
      </div>
    </div>
  );
}
