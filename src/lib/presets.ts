import type { BlindTestRound, VibeTag } from "./types";
import { shuffleChoices } from "./verdict";

export interface BrandPreset {
  key: string;
  displayName: string;
  vibe: VibeTag;
  brandUrl: string;
  rounds: BlindTestRound[];
  brandMemoryTip: string;
  bannedWords: string[];
}

export const FAMOUS_PRESETS: Record<string, BrandPreset> = {
  zomato: {
    key: "zomato",
    displayName: "Zomato",
    vibe: "Witty",
    brandUrl: "https://www.zomato.com",
    brandMemoryTip:
      "Write like a hungry friend texting at 11:47 PM—never like a logistics enterprise.",
    bannedWords: ["culinary journey", "seamless delivery", "elevate dining"],
    rounds: [
      {
        roundNumber: 1,
        channelLabel: "Round 1 · Instagram Hook",
        promptContext: "Friday night notification when everyone's too lazy to cook.",
        choices: [
          {
            id: "z-1-a",
            kind: "authentic",
            text: "you've scrolled reels for 42 mins. your fridge only has ketchup. order butter chicken?",
            reaction: "Spot on. Lowercase, mildly judgmental, zero corporate calories.",
          },
          {
            id: "z-1-b",
            kind: "chatgpt_slop",
            text: "Elevate your Friday evening with a seamless culinary journey delivered straight to your doorstep!",
            reaction: "Yikes—that's pure ChatGPT Slop. Nobody says 'culinary journey' before ordering momos.",
          },
          {
            id: "z-1-c",
            kind: "cliche_competitor",
            text: "Cravings calling? Tap below for 40% OFF on your favorite restaurants near you today!",
            reaction: "Close, but that's generic discount-banner filler any delivery app could send.",
          },
        ],
      },
      {
        roundNumber: 2,
        channelLabel: "Round 2 · Homepage Hero",
        promptContext: "First line a visitor sees above the search bar.",
        choices: [
          {
            id: "z-2-a",
            kind: "authentic",
            text: "Better food for more people. Zero excuses when hunger hits.",
            reaction: "Nailed it. Short, grounded, no inflated tech jargon.",
          },
          {
            id: "z-2-b",
            kind: "chatgpt_slop",
            text: "Reimagining the hyperlocal gastronomy ecosystem through next-gen food discovery.",
            reaction: "Ouch. 'Hyperlocal gastronomy ecosystem' belongs in a rejected pitch deck, not on Zomato.",
          },
          {
            id: "z-2-c",
            kind: "cliche_competitor",
            text: "India's fastest food & grocery platform—freshness delivered in minutes.",
            reaction: "Wrong aisle—that's every quick-commerce billboard in Bengaluru.",
          },
        ],
      },
      {
        roundNumber: 3,
        channelLabel: "Round 3 · Angry Customer Reply",
        promptContext: "User tweets: 'My biryani arrived without raita!!'",
        choices: [
          {
            id: "z-3-a",
            kind: "authentic",
            text: "biryani without raita is a genuine crime. DM your order ID—sending backup before it gets cold.",
            reaction: "Direct hit! Empathetic, human, and actually understands Indian food priorities.",
          },
          {
            id: "z-3-b",
            kind: "chatgpt_slop",
            text: "We sincerely regret the inconvenience caused and strive to deliver a seamless dining experience.",
            reaction: "Busted! That sounds like a bank apologizing for server downtime.",
          },
          {
            id: "z-3-c",
            kind: "cliche_competitor",
            text: "Hi there! Please raise a ticket in the Help tab and our support team will revert in 24-48 hours.",
            reaction: "Oof. 48 hours for missing raita? Instant 1-star energy.",
          },
        ],
      },
    ],
  },
  boat: {
    key: "boat",
    displayName: "boAt",
    vibe: "Bold",
    brandUrl: "https://www.boat-lifestyle.com",
    brandMemoryTip:
      "Lead with bass, attitude, and cultural swagger—never sterile audiophile spec-sheet English.",
    bannedWords: ["synergistic audio", "cutting-edge", "crafted with precision"],
    rounds: [
      {
        roundNumber: 1,
        channelLabel: "Round 1 · Instagram Hook",
        promptContext: "Launching new wireless earbuds for commuters and gym rats.",
        choices: [
          {
            id: "b-1-a",
            kind: "authentic",
            text: "Plug into Nirvana. Tune out the metro aunty's phone speaker.",
            reaction: "Clean hit! Loud, culturally specific, and unmistakably boAt.",
          },
          {
            id: "b-1-b",
            kind: "chatgpt_slop",
            text: "Redefine your everyday acoustic lifestyle with cutting-edge wireless precision.",
            reaction: "Trapped by AI Slop! 'Acoustic lifestyle' makes earbuds sound like a dental clinic.",
          },
          {
            id: "b-1-c",
            kind: "cliche_competitor",
            text: "Up to 40 hours playback. Type-C fast charging. Now at an introductory price.",
            reaction: "That's an Amazon bullet list, not a brand voice.",
          },
        ],
      },
      {
        roundNumber: 2,
        channelLabel: "Round 2 · Homepage Hero",
        promptContext: "Banner headline for the flagship Airdopes drop.",
        choices: [
          {
            id: "b-2-a",
            kind: "authentic",
            text: "Sail into sound that hits harder than your morning espresso.",
            reaction: "Bullseye. Punchy, energetic, zero beige minimalism.",
          },
          {
            id: "b-2-b",
            kind: "chatgpt_slop",
            text: "Engineered for excellence: unlocking synergistic audio clarity for modern professionals.",
            reaction: "Oof. Nobody buys Airdopes to unlock 'synergistic audio clarity'.",
          },
          {
            id: "b-2-c",
            kind: "cliche_competitor",
            text: "Pure sound. Timeless form. Designed in California, built for everywhere.",
            reaction: "Wrong brand! That's someone cosplaying Apple in a white studio.",
          },
        ],
      },
      {
        roundNumber: 3,
        channelLabel: "Round 3 · Angry Customer Reply",
        promptContext: "User comments: 'One earbud stopped blinking after leg day!'",
        choices: [
          {
            id: "b-3-a",
            kind: "authentic",
            text: "Whoa—your buds shouldn't skip a beat even if you skip leg day. Drop your order # in DMs, we'll sort it.",
            reaction: "Boom. Keeps the vibe alive while actually fixing the issue.",
          },
          {
            id: "b-3-b",
            kind: "chatgpt_slop",
            text: "Thank you for reaching out! Your feedback is invaluable as we elevate our product ecosystem.",
            reaction: "Generic AI robot alert! That's a 0% human reply.",
          },
          {
            id: "b-3-c",
            kind: "cliche_competitor",
            text: "Kindly visit the nearest authorized service center with your original GST invoice.",
            reaction: "Ouch—pure warranty-bureaucracy energy.",
          },
        ],
      },
    ],
  },
  cred: {
    key: "cred",
    displayName: "CRED",
    vibe: "Minimal",
    brandUrl: "https://cred.club",
    brandMemoryTip:
      "Understate everything in crisp lowercase irony—reward restraint instead of shouting offers.",
    bannedWords: ["jackpot", "hurry now", "maximize rewards"],
    rounds: [
      {
        roundNumber: 1,
        channelLabel: "Round 1 · Instagram Hook",
        promptContext: "Reminding users to pay their credit card bill on time.",
        choices: [
          {
            id: "c-1-a",
            kind: "authentic",
            text: "people who pay bills on time don't brag. they just quietly sleep better.",
            reaction: "Dead-on. Dry, restrained, lowercase elitism.",
          },
          {
            id: "c-1-b",
            kind: "chatgpt_slop",
            text: "Unlock a seamless financial wellness journey and elevate your credit score effortlessly!",
            reaction: "ChatGPT Slop got you. CRED would rather delete its app than say 'financial wellness journey'.",
          },
          {
            id: "c-1-c",
            kind: "cliche_competitor",
            text: "HURRY! Pay your card bill today and WIN UP TO ₹5,000 CASHBACK NOW!!",
            reaction: "Too loud! That's every other fintech push notification.",
          },
        ],
      },
      {
        roundNumber: 2,
        channelLabel: "Round 2 · Homepage Hero",
        promptContext: "Landing headline for creditworthy members.",
        choices: [
          {
            id: "c-2-a",
            kind: "authentic",
            text: "rewards for the creditworthy. nothing more, nothing loud.",
            reaction: "Nailed it. Quiet confidence over neon badges.",
          },
          {
            id: "c-2-b",
            kind: "chatgpt_slop",
            text: "Empowering next-gen consumers with holistic AI-driven payment optimization.",
            reaction: "Pure enterprise buzzword soup.",
          },
          {
            id: "c-2-c",
            kind: "cliche_competitor",
            text: "India's #1 Most Trusted Super-App for All Your Money Needs.",
            reaction: "Generic fintech billboard cliché.",
          },
        ],
      },
      {
        roundNumber: 3,
        channelLabel: "Round 3 · Angry Customer Reply",
        promptContext: "User tweets: 'Why did my spin give me ₹2 cashback again?'",
        choices: [
          {
            id: "c-3-a",
            kind: "authentic",
            text: "even ₹2 beats late fees. send your registered number via DM if something glitched on the transaction.",
            reaction: "Sharp, dry, and still helpful.",
          },
          {
            id: "c-3-b",
            kind: "chatgpt_slop",
            text: "We deeply value your loyalty and are committed to delivering transformative reward experiences.",
            reaction: "AI Slop! Way too dramatic for ₹2.",
          },
          {
            id: "c-3-c",
            kind: "cliche_competitor",
            text: "Better luck next time! Keep spinning and winning exciting mega prizes!",
            reaction: "Oof—sounds like a rummy popup ad.",
          },
        ],
      },
    ],
  },
};

export function findPreset(brandName: string): BrandPreset | null {
  const normalized = brandName.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!normalized) return null;
  if (normalized === "zomato") return FAMOUS_PRESETS.zomato;
  if (normalized === "boat" || normalized === "boatlifestyle")
    return FAMOUS_PRESETS.boat;
  if (normalized === "cred") return FAMOUS_PRESETS.cred;
  return null;
}

export function getPresetRounds(preset: BrandPreset): BlindTestRound[] {
  return preset.rounds.map((r) => ({
    ...r,
    choices: shuffleChoices(r.choices),
  }));
}
