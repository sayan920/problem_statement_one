import { NextRequest, NextResponse } from "next/server";
import { createBlindTest } from "@/lib/generator";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createShortId,
  sanitizeBrandUrl,
  sanitizeSlug,
  sanitizeText,
  sanitizeVibe,
} from "@/lib/sanitize";
import { recordEvent, saveSession } from "@/lib/store";
import type { GameSession } from "@/lib/types";

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    return fwd.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") ?? "local";
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`start:${ip}`, 25, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error:
            "Whoa, easy tiger—you've tested 25 brands this hour. Take a breather and try again shortly.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const brandName = sanitizeText(body.brandName, 60);
    if (!brandName) {
      return NextResponse.json(
        { error: "Enter a brand—even your imaginary side hustle works." },
        { status: 400 }
      );
    }

    const brandUrl = sanitizeBrandUrl(body.brandUrl);
    const brandPitch = sanitizeText(body.brandPitch, 140);
    const vibe = sanitizeVibe(body.vibe);
    const referredBySessionId = sanitizeSlug(body.referredBy);
    const utmSource = sanitizeSlug(body.utmSource);

    const generated = await createBlindTest({
      brandName,
      brandUrl,
      brandPitch,
      vibe,
    });

    const sessionId = createShortId();
    const session: GameSession = {
      id: sessionId,
      brandName,
      brandUrl,
      brandPitch: brandPitch || null,
      vibe,
      sourceMode: generated.sourceMode,
      rounds: generated.rounds,
      brandMemoryTip: generated.brandMemoryTip,
      bannedWords: generated.bannedWords,
      referredBySessionId,
      utmSource,
      createdAt: new Date().toISOString(),
    };

    await saveSession(session);
    await recordEvent({
      sessionId,
      eventType: "game_start",
      utmSource,
    });

    return NextResponse.json({
      sessionId,
      brandName: session.brandName,
      vibe: session.vibe,
      sourceMode: session.sourceMode,
      rounds: session.rounds,
    });
  } catch {
    return NextResponse.json(
      { error: "Something tripped on our side. Give it one more tap!" },
      { status: 500 }
    );
  }
}
