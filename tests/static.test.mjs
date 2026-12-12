import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { after, before, test } from "node:test";

const OUT_DIR = path.join(process.cwd(), "out");
const BASE_PATH = "/problem_statement_one";
const PORT = 3457;
let server;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

before(async () => {
  server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
    if (!reqUrl.pathname.startsWith(BASE_PATH)) {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }

    let relPath = reqUrl.pathname.slice(BASE_PATH.length) || "/";
    if (relPath.endsWith("/")) {
      relPath += "index.html";
    }
    const filePath = path.join(OUT_DIR, relPath);
    if (!filePath.startsWith(OUT_DIR) || !existsSync(filePath)) {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath);
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
    });
    res.end(readFileSync(filePath));
  });

  await new Promise((resolve) => server.listen(PORT, "127.0.0.1", resolve));
});

after(() => {
  if (server) {
    server.close();
  }
});

test("Static export out/ includes index.html, result/, stats/, and .nojekyll", () => {
  assert.ok(existsSync(path.join(OUT_DIR, "index.html")));
  assert.ok(existsSync(path.join(OUT_DIR, "result/index.html")));
  assert.ok(existsSync(path.join(OUT_DIR, "stats/index.html")));
  assert.ok(existsSync(path.join(OUT_DIR, ".nojekyll")));
});

test("GitHub Pages basePath /problem_statement_one/ serves landing, result, stats, and all static JS/CSS assets with HTTP 200", async () => {
  const homeRes = await fetch(`http://127.0.0.1:${PORT}${BASE_PATH}/`);
  assert.equal(homeRes.status, 200);
  const homeHtml = await homeRes.text();
  assert.match(homeHtml, /Jammie ke Jim Jam pe swagat hai/i);
  assert.match(homeHtml, /Test My Ego/i);
  assert.match(homeHtml, /\/problem_statement_one\/_next\/static\//);

  // Extract all /problem_statement_one/_next/static/... asset URLs and verify none 404
  const assetMatches = [
    ...homeHtml.matchAll(/\/problem_statement_one\/_next\/static\/[^"'\\]+/g),
  ].map((m) => m[0]);
  assert.ok(assetMatches.length > 0, "Expected static Next.js assets in HTML");

  for (const assetPath of new Set(assetMatches)) {
    const assetRes = await fetch(`http://127.0.0.1:${PORT}${assetPath}`);
    assert.equal(
      assetRes.status,
      200,
      `Expected HTTP 200 for static asset ${assetPath}`
    );
  }

  const resultRes = await fetch(`http://127.0.0.1:${PORT}${BASE_PATH}/result/`);
  assert.equal(resultRes.status, 200);
  const resultHtml = await resultRes.text();
  assert.match(resultHtml, /\/problem_statement_one\/_next\/static\//);

  const statsRes = await fetch(`http://127.0.0.1:${PORT}${BASE_PATH}/stats/`);
  assert.equal(statsRes.status, 200);
});
