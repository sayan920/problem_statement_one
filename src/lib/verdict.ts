import type {
  BlindTestRound,
  RoundAnswer,
  VerdictResult,
} from "./types";

interface ArchetypeTemplate {
  title: string;
  badge: string;
  roast: (brandName: string) => string;
}

const ARCHETYPES: Record<number, ArchetypeTemplate> = {
  0: {
    title: "Certified ChatGPT Clone",
    badge: "0/3 · AI SLOP VICTIM",
    roast: (brand) =>
      `Even ${brand} couldn't pick ${brand} out of a lineup. Your ChatGPT intern has officially staged a coup.`,
  },
  1: {
    title: "Agency Brief Survivor",
    badge: "1/3 · VOICE AMNESIA",
    roast: (brand) =>
      `Three WhatsApp groups and 14 revisions later, ${brand} sounds 67% like every template on LinkedIn.`,
  },
  2: {
    title: "Mostly Original, Slightly ChatGPT",
    badge: "2/3 · ALMOST CULT",
    roast: (brand) =>
      `Close! ${brand} has real DNA—until one generic buzzword slipped past the agency brief.`,
  },
  3: {
    title: "Unmistakable Cult Brand",
    badge: "3/3 · BRAND BRAIN LOCKED",
    roast: (brand) =>
      `Zero bluff, zero AI slop. ${brand} knows exactly who it is—just make sure your freelancers do too.`,
  },
};

export function buildVerdict(params: {
  brandName: string;
  rounds: BlindTestRound[];
  answers: RoundAnswer[];
  brandMemoryTip: string;
  bannedWords: string[];
}): VerdictResult {
  const { brandName, rounds, answers, brandMemoryTip, bannedWords } = params;
  const score = answers.filter((a) => a.isCorrect).length;
  const template = ARCHETYPES[score] ?? ARCHETYPES[1];

  // Pick the sharpest wrong answer they clicked, or their best authentic spot if 3/3
  const missedAnswer = answers.find((a) => !a.isCorrect);
  let fooledLabel = "Line you spotted effortlessly:";
  let fooledLine = "";

  if (missedAnswer) {
    const round = rounds.find(
      (r) => r.roundNumber === missedAnswer.roundNumber
    );
    const picked = round?.choices.find(
      (c) => c.id === missedAnswer.selectedChoiceId
    );
    fooledLine = picked?.text ?? "";
    fooledLabel =
      missedAnswer.selectedKind === "chatgpt_slop"
        ? "You picked Generic ChatGPT Slop:"
        : "You picked a Cliché Competitor:";
  } else {
    const firstRound = rounds[0];
    const authChoice = firstRound?.choices.find(
      (c) => c.kind === "authentic"
    );
    fooledLine = authChoice?.text ?? "";
  }

  return {
    score,
    archetypeTitle: template.title,
    archetypeBadge: template.badge,
    roastSummary: template.roast(brandName),
    fooledLine,
    fooledLabel,
    brandMemoryTip,
    bannedWords: bannedWords.slice(0, 3),
  };
}

/**
 * Deterministic Fisher-Yates shuffle returning a new array.
 */
export function shuffleChoices<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
