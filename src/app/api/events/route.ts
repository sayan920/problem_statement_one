import { NextRequest, NextResponse } from "next/server";
import { sanitizeSlug } from "@/lib/sanitize";
import { recordEvent } from "@/lib/store";
import type { AnalyticsEventType } from "@/lib/types";

const ALLOWED_EVENTS: ReadonlySet<string> = new Set<AnalyticsEventType>([
  "page_view",
  "game_start",
  "game_complete",
  "card_downloaded",
  "share_clicked",
  "waitlist_clicked",
]);

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: unknown;
      eventType?: unknown;
      utmSource?: unknown;
    };

    if (
      typeof body.eventType !== "string" ||
      !ALLOWED_EVENTS.has(body.eventType)
    ) {
      return NextResponse.json({ error: "Invalid eventType" }, { status: 400 });
    }

    await recordEvent({
      sessionId: sanitizeSlug(body.sessionId),
      eventType: body.eventType as AnalyticsEventType,
      utmSource: sanitizeSlug(body.utmSource),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
