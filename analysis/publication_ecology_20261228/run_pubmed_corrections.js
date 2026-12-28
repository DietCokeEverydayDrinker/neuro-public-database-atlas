// Re-run PubMed window counts only for candidates whose first exact-phrase query was ambiguous.
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const pubmedFile = path.join(dir, 'pubmed_counts_2016_2025.json');
const pubmed = readJson(pubmedFile);
const corrections = readJson(path.join(dir, 'corrections_20261228.json')).corrections;

const windows = [
  ['pubmed_2016_2019', '"2016/01/01"[Date - Publication] : "2019/12/31"[Date - Publication]'],
  ['pubmed_2020_2022', '"2020/01/01"[Date - Publication] : "2022/12/31"[Date - Publication]'],
  ['pubmed_2023_2025', '"2023/01/01"[Date - Publication] : "2025/12/31"[Date - Publication]'],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getCount(expr, range) {
  const term = `(${expr}) AND (${range})`;
  const url =
    'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&rettype=count&term=' +
    encodeURIComponent(term) +
    '&tool=neuro_public_database_atlas&email=research@example.org';
  let lastErr;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return Number(json.esearchresult.count);
    } catch (err) {
      lastErr = err;
      await sleep(1000 * attempt);
    }
  }
  throw lastErr;
}

async function main() {
  for (const [id, corr] of Object.entries(corrections)) {
    const row = pubmed.results.find((r) => r.id === id);
    if (!row) {
      console.warn(`missing row ${id}`);
      continue;
    }
    if (row.original_pubmed_2016_2019 == null) {
      row.original_pubmed_2016_2019 = row.pubmed_2016_2019;
      row.original_pubmed_2020_2022 = row.pubmed_2020_2022;
      row.original_pubmed_2023_2025 = row.pubmed_2023_2025;
      row.original_pubmed_2016_2025_total = row.pubmed_2016_2025_total;
    }
    const vals = {};
    for (const [key, range] of windows) {
      vals[key] = await getCount(corr.pubmed_expr, range);
      await sleep(220);
    }
    row.pubmed_2016_2019 = vals.pubmed_2016_2019;
    row.pubmed_2020_2022 = vals.pubmed_2020_2022;
    row.pubmed_2023_2025 = vals.pubmed_2023_2025;
    row.pubmed_2016_2025_total =
      row.pubmed_2016_2019 + row.pubmed_2020_2022 + row.pubmed_2023_2025;
    row.pubmed_query_expr = corr.pubmed_expr;
    row.correction_label = corr.label;
    row.corrected = true;
    console.log(
      `${id} ${corr.label} total=${row.pubmed_2016_2025_total} (${row.pubmed_2016_2019}/${row.pubmed_2020_2022}/${row.pubmed_2023_2025}) original=${row.original_pubmed_2016_2025_total}`
    );
  }
  pubmed.corrections_applied_at_utc = new Date().toISOString();
  pubmed.correction_note =
    'For IDs with corrected=true, window counts come from context-qualified queries in corrections_20261228.json. Original exact-phrase counts are preserved in original_pubmed_* fields.';
  fs.writeFileSync(pubmedFile, JSON.stringify(pubmed, null, 2), 'utf8');
  console.log(`wrote ${pubmedFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
