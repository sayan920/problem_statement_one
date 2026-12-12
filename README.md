# Jammie's Jim Jam — *Can You Spot Your Own Brand?*

Mobile-first, zero-signup, **45-second Brand Blind Test** built for Jammie (ShopOS) and `#TheNextBet`.

> *"Jammie ke Jim Jam pe swagat hai — Think your brand has a real voice? Prove it in 45 seconds."*

## What's Inside
1. **Page 1 — Gravity Drop Opener (`/`):** Interactive `matter-js` 2D physics clutter blocks (*"WhatsApp Brief v9"*, *"Agency Retainer"*, *"Generic AI Copy"*) you can flick with your thumb, paired with zero-friction brand input (Name + Website URL or 1-line pitch + Vibe tag) and 1-tap presets (`Zomato`, `boAt`, `CRED`).
2. **Page 2 — 3-Round Brand Blind Test:** Rapid-fire 3 rounds (*Instagram Hook*, *Homepage Hero*, *Angry Customer Reply*) pitting your authentic brand voice against generic ChatGPT slop and cliché competitors, with instant sarcastic micro-reactions.
3. **Pages 3 & 4 — Verdict Card, PNG Export & Share/Waitlist Loop (`/result/`):**
   - **Blueprint Fluff Reveal** overlay before showing your Verdict Card
   - Toggleable **9:16 IG Story** and **4:5 LinkedIn Feed** card formats stamped **"Made with Jammie"**
   - **Brand Memory Fix** + **Banned Words** strip inspired by ShopOS
   - 1-tap **Web Share API**, **PNG Download** (`html-to-image`), **Clean Screenshot View** fallback for Instagram/LinkedIn in-app browsers, self-contained shareable result links, and tracked **Jammie Waitlist CTA**
4. **Live Judge Telemetry (`/stats/`):** Funnel dashboard tracking Page Views, Completion Rate, Share Rate, Viral $K$-Factor (`?ref=`), and Waitlist Conversion.

## Deploy to GitHub Pages
This project exports as a 100% static Next.js bundle (`output: "export"`) via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. Push your changes to `main`.
2. In your GitHub repo, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions** (instead of "Deploy from a branch", which serves `README.md`).
3. GitHub Actions automatically builds `out/` with `NEXT_PUBLIC_BASE_PATH=/problem_statement_one` and publishes the live web app!

## Local Development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000` (and `http://localhost:3000/stats/` for funnel metrics).
