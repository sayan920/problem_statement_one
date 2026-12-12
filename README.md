# Jammie's Jim Jam — *Can You Spot Your Own Brand?*

Mobile-first, zero-signup, **45-second Brand Blind Test** built for Jammie (ShopOS) and `#TheNextBet`.

> *"Jammie ke Jim Jam pe swagat hai — Think your brand has a real voice? Prove it in 45 seconds."*

## What's Inside
1. **Page 1 — Gravity Drop Opener (`/`)**: Interactive `matter-js` 2D physics clutter blocks (*"WhatsApp Brief v9"*, *"Agency Retainer"*, *"Generic AI Copy"*) you can flick with your thumb, paired with zero-friction brand input (Name + Website URL or 1-line pitch + Vibe tag) and 1-tap presets (`Zomato`, `boAt`, `CRED`).
2. **Page 2 — 3-Round Brand Blind Test**: Rapid-fire 3 rounds (*Instagram Hook*, *Homepage Hero*, *Angry Customer Reply*) pitting your authentic brand voice against generic ChatGPT slop and cliché competitors, with instant sarcastic micro-reactions.
3. **Pages 3 & 4 — Result Card, PNG Export & Waitlist Loop (`/result/[id]`)**:
   - **Blueprint Fluff Reveal** overlay before showing your Verdict Card
   - Toggleable **9:16 IG Story** and **4:5 LinkedIn Feed** card formats stamped **"Made with Jammie"**
   - **Brand Memory Fix** + **Banned Words** strip inspired by ShopOS
   - 1-tap **Web Share API**, **PNG Download** (`html-to-image`), **Clean Screenshot View** fallback for Instagram/LinkedIn in-app browsers, dynamic **OpenGraph** cards (`/api/og/[id]`), and tracked **Jammie Waitlist CTA**
4. **Live Judge Telemetry (`/stats`)**: Real-time funnel dashboard tracking Page Views, Completion Rate, Share Rate, Viral $K$-Factor (`?ref=`), and Waitlist Conversion.

## Tech Stack
- **Next.js 15 (App Router)** + **TypeScript** + **Tailwind CSS**
- **Matter.js** (2D touch-flick Gravity Drop physics)
- **Cheerio** + **Gemini Flash API** (with curated presets + smart local synthesizer fallback so the game never crashes if a site blocks scraping or no API key is set)
- **html-to-image** + **next/og** (`ImageResponse`)
- **Supabase Postgres** (optional via `supabase/schema.sql`, automatically falling back to local `.data/store.json` if env vars are omitted)

## Quick Start

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000` (and `http://localhost:3000/stats` for live funnel metrics).

### Environment Variables
See [`.env.example`](.env.example):
- `GEMINI_API_KEY` *(optional)*: Enables live Gemini Flash test generation for custom brands. Without it, the app uses curated presets (`Zomato`, `boAt`, `CRED`) and a vibe-aware local synthesizer.
- `NEXT_PUBLIC_WAITLIST_URL`: Your team's tracked Jammie waitlist link + UTM parameters.
- `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` *(optional)*: Run [`supabase/schema.sql`](supabase/schema.sql) in Supabase to persist sessions & events across serverless deploys.
