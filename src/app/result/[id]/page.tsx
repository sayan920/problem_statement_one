import type { Metadata } from "next";
import Link from "next/link";
import { ResultExperience } from "@/components/ResultExperience";
import { getSession } from "@/lib/store";

export const dynamic = "force-dynamic";

interface ResultPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reveal?: string }>;
}

export async function generateMetadata({
  params,
}: ResultPageProps): Promise<Metadata> {
  const { id } = await params;
  const session = await getSession(id);

  const title = session?.verdict
    ? `${session.brandName}: "${session.verdict.archetypeTitle}" — Jammie's Jim Jam`
    : "Jammie's Jim Jam — Can You Spot Your Own Brand?";

  const description =
    session?.verdict?.roastSummary ??
    "Think your brand has a real voice? Take the 45-second Brand Blind Test. Made with Jammie.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [`/api/og/${id}`],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/api/og/${id}`],
    },
  };
}

export default async function ResultPage({
  params,
  searchParams,
}: ResultPageProps) {
  const { id } = await params;
  const { reveal } = await searchParams;
  const session = await getSession(id);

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
    <ResultExperience
      session={session}
      showRevealOverlay={reveal === "1"}
    />
  );
}
