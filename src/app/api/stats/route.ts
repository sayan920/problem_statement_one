import { NextResponse } from "next/server";
import { getFunnelStats } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const stats = await getFunnelStats();
  return NextResponse.json(stats);
}
