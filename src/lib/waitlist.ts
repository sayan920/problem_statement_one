const DEFAULT_WAITLIST_URL =
  "https://jammie.ai/?utm_source=jimjam&utm_medium=hackathon&utm_campaign=thenextbet";

export function getJammieWaitlistUrl(sessionId?: string | null): string {
  const base =
    process.env.NEXT_PUBLIC_WAITLIST_URL?.trim() || DEFAULT_WAITLIST_URL;
  try {
    const url = new URL(base);
    if (sessionId) {
      url.searchParams.set("ref_session", sessionId);
    }
    return url.toString();
  } catch {
    return base;
  }
}
