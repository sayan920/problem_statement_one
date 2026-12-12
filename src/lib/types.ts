export type VibeTag =
  | "Bold"
  | "Witty"
  | "Luxury"
  | "Minimal"
  | "Chaotic"
  | "Desi";

export type ChoiceKind = "authentic" | "chatgpt_slop" | "cliche_competitor";

export interface BlindTestChoice {
  id: string;
  text: string;
  kind: ChoiceKind;
  reaction: string;
}

export interface BlindTestRound {
  roundNumber: 1 | 2 | 3;
  channelLabel: string;
  promptContext: string;
  choices: BlindTestChoice[];
}

export interface RoundAnswer {
  roundNumber: 1 | 2 | 3;
  selectedChoiceId: string;
  selectedKind: ChoiceKind;
  isCorrect: boolean;
}

export interface VerdictResult {
  score: number;
  archetypeTitle: string;
  archetypeBadge: string;
  roastSummary: string;
  fooledLine: string;
  fooledLabel: string;
  brandMemoryTip: string;
  bannedWords: string[];
}

export type SourceMode = "preset" | "scraped" | "pitch_ai" | "fallback_ai";

export interface GameSession {
  id: string;
  brandName: string;
  brandUrl: string | null;
  brandPitch: string | null;
  vibe: VibeTag;
  sourceMode: SourceMode;
  rounds: BlindTestRound[];
  brandMemoryTip?: string;
  bannedWords?: string[];
  answers?: RoundAnswer[];
  score?: number;
  verdict?: VerdictResult;
  referredBySessionId: string | null;
  utmSource: string | null;
  createdAt: string;
  completedAt?: string;
}

export type AnalyticsEventType =
  | "page_view"
  | "game_start"
  | "game_complete"
  | "card_downloaded"
  | "share_clicked"
  | "waitlist_clicked";

export interface AnalyticsEvent {
  id: string;
  sessionId: string | null;
  eventType: AnalyticsEventType;
  utmSource: string | null;
  createdAt: string;
}

export interface FunnelStats {
  totalPageViews: number;
  gamesStarted: number;
  gamesCompleted: number;
  cardsDownloaded: number;
  sharesClicked: number;
  waitlistClicked: number;
  referredSessions: number;
  completionRate: number;
  shareRate: number;
  kFactor: number;
  waitlistConversion: number;
}
