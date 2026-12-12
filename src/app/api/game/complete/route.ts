import { NextRequest, NextResponse } from "next/server";
import { sanitizeSlug } from "@/lib/sanitize";
import { getSession, recordEvent, saveSession } from "@/lib/store";
import type { RoundAnswer } from "@/lib/types";
import { buildVerdict } from "@/lib/verdict";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: unknown;
      selections?: Array<{ roundNumber?: number; choiceId?: string }>;
    };

    const sessionId = sanitizeSlug(body.sessionId);
    if (!sessionId) {
      return NextResponse.json({ error: "Invalid session ID." }, { status: 400 });
    }

    const session = await getSession(sessionId);
    if (!session) {
      return NextResponse.json({ error: "Session not found." }, { status: 404 });
    }

    if (session.verdict && session.completedAt) {
      return NextResponse.json({ session });
    }

    const incoming = Array.isArray(body.selections) ? body.selections : [];
    const answers: RoundAnswer[] = session.rounds.map((round) => {
      const match = incoming.find((s) => s.roundNumber === round.roundNumber);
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
      brandName: session.brandName,
      rounds: session.rounds,
      answers,
      brandMemoryTip:
        session.brandMemoryTip ||
        `Document ${session.brandName}'s exact tone and banned words in Brand Memory so freelancers never default to ChatGPT fluff.`,
      bannedWords: session.bannedWords ?? ["elevate", "seamless", "redefine"],
    });

    const completedSession = {
      ...session,
      answers,
      score: verdict.score,
      verdict,
      completedAt: new Date().toISOString(),
    };

    await saveSession(completedSession);
    await recordEvent({
      sessionId,
      eventType: "game_complete",
      utmSource: session.utmSource,
    });

    return NextResponse.json({ session: completedSession });
  } catch {
    return NextResponse.json(
      { error: "Could not compute verdict. Try again." },
      { status: 500 }
    );
  }
}
