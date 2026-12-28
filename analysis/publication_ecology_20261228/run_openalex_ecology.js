const fs = require("fs");
const path = require("path");

const OUT_DIR = __dirname;
const OUT_JSON = path.join(OUT_DIR, "openalex_raw_2026-12-28.json");
const CACHE_DIR = path.join(OUT_DIR, "cache");
const START_YEAR = 2016;
const END_YEAR = 2025;
const BASE = "https://api.openalex.org/works";
const queries = JSON.parse(fs.readFileSync(path.join(OUT_DIR, "queries_phrases.json"), "utf8"));

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function fetchJson(url, tries = 8) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(20000),
        headers: {
          "User-Agent": "neuro-public-database-atlas/1.0",
          "Accept": "application/json"
        }
      });
      if (res.status === 429 || res.status >= 500) {
        await sleep(1000 * Math.pow(2, i));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Non-JSON response ${url}`);
      }
      if (data.error || !data.meta) {
        throw new Error(`OpenAlex error payload ${url}: ${text.slice(0, 300)}`);
      }
      return data;
    } catch (err) {
      if (i === tries - 1) throw err;
      await sleep(1000 * Math.pow(2, i));
    }
  }
  throw new Error(`Retries exhausted for ${url}`);
}

function worksUrl(term, groupBy, perPage) {
  const params = new URLSearchParams();
  params.set(
    "filter",
    `title_and_abstract.search:"${term}",publication_year:${START_YEAR}-${END_YEAR},type:article,primary_location.source.type:journal`
  );
  params.set("group_by", groupBy);
  params.set("per-page", String(perPage));
  params.set("mailto", "research@example.org");
  return `${BASE}?${params.toString()}`;
}

async function mapLimit(items, limit, fn) {
  let cursor = 0;
  const results = new Array(items.length);
  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= items.length) return;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: limit }, () => worker()));
  return results;
}

async function main() {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const started = new Date().toISOString();
  const results = await mapLimit(queries, 2, async (q, idx) => {
    await sleep(120);
    const cacheFile = path.join(CACHE_DIR, `${q.id}.json`);
    if (fs.existsSync(cacheFile)) {
      const cached = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
      console.log(`${idx + 1}/${queries.length} ${q.id} cached total=${cached.openalex_work_count}`);
      return cached;
    }
    const yearUrl = worksUrl(q.term, "publication_year", 100);
    const sourceUrl = worksUrl(q.term, "primary_location.source.id", 200);
    const [yearResp, sourceResp] = await Promise.all([fetchJson(yearUrl), fetchJson(sourceUrl)]);
    const years = {};
    for (const g of yearResp.group_by || []) years[String(g.key)] = g.count;
    const sources = (sourceResp.group_by || []).map(g => ({
      id: g.key,
      name: g.key_display_name,
      count: g.count
    }));
    const row = {
      id: q.id,
      term: q.term,
      unit_type: q.unit_type,
      openalex_work_count: yearResp.meta?.count ?? null,
      source_group_count: sourceResp.meta?.count ?? null,
      top200_article_coverage: yearResp.meta?.count
        ? Math.round(1000 * sources.reduce((a, b) => a + b.count, 0) / yearResp.meta.count) / 10
        : null,
      years,
      top_sources: sources
    };
    fs.writeFileSync(cacheFile, JSON.stringify(row, null, 2), "utf8");
    console.log(`${idx + 1}/${queries.length} ${q.id} ${q.term} total=${row.openalex_work_count} sources=${row.source_group_count} coverage=${row.top200_article_coverage}`);
    return row;
  });
  const payload = {
    generated_at_utc: started,
    source: "OpenAlex Works API",
    filter_definition:
      "Exact phrase in title_and_abstract.search; publication_year 2016-2025; type=article; primary_location.source.type=journal",
    caveats: [
      "Counts are title/abstract-name-visible original journal articles, not all uses or official publication totals.",
      "Preprints, reviews, editorials, books, conference abstracts and articles not naming the database in title/abstract are excluded.",
      "One high-signal phrase was used per candidate; ambiguous abbreviations may retain false positives and full-name-only queries may miss abbreviation-only papers.",
      "Top-source counts retain at most the first 200 journal groups returned by OpenAlex."
    ],
    queries: results
  };
  fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), "utf8");
  console.log(`WROTE ${OUT_JSON}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
