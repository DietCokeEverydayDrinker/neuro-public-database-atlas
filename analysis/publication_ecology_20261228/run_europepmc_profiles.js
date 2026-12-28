// Fetch 2016-2025 Europe PMC lite records for each candidate.
// Output: cache_epmc/<id>.json.gz with slim bibliographic fields.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { promisify } = require('util');

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

const dir = __dirname;
const cacheDir = path.join(dir, 'cache_epmc');
fs.mkdirSync(cacheDir, { recursive: true });

const queries = JSON.parse(fs.readFileSync(path.join(dir, 'queries_phrases.json'), 'utf8'));
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const correctionFile = path.join(dir, 'corrections_20261228.json');
const corrections = fs.existsSync(correctionFile) ? readJson(correctionFile).corrections || {} : {};
const argv = process.argv.slice(2);
function argValue(name, fallback) {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
}
const ids = argValue('--ids', '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const concurrency = Math.max(1, Number(argValue('--concurrency', '3')));
const force = argv.includes('--force');
const selected = ids.length ? queries.filter((q) => ids.includes(q.id)) : queries;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function escPhrase(term) {
  return String(term).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

async function fetchJson(url) {
  let lastErr;
  for (let attempt = 1; attempt <= 8; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 180000);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'neuro-public-database-atlas/1.0',
          Accept: 'application/json',
        },
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
      }
      const json = await res.json();
      clearTimeout(timer);
      return json;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt === 8) break;
      const wait = Math.min(60000, 1500 * 2 ** (attempt - 1));
      console.warn(`  retry ${attempt} after ${wait}ms: ${err.message}`);
      await sleep(wait);
    }
  }
  throw lastErr;
}

function slimRecord(rec) {
  return {
    pmid: rec.pmid || '',
    doi: rec.doi || '',
    title: rec.title || '',
    journal: rec.journalTitle || '',
    issn: rec.journalIssn || '',
    year: Number(rec.pubYear) || null,
    cited: Number(rec.citedByCount) || 0,
    pubType: rec.pubType || '',
    firstPublicationDate: rec.firstPublicationDate || '',
    isOpenAccess: rec.isOpenAccess || '',
  };
}

async function profileOne(q) {
  const outFile = path.join(cacheDir, `${q.id}.json.gz`);
  const correction = corrections[q.id] || null;
  const epmcQuery = correction
    ? `(${correction.epmc_expr}) AND (PUB_YEAR:[2016 TO 2025]) AND (SRC:MED)`
    : `(TITLE_ABS:"${escPhrase(q.term)}") AND (PUB_YEAR:[2016 TO 2025]) AND (SRC:MED)`;
  if (!force && fs.existsSync(outFile)) {
    try {
      const cached = JSON.parse((await gunzip(fs.readFileSync(outFile))).toString('utf8'));
      if (cached.complete && cached.query === epmcQuery) {
        console.log(`${q.id} cached hit=${cached.hit_count} records=${cached.records.length}`);
        return cached;
      }
    } catch (err) {
      console.warn(`${q.id} cache unreadable, refetch: ${err.message}`);
    }
  }

  let cursor = '*';
  let hitCount = null;
  let pages = 0;
  const records = [];
  const started = Date.now();

  while (true) {
    const url =
      'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=' +
      encodeURIComponent(epmcQuery) +
      '&format=json&resultType=lite&pageSize=1000&cursorMark=' +
      encodeURIComponent(cursor);
    const data = await fetchJson(url);
    if (hitCount === null) hitCount = Number(data.hitCount) || 0;
    const rows = data.resultList && data.resultList.result ? data.resultList.result : [];
    if (rows.length === 0) break;
    for (const rec of rows) records.push(slimRecord(rec));
    pages += 1;
    const next = data.nextCursorMark || '';
    if (!next || next === cursor || records.length >= hitCount) break;
    cursor = next;
    if (pages > 80) {
      console.warn(`${q.id} page cap reached at ${records.length}/${hitCount}`);
      break;
    }
    await sleep(120);
  }

  const complete = hitCount !== null && records.length >= hitCount;
  const payload = {
    id: q.id,
    term: q.term,
    correction_label: correction ? correction.label : null,
    unit_type: q.unit_type,
    query: epmcQuery,
    hit_count: hitCount,
    fetched_at_utc: new Date().toISOString(),
    pages,
    complete,
    elapsed_sec: Math.round((Date.now() - started) / 1000),
    records,
  };
  const gz = await gzip(Buffer.from(JSON.stringify(payload), 'utf8'), { level: 6 });
  fs.writeFileSync(outFile, gz);
  console.log(
    `${q.id} ${q.term} hit=${hitCount} records=${records.length} pages=${pages} complete=${complete} ${payload.elapsed_sec}s`
  );
  return payload;
}

async function main() {
  let index = 0;
  const workers = Array.from({ length: Math.min(concurrency, selected.length) }, async () => {
    while (true) {
      const my = index++;
      if (my >= selected.length) return;
      const q = selected[my];
      try {
        await profileOne(q);
      } catch (err) {
        console.error(`FAILED ${q.id} ${q.term}: ${err.stack || err.message}`);
        process.exitCode = 1;
      }
    }
  });
  await Promise.all(workers);
  console.log('DONE');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
