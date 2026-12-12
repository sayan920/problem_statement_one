import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { after, before, test } from "node:test";

const PORT = 3456;
const BASE = `http://127.0.0.1:${PORT}`;
let server;

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server did not respond on ${url} within ${timeoutMs}ms`);
}

before(async () => {
  server = spawn(
    process.execPath,
    ["./node_modules/next/dist/bin/next", "start", "-p", String(PORT), "-H", "127.0.0.1"],
    {
      cwd: process.cwd(),
      env: { ...process.env, NODE_ENV: "production" },
      stdio: "pipe",
    }
  );
  await waitForServer(`${BASE}/`);
});

after(() => {
  if (server && !server.killed) {
    server.kill("SIGTERM");
  }
});

test("Landing page renders Hinglish hook and brand input", async () => {
  const res = await fetch(`${BASE}/`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Jammie ke Jim Jam pe swagat hai/i);
  assert.match(html, /Test My Ego/i);
});

test("POST /api/game/start rejects empty brand name cleanly", async () => {
  const res = await fetch(`${BASE}/api/game/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ brandName: "   " }),
  });
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.match(data.error, /Enter a brand/i);
});

test("Full game flow: Zomato preset start -> 3 rounds complete -> /result/[id] -> OG image -> /stats", async () => {
  // 1. Start game with Zomato preset
  const startRes = await fetch(`${BASE}/api/game/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      brandName: "Zomato",
      vibe: "Witty",
      utmSource: "instagram",
    }),
  });
  assert.equal(startRes.status, 200);
  const startData = await startRes.json();
  assert.ok(startData.sessionId);
  assert.equal(startData.sourceMode, "preset");
  assert.equal(startData.rounds.length, 3);

  // Pick 1 authentic + 2 chatgpt_slop to test 1/3 verdict
  const selections = startData.rounds.map((round, idx) => {
    const choice =
      idx === 0
        ? round.choices.find((c) => c.kind === "authentic")
        : round.choices.find((c) => c.kind === "chatgpt_slop");
    return { roundNumber: round.roundNumber, choiceId: choice.id };
  });

  // 2. Complete game
  const completeRes = await fetch(`${BASE}/api/game/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: startData.sessionId,
      selections,
    }),
  });
  assert.equal(completeRes.status, 200);
  const completeData = await completeRes.json();
  assert.equal(completeData.session.score, 1);
  assert.equal(
    completeData.session.verdict.archetypeTitle,
    "Agency Brief Survivor"
  );
  assert.ok(completeData.session.verdict.bannedWords.length > 0);

  // 3. Result page renders server-side with Made with Jammie
  const resultRes = await fetch(`${BASE}/result/${startData.sessionId}`);
  assert.equal(resultRes.status, 200);
  const resultHtml = await resultRes.text();
  assert.match(resultHtml, /Agency Brief Survivor/);
  assert.match(resultHtml, /Made with Jammie/);

  // 4. Dynamic OG image endpoint returns valid PNG
  const ogRes = await fetch(`${BASE}/api/og/${startData.sessionId}`);
  assert.equal(ogRes.status, 200);
  assert.match(ogRes.headers.get("content-type") ?? "", /image\/png/);

  // 5. Log share & waitlist events, verify /api/stats reflects them
  const evtRes = await fetch(`${BASE}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: startData.sessionId,
      eventType: "waitlist_clicked",
      utmSource: "instagram",
    }),
  });
  assert.equal(evtRes.status, 200);

  const statsRes = await fetch(`${BASE}/api/stats`);
  assert.equal(statsRes.status, 200);
  const stats = await statsRes.json();
  assert.ok(stats.gamesStarted >= 1);
  assert.ok(stats.gamesCompleted >= 1);
  assert.ok(stats.waitlistClicked >= 1);
});

test("Custom brand with pitch & blocked SSRF localhost URL falls back safely", async () => {
  const res = await fetch(`${BASE}/api/game/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      brandName: "ChaiStack",
      brandUrl: "http://127.0.0.1:8080/admin",
      brandPitch: "Sarcastic filter coffee for overworked PMs",
      vibe: "Desi",
    }),
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.brandName, "ChaiStack");
  assert.equal(data.rounds.length, 3);
  for (const round of data.rounds) {
    assert.equal(round.choices.length, 3);
  }
});
