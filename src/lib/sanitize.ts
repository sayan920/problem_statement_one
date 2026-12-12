import type { VibeTag } from "./types";

const ALLOWED_VIBES: ReadonlySet<string> = new Set<VibeTag>([
  "Bold",
  "Witty",
  "Luxury",
  "Minimal",
  "Chaotic",
  "Desi",
]);

/**
 * Strips HTML tags, control chars, and collapses whitespace.
 */
export function sanitizeText(raw: unknown, maxLength: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates and normalizes a user-supplied brand URL.
 * Blocks private/loopback/link-local targets to prevent SSRF.
 */
export function sanitizeBrandUrl(raw: unknown): string | null {
  const cleaned = sanitizeText(raw, 200);
  if (!cleaned) return null;

  const withProtocol = /^https?:\/\//i.test(cleaned)
    ? cleaned
    : `https://${cleaned}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      !host.includes(".") ||
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|169\.254\.|0\.)/.test(
        host
      ) ||
      host === "[::1]"
    ) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeVibe(raw: unknown): VibeTag {
  if (typeof raw === "string" && ALLOWED_VIBES.has(raw)) {
    return raw as VibeTag;
  }
  return "Witty";
}

export function sanitizeSlug(raw: unknown, maxLength = 32): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Generates an 8-character URL-safe slug without external dependencies.
 */
export function createShortId(): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < bytes.length; i += 1) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}
