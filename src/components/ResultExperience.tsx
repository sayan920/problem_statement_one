"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Eye,
  RotateCcw,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { encodeSessionForUrl } from "@/lib/client-engine";
import { recordClientEvent } from "@/lib/client-store";
import type { GameSession } from "@/lib/types";
import { getJammieWaitlistUrl } from "@/lib/waitlist";
import { type CardAspectRatio, VerdictCard } from "./VerdictCard";

interface ResultExperienceProps {
  session: GameSession;
  showRevealOverlay?: boolean;
}

export function ResultExperience({
  session,
  showRevealOverlay = false,
}: ResultExperienceProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [aspect, setAspect] = useState<CardAspectRatio>("story");
  const [peeled, setPeeled] = useState(!showRevealOverlay);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busyExport, setBusyExport] = useState(false);
  const [screenshotMode, setScreenshotMode] = useState(false);

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const encodedPayload = encodeSessionForUrl(session);
  const sharePath = `/result/?id=${encodeURIComponent(session.id)}&s=${encodeURIComponent(
    encodedPayload
  )}&ref=${encodeURIComponent(session.id)}`;

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${basePath}${sharePath}`
      : `${basePath}${sharePath}`;

  const waitlistUrl = getJammieWaitlistUrl(session.id);

  function logEvent(
    eventType: "card_downloaded" | "share_clicked" | "waitlist_clicked"
  ) {
    recordClientEvent({
      sessionId: session.id,
      eventType,
      utmSource: session.utmSource,
    });
  }

  function showToast(msg: string) {
    setStatusMsg(msg);
    setTimeout(() => {
      setStatusMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }

  async function renderPngDataUrl(): Promise<string | null> {
    if (!cardRef.current) return null;
    return toPng(cardRef.current, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: "#FFF7EC",
    });
  }

  async function handleDownloadPng() {
    if (busyExport) return;
    setBusyExport(true);
    try {
      const dataUrl = await renderPngDataUrl();
      if (!dataUrl) {
        showToast("Use Clean View below to screenshot!");
        return;
      }
      const link = document.createElement("a");
      const safeName = session.brandName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      link.download = `jammie-jimjam-${safeName || "brand"}-${aspect}.png`;
      link.href = dataUrl;
      link.click();
      logEvent("card_downloaded");
      showToast("Saved PNG! Ready for IG Stories & LinkedIn.");
    } catch {
      showToast("In-app browser blocked download—tap Clean View to save!");
      setScreenshotMode(true);
    } finally {
      setBusyExport(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      logEvent("share_clicked");
      showToast("Share link copied with your referral tag!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Copy from browser bar to share!");
    }
  }

  async function handleNativeShare() {
    if (busyExport) return;
    setBusyExport(true);
    logEvent("share_clicked");

    const caption = `${session.brandName} got "${session.verdict?.archetypeTitle}" (${session.verdict?.score}/3) on Jammie's Jim Jam 😂 Can you spot your own brand out of ChatGPT slop? ${shareUrl}`;

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        let shareData: ShareData = {
          title: `${session.brandName} · Jammie's Jim Jam Verdict`,
          text: caption,
          url: shareUrl,
        };

        try {
          const dataUrl = await renderPngDataUrl();
          if (dataUrl) {
            const blob = await (await fetch(dataUrl)).blob();
            const file = new File([blob], "jammie-verdict.png", {
              type: "image/png",
            });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              shareData = { ...shareData, files: [file] };
            }
          }
        } catch {
          // Fallback to URL+text share if file sharing isn't supported
        }

        await navigator.share(shareData);
        showToast("Shared! Watch your friends take the bait.");
        return;
      }

      await navigator.clipboard?.writeText(caption);
      await handleDownloadPng();
      showToast("Caption copied + PNG saved for LinkedIn/IG!");
    } catch {
      await handleCopyLink();
    } finally {
      setBusyExport(false);
    }
  }

  return (
    <div className="poster-grid min-h-[100dvh] px-4 py-4 pb-10">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href={`/?ref=${session.id}`}
          className="inline-flex items-center gap-1 rounded-full border-2 border-jammie-ink bg-white px-3 py-1 font-mono text-[11px] font-bold text-jammie-ink shadow-brutal-sm hover:bg-jammie-acid"
        >
          <RotateCcw className="h-3 w-3" />
          Test Another Brand
        </Link>

        {/* Aspect Ratio Toggle */}
        <div className="inline-flex rounded-full border-2 border-jammie-ink bg-white p-0.5 shadow-brutal-sm">
          <button
            type="button"
            onClick={() => setAspect("story")}
            className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
              aspect === "story"
                ? "bg-jammie-ink text-jammie-acid"
                : "text-jammie-ink/70"
            }`}
          >
            9:16 Story
          </button>
          <button
            type="button"
            onClick={() => setAspect("feed")}
            className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
              aspect === "feed"
                ? "bg-jammie-ink text-jammie-acid"
                : "text-jammie-ink/70"
            }`}
          >
            4:5 Feed
          </button>
        </div>
      </div>

      {/* Verdict Card + Blueprint X-Ray Reveal Overlay (FR-7) */}
      <div className="relative mt-4">
        <VerdictCard ref={cardRef} session={session} aspect={aspect} />

        {!peeled && (
          <button
            type="button"
            onClick={() => setPeeled(true)}
            onTouchEnd={() => setPeeled(true)}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl border-[3px] border-jammie-ink bg-jammie-ink/95 p-6 text-center text-jammie-cream transition hover:bg-jammie-ink"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-jammie-acid bg-jammie-acid px-3 py-1 font-mono text-[11px] font-bold uppercase text-jammie-ink">
              <Sparkles className="h-3.5 w-3.5" />
              Agency Fluff Filter Active
            </span>
            <h3 className="mt-4 font-display text-[26px] font-extrabold leading-tight">
              Tap or swipe to strip the marketing fluff
            </h3>
            <p className="mt-2 max-w-[260px] text-[13px] text-jammie-cream/75">
              See whether {session.brandName} passed the Brand Blind Test—or got
              hijacked by ChatGPT.
            </p>
            <span className="mt-6 rounded-xl border-2 border-jammie-cream bg-jammie-red px-5 py-2.5 font-display text-[15px] font-extrabold text-jammie-cream shadow-[4px_4px_0px_0px_#D7FF3F]">
              Reveal My Verdict →
            </span>
          </button>
        )}
      </div>

      {/* Toast Feedback */}
      {statusMsg && (
        <div
          role="status"
          className="mt-3 rounded-xl border-2 border-jammie-ink bg-jammie-acid px-3 py-2 text-center font-mono text-[11.5px] font-bold text-jammie-ink shadow-brutal-sm"
        >
          {statusMsg}
        </div>
      )}

      {/* Page 4 Share & Waitlist Loop */}
      <div className="mt-4 space-y-2.5">
        <button
          type="button"
          disabled={busyExport}
          onClick={() => void handleNativeShare()}
          className="brutal-btn flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-jammie-ink bg-jammie-red px-4 font-display text-[16px] font-extrabold text-jammie-cream shadow-brutal"
        >
          <Share2 className="h-5 w-5" />
          <span>Share to Story / LinkedIn</span>
        </button>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={busyExport}
            onClick={() => void handleDownloadPng()}
            className="brutal-btn flex h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-jammie-ink bg-white px-2 font-mono text-[11px] font-bold text-jammie-ink shadow-brutal-sm"
          >
            <Download className="h-3.5 w-3.5" />
            Save PNG
          </button>

          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="brutal-btn flex h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-jammie-ink bg-white px-2 font-mono text-[11px] font-bold text-jammie-ink shadow-brutal-sm"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-green-700" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy Link"}
          </button>

          <button
            type="button"
            onClick={() => setScreenshotMode(true)}
            className="brutal-btn flex h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-jammie-ink bg-white px-2 font-mono text-[11px] font-bold text-jammie-ink shadow-brutal-sm"
          >
            <Eye className="h-3.5 w-3.5" />
            Clean View
          </button>
        </div>

        {/* Jammie Waitlist Conversion CTA */}
        <a
          href={waitlistUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => logEvent("waitlist_clicked")}
          className="brutal-btn mt-1 flex w-full items-center justify-between rounded-2xl border-2 border-jammie-ink bg-jammie-ink px-4 py-3.5 text-jammie-cream shadow-brutal"
        >
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-jammie-acid">
              STOP REPEATING WHATSAPP BRIEFS
            </p>
            <p className="font-display text-[15px] font-extrabold leading-tight">
              Fix your brand&apos;s brain → Join Jammie Waitlist
            </p>
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-jammie-acid" />
        </a>

        {/* Friend Viral CTA when viewing a shared result */}
        <div className="pt-1 text-center">
          <Link
            href={`/?ref=${session.id}`}
            className="inline-block font-mono text-[12px] font-bold text-jammie-ink underline decoration-jammie-red decoration-2 underline-offset-4"
          >
            Play With Your Own Brand (45s) →
          </Link>
        </div>
      </div>

      {/* Zero-Crop Clean Screenshot Modal for In-App Browsers (IG/LinkedIn) */}
      {screenshotMode && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-4">
          <div className="mb-3 flex w-full max-w-[390px] items-center justify-between text-jammie-cream">
            <span className="font-mono text-[11px] font-bold uppercase">
              Screenshot or Tap &amp; Hold
            </span>
            <button
              type="button"
              onClick={() => setScreenshotMode(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-white/10"
              aria-label="Close clean screenshot view"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="w-full max-w-[360px]">
            <VerdictCard session={session} aspect={aspect} />
          </div>
        </div>
      )}
    </div>
  );
}
