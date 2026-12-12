import * as cheerio from "cheerio";

export interface ScrapedBrandContext {
  ok: boolean;
  title: string;
  description: string;
  headings: string[];
  snippets: string[];
  summaryText: string;
}

/**
 * Fetches public website metadata and top copy with a strict 3.5s timeout.
 * Never throws; returns ok=false on Cloudflare blocks, JS-only shells, or timeouts.
 */
export async function scrapeBrandContext(
  url: string
): Promise<ScrapedBrandContext> {
  const empty: ScrapedBrandContext = {
    ok: false,
    title: "",
    description: "",
    headings: [],
    snippets: [],
    summaryText: "",
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; JammieJimJamBot/1.0; +https://jammie.ai)",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    if (!res.ok) return empty;

    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) return empty;

    // Cap read to 250KB so huge pages don't stall
    const html = (await res.text()).slice(0, 250_000);
    const $ = cheerio.load(html);

    $("script, style, noscript, svg, iframe").remove();

    const title = $("title").first().text().replace(/\s+/g, " ").trim();
    const metaDesc =
      $('meta[name="description"]').attr("content") ??
      $('meta[property="og:description"]').attr("content") ??
      "";
    const description = metaDesc.replace(/\s+/g, " ").trim();

    const headings: string[] = [];
    $("h1, h2")
      .slice(0, 6)
      .each((_, el) => {
        const txt = $(el).text().replace(/\s+/g, " ").trim();
        if (txt.length >= 6 && txt.length <= 160) {
          headings.push(txt);
        }
      });

    const snippets: string[] = [];
    $("p")
      .slice(0, 8)
      .each((_, el) => {
        const txt = $(el).text().replace(/\s+/g, " ").trim();
        if (txt.length >= 25 && txt.length <= 220) {
          snippets.push(txt);
        }
      });

    const combined = [title, description, ...headings.slice(0, 3), ...snippets.slice(0, 3)]
      .filter(Boolean)
      .join(" | ")
      .slice(0, 1200);

    if (combined.length < 20) {
      return empty;
    }

    return {
      ok: true,
      title,
      description,
      headings,
      snippets,
      summaryText: combined,
    };
  } catch {
    return empty;
  } finally {
    clearTimeout(timer);
  }
}
