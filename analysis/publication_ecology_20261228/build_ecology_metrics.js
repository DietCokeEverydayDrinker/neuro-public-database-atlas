// Build publication-ecology metrics for the 2026-12-28 breadth map.
// Reads only public bibliographic metadata cached from Europe PMC/PubMed.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const dir = __dirname;
const base = path.resolve(dir, '..', '..');
// The public repository uses stable English data paths; the internal workbench keeps dated filenames.
const publicLayout = fs.existsSync(path.join(base, 'index.html')) && fs.existsSync(path.join(base, 'data', 'database_candidates.csv'));
const internalCandidateFile = publicLayout
  ? ''
  : fs.readdirSync(base).find((name) => name.startsWith('11_') && name.endsWith('.csv'));
if (!publicLayout && !internalCandidateFile) throw new Error('Candidate master table was not found');
const candidateFile = publicLayout
  ? path.join(base, 'data', 'database_candidates.csv')
  : path.join(base, internalCandidateFile);
const outCsv = publicLayout
  ? path.join(base, 'data', 'publication_ecology_100.csv')
  : path.join(base, '13_数据库发表生态与十年趋势_20261228.csv');
const outJson = path.join(dir, 'ecology_metrics_20261228.json');

function parseCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      // ignore; \n handles row end
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((x) => x !== ''));
}

function csvCell(value) {
  return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
}

function writeCsv(file, header, rows) {
  const lines = [header.map(csvCell).join(',')];
  for (const row of rows) lines.push(header.map((h) => csvCell(row[h])).join(','));
  fs.writeFileSync(file, '\uFEFF' + lines.join('\r\n') + '\r\n', 'utf8');
}

function pct(n, d, digits = 1) {
  if (!d) return '';
  return ((n / d) * 100).toFixed(digits);
}

function median(values) {
  if (!values.length) return '';
  const a = [...values].sort((x, y) => x - y);
  const mid = Math.floor(a.length / 2);
  return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
}

function mean(values) {
  if (!values.length) return '';
  return values.reduce((s, x) => s + x, 0) / values.length;
}

const candidateRows = parseCsv(fs.readFileSync(candidateFile, 'utf8'));
const candidateHeader = candidateRows.shift();
const candidates = candidateRows.map((r) =>
  Object.fromEntries(candidateHeader.map((h, i) => [h, r[i] || '']))
);
const byId = new Map(candidates.map((c) => [c.id, c]));

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const queries = readJson(path.join(dir, 'queries_phrases.json'));
const pubmed = readJson(path.join(dir, 'pubmed_counts_2016_2025.json'));
const pubmedById = new Map(pubmed.results.map((r) => [r.id, r]));
const aliases = readJson(path.join(dir, 'alias_counts_2016_2025.json'));
const aliasById = new Map();
for (const a of aliases.results) {
  if (!aliasById.has(a.id)) aliasById.set(a.id, []);
  aliasById.get(a.id).push(a);
}
const corrections = readJson(path.join(dir, 'corrections_20261228.json')).corrections || {};

const tierFile = readJson(path.join(dir, 'journal_tier_rules_20261228.json'));
const tierRules = tierFile.tiers;
const tierSets = Object.fromEntries(
  Object.entries(tierRules).map(([k, v]) => [k, new Set(v)])
);

function journalTier(journal) {
  if (!journal || journal === '(none)') return 'T4_other';
  if (tierSets.T1_top.has(journal)) return 'T1_top';
  if (tierSets.T2_subflagship.has(journal)) return 'T2_subflagship';
  if (tierSets.T3_strong_specialty.has(journal)) return 'T3_strong_specialty';
  return 'T4_other';
}

const nonResearchRe =
  /\b(correction|published erratum|erratum|comment|editorial|letter|news|retraction|retracted publication|expression of concern|congress|meeting abstract|preprint)\b/i;
const reviewRe = /\b(review|meta-analysis|systematic review)\b/i;

const topicRules = [
  ['神经精神核心', /parkinson|alzheimer|dementia|cognit|stroke|multiple sclerosis|amyotrophic|\bals\b|huntington|epilep|seizure|brain inj|traumatic brain|sleep|migraine|headache|neuropath|myasthen|neuropathy|glioma|glioblastoma|brain tumor|brain tumour|brain metasta|psychiat|depress|schizophren|autism|\badhd\b|neurodevelop|\beeg\b|electroencephal|demyelin|neuromyelitis|neuro/i],
  ['遗传组学', /genetic|genom|gwas|variant|polygenic|transcriptom|proteom|metabolom|epigenom|multi-omic|whole-genome|whole genome|exome|epigenetic|mendelian|biomarker/i],
  ['影像电生理', /\bmri\b|neuroimage|radiomic|\bpet\b|amyloid|\btau\b|connectom|\beeg\b|\bmeg\b|computed tomography|ultrasound|imaging/i],
  ['数字与AI方法', /machine learning|deep learning|artificial intelligence|\bai\b|algorithm|prediction model|predictive model|nomogram|neural network|natural language|large language|wearable|digital|smartphone|sensor|telehealth|telemedicine|mhealth|real-world data|big data/i],
  ['心血管代谢', /cardiovascular|hypertension|diabetes|metabolic|obesity|lipid|cholesterol|heart failure|atrial fibrillation|coronary|myocardial|insulin|atherosclerosis/i],
  ['老龄功能', /aging|ageing|older adult|elderly|frailty|sarcopenia|disability|functional|fall|gait|caregiv|long-term care|quality of life|multimorbid/i],
  ['肿瘤围术期', /cancer|tumor|tumour|carcinoma|oncol|neoplas|chemotherap|radiotherap|immunotherap|surg|operation|postoperat|perioperat|metasta/i],
  ['重症急诊', /intensive care|\bicu\b|critical illness|critically ill|sepsis|mechanical ventilation|emergency|resuscitat|trauma|shock|acute kidney/i],
  ['照护费用药物', /cost|expenditure|utilization|utilisation|prescription|medication|drug|treatment|therapy|adherence|readmission|hospitalization|health services|insurance|claims|medicare|medicaid|economic/i],
  ['儿童发育', /children|child|adolescen|pediatric|paediatric|autism|\badhd\b|development|school|youth|infant|birth|pregnan/i],
  ['营养环境行为', /diet|nutrition|food|nutrient|vitamin|physical activity|exercise|sedentary|smoking|alcohol|sleep duration|air pollution|greenness|environment|exposure|lead|cadmium|phenol|pesticide/i],
  ['差异公平社会', /disparit|inequal|equity|ethnic|racial|rural|urban|socioeconomic|education|income|sex difference|gender|segregation|deprivation/i],
];

function topicCounts(records) {
  const m = new Map(topicRules.map(([label]) => [label, 0]));
  for (const r of records) {
    const text = r.title || '';
    for (const [label, re] of topicRules) {
      if (re.test(text)) m.set(label, m.get(label) + 1);
    }
  }
  return m;
}

function topicString(records, limit = 4) {
  if (!records.length) return '';
  const m = topicCounts(records);
  return [...m.entries()]
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh'))
    .slice(0, limit)
    .map(([k, n]) => `${k}:${pct(n, records.length, 0)}%`)
    .join('; ');
}

const PROXY_IDS = new Set(['N064', 'N065', 'N066']);
const PLATFORM_UNDER_IDS = new Set([
  'N028', 'N030', 'N031', 'N032', 'N037', 'N038', 'N039', 'N041', 'N047', 'N073', 'N072',
]);
const NAME_UNDER_IDS = new Set(['N099']);
const EPMC_CROSSCHECK_IDS = new Set(['N025', 'N049', 'N093']);
const METHODS_VENUE_IDS = new Set(['N009', 'N031', 'N032', 'N072']);
const EXTRA_CAVEATS = {
  N057: '题录画像覆盖美国Medicare理赔研究生态，不等同于单一ResDAC申请数据集',
  N094: 'National Health Insurance Service可能出现在其他国家医保语境；抽样以韩国NHIS为主，建议加Korea限定复核',
  N095: '主名以台湾NHIRD为主，建议加Taiwan限定复核其他同名全国保险数据库',
  N099: 'QResearch论文常在方法中描述数据库而不写名称，摘要可见题录数是明显下限',
};

const shortName = (name) => {
  let s = String(name || '');
  const m = s.match(/\(([^)]+)\)\s*$/);
  if (m) s = m[1];
  return s.length > 48 ? s.slice(0, 48) + '…' : s;
};

const outRows = [];
const detail = [];
let missingCaches = [];

for (const q of queries) {
  const c = byId.get(q.id);
  if (!c) continue;
  const pm = pubmedById.get(q.id) || {};
  const correction = corrections[q.id] || null;
  const cacheFile = path.join(dir, 'cache_epmc', `${q.id}.json.gz`);
  if (!fs.existsSync(cacheFile)) {
    missingCaches.push(q.id);
    continue;
  }
  let ep;
  try {
    ep = JSON.parse(zlib.gunzipSync(fs.readFileSync(cacheFile)).toString('utf8'));
  } catch (err) {
    missingCaches.push(q.id);
    continue;
  }
  const allRecords = (ep.records || []).filter((r) => r.year >= 2016 && r.year <= 2025);
  const cleanRecords = allRecords.filter((r) => !nonResearchRe.test(r.pubType || ''));
  const reviews = cleanRecords.filter((r) => reviewRe.test(r.pubType || ''));
  const nonResearchN = allRecords.length - cleanRecords.length;

  const yearCounts = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [2016 + i, 0]));
  for (const r of cleanRecords) yearCounts[r.year] += 1;
  const earlyN = [2016, 2017, 2018, 2019].reduce((s, y) => s + yearCounts[y], 0);
  const midN = [2020, 2021, 2022].reduce((s, y) => s + yearCounts[y], 0);
  const recentN = [2023, 2024, 2025].reduce((s, y) => s + yearCounts[y], 0);
  const earlyAvg = earlyN / 4;
  const midAvg = midN / 3;
  const recentAvg = recentN / 3;
  const momentum = earlyAvg > 0 ? recentAvg / earlyAvg : null;
  const momentumRecentVsMid = midAvg > 0 ? recentAvg / midAvg : null;
  const recentShare = cleanRecords.length ? recentN / cleanRecords.length : null;

  let trendLabel = '无可比题录';
  if (cleanRecords.length === 0) trendLabel = '无可比题录';
  else if (cleanRecords.length < 20) trendLabel = '命名量过低待核';
  else if (earlyN === 0 && midN === 0) trendLabel = recentN > 0 ? '新兴起步' : '无可比题录';
  else if (midAvg === 0) trendLabel = recentN > 0 ? '新兴起步' : '早期少量';
  else if (recentAvg >= 1.3 * midAvg) trendLabel = '加速上升';
  else if (recentAvg >= 1.1 * midAvg) trendLabel = '仍在上升';
  else if (recentAvg >= 0.9 * midAvg) trendLabel = '高位平台/持平';
  else if (recentAvg >= 0.7 * midAvg) trendLabel = '降温';
  else trendLabel = '明显降温';

  const journalMap = new Map();
  const tierCounts = { T1_top: 0, T2_subflagship: 0, T3_strong_specialty: 0, T4_other: 0 };
  for (const r of cleanRecords) {
    const j = r.journal || '(none)';
    journalMap.set(j, (journalMap.get(j) || 0) + 1);
    tierCounts[journalTier(j)] += 1;
  }
  const topJournals = [...journalMap.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6);
  const topJournalText = topJournals.map(([j, n]) => `${j}(${n})`).join('; ');
  const top10n = [...journalMap.values()]
    .sort((a, b) => b - a)
    .slice(0, 10)
    .reduce((s, n) => s + n, 0);

  const cites = cleanRecords.map((r) => r.cited || 0);
  const oldCites = cleanRecords.filter((r) => r.year <= 2019).map((r) => r.cited || 0);
  const recentRecords = cleanRecords.filter((r) => r.year >= 2023);
  const topRecent = [...recentRecords]
    .sort((a, b) => (b.cited || 0) - (a.cited || 0) || String(b.year).localeCompare(String(a.year)))
    .slice(0, 2);
  const examples = topRecent
    .map((r) => `${r.year} ${r.journal}: ${r.title}`.replace(/\s+/g, ' ').slice(0, 230))
    .join(' || ');

  const tCounts = topicCounts(cleanRecords);
  const neuroShare = cleanRecords.length ? pct(tCounts.get('神经精神核心'), cleanRecords.length, 1) : '';

  let metricStatus = correction ? 'usable_context_corrected' : 'usable_direct_named_visibility';
  if (PROXY_IDS.has(q.id)) metricStatus = 'proxy_not_comparable';
  else if (q.id === 'N061') metricStatus = 'title_visibility_underestimate_alias_available';
  else if (EPMC_CROSSCHECK_IDS.has(q.id)) metricStatus = 'usable_epmc_title_abstract_crosscheck';
  else if (METHODS_VENUE_IDS.has(q.id)) metricStatus = 'usable_but_methods_platform_undercount';
  else if (PLATFORM_UNDER_IDS.has(q.id)) metricStatus = 'usable_but_platform_name_undercount';
  else if (NAME_UNDER_IDS.has(q.id)) metricStatus = 'usable_but_name_visibility_undercount';
  if (cleanRecords.length === 0 && !PROXY_IDS.has(q.id)) metricStatus = 'no_named_records';

  let segment = '';
  if (PROXY_IDS.has(q.id)) segment = 'X_基础设施或代理_单列不排名';
  else if (cleanRecords.length < 20) segment = 'E_命名产出极低或早期';
  else if (cleanRecords.length >= 2000) segment = 'A_高可见大领域';
  else if (cleanRecords.length >= 500) segment = 'B_成熟中大规模';
  else if (cleanRecords.length >= 100) segment = 'C_专科活跃';
  else segment = 'D_小众或早期';

  const aliasRows = aliasById.get(q.id) || [];
  const aliasText = aliasRows
    .map((a) => `${a.label}=${a.total}(${a['2016_2019']}/${a['2020_2022']}/${a['2023_2025']})`)
    .join('; ');

  const alertNotes = [];
  if (correction) alertNotes.push('首轮精确短语存在同名误命中，已按上下文限定式重查');
  if (EXTRA_CAVEATS[q.id]) alertNotes.push(EXTRA_CAVEATS[q.id]);
  if (PROXY_IDS.has(q.id)) alertNotes.push('主检索词是机构/基础设施名，题录数不能代表数据库产出');
  if (METHODS_VENUE_IDS.has(q.id)) alertNotes.push('方法/工程类发表与会议论文未完整进入PubMed/Europe PMC，题录数偏低');
  if (PLATFORM_UNDER_IDS.has(q.id)) alertNotes.push('平台名常只写在方法或致谢，题录数是下限');
  if (EPMC_CROSSCHECK_IDS.has(q.id)) alertNotes.push('PubMed短语命中异常低或为0，本表以Europe PMC题录交叉核对');
  if (reviews.length) alertNotes.push(`含综述/荟萃分析${reviews.length}条`);
  if (nonResearchN) alertNotes.push(`已排除更正/评论/社论/通讯等${nonResearchN}条`);
  if (cleanRecords.length > 0 && cleanRecords.length < 20) alertNotes.push('题录量小，比例与引用不稳定');

  const row = {
    id: q.id,
    name_cn: c.name_cn,
    name_en: c.name_en,
    cluster: c.cluster,
    unit_type: q.unit_type,
    query_used: correction ? correction.label : q.term,
    query_correction_applied: correction ? 'yes' : 'no',
    pubmed_2016_2019: pm.pubmed_2016_2019,
    pubmed_2020_2022: pm.pubmed_2020_2022,
    pubmed_2023_2025: pm.pubmed_2023_2025,
    pubmed_total: pm.pubmed_2016_2025_total,
    epmc_total: ep.hit_count,
    epmc_clean_n: cleanRecords.length,
    epmc_reviews_n: reviews.length,
    epmc_excluded_nonresearch: nonResearchN,
    clean_2016_2019: earlyN,
    clean_2020_2022: midN,
    clean_2023_2025: recentN,
    recent_share_pct: pct(recentN, cleanRecords.length, 1),
    momentum_recent_vs_early: momentum == null ? '' : momentum.toFixed(2),
    momentum_recent_vs_mid: momentumRecentVsMid == null ? '' : momentumRecentVsMid.toFixed(2),
    trend_label: trendLabel,
    visibility_segment: segment,
    metric_status: metricStatus,
    top_journals: topJournalText,
    top10_journal_share_pct: pct(top10n, cleanRecords.length, 1),
    tier_T1_n: tierCounts.T1_top,
    tier_T2_n: tierCounts.T2_subflagship,
    tier_T3_n: tierCounts.T3_strong_specialty,
    tier_T4_n: tierCounts.T4_other,
    high_tier_T1T2_share_pct: pct(tierCounts.T1_top + tierCounts.T2_subflagship, cleanRecords.length, 1),
    strong_T3_share_pct: pct(tierCounts.T3_strong_specialty, cleanRecords.length, 1),
    mean_cites: mean(cites) === '' ? '' : mean(cites).toFixed(1),
    median_cites: median(cites),
    mean_cites_2016_2019: mean(oldCites) === '' ? '' : mean(oldCites).toFixed(1),
    pct_cited_100plus: pct(cites.filter((x) => x >= 100).length, cites.length, 1),
    neuro_title_share_pct: neuroShare,
    dominant_topics: topicString(cleanRecords, 4),
    recent_topics: topicString(recentRecords, 4),
    alias_crosscheck: aliasText,
    recent_high_cited_examples: examples,
    caveats: alertNotes.join('；'),
  };
  outRows.push(row);
  detail.push({
    ...row,
    year_counts: yearCounts,
    tier_counts: tierCounts,
    top_journals_list: topJournals.map(([journal, n]) => ({ journal, n, tier: journalTier(journal) })),
    recent_high_cited_examples: topRecent.map((r) => ({
      year: r.year,
      journal: r.journal,
      cited: r.cited,
      pmid: r.pmid,
      title: r.title,
    })),
    early_annual_avg: Number(earlyAvg.toFixed(1)),
    mid_annual_avg: Number(midAvg.toFixed(1)),
    recent_annual_avg: Number(recentAvg.toFixed(1)),
    reviews_n: reviews.length,
  });
}

const header = [
  'id', 'name_cn', 'name_en', 'cluster', 'unit_type', 'query_used',
  'query_correction_applied',
  'pubmed_2016_2019', 'pubmed_2020_2022', 'pubmed_2023_2025', 'pubmed_total',
  'epmc_total', 'epmc_clean_n', 'epmc_reviews_n', 'epmc_excluded_nonresearch',
  'clean_2016_2019', 'clean_2020_2022', 'clean_2023_2025', 'recent_share_pct',
  'momentum_recent_vs_early', 'momentum_recent_vs_mid', 'trend_label', 'visibility_segment', 'metric_status',
  'top_journals', 'top10_journal_share_pct',
  'tier_T1_n', 'tier_T2_n', 'tier_T3_n', 'tier_T4_n',
  'high_tier_T1T2_share_pct', 'strong_T3_share_pct',
  'mean_cites', 'median_cites', 'mean_cites_2016_2019', 'pct_cited_100plus',
  'neuro_title_share_pct', 'dominant_topics', 'recent_topics',
  'alias_crosscheck', 'recent_high_cited_examples', 'caveats',
];
writeCsv(outCsv, header, outRows);

// Keep the candidate master table's saturation field in sync with this analysis.
const outById = new Map(outRows.map((r) => [r.id, r]));
for (const c of candidates) {
  const r = outById.get(c.id);
  if (!r) continue;
  if (r.metric_status === 'proxy_not_comparable') {
    c.saturation = `主检索词为机构或基础设施名，题录数不可直接比较；别名参考: ${r.alias_crosscheck || '无'}`;
  } else if (r.id === 'N061') {
    c.saturation = `主词题录数明显低估；别名参考: ${r.alias_crosscheck}`;
  } else if (r.metric_status === 'usable_epmc_title_abstract_crosscheck') {
    c.saturation = `Europe PMC题录命名2016-2025=${r.epmc_clean_n}（${r.clean_2016_2019}/${r.clean_2020_2022}/${r.clean_2023_2025}）；PubMed短语检索异常，已交叉核对`;
  } else {
    const prefix = r.query_correction_applied === 'yes' ? '上下文校正后' : '';
    c.saturation = `${prefix}PubMed题录命名2016-2025=${r.pubmed_total}（${r.pubmed_2016_2019}/${r.pubmed_2020_2022}/${r.pubmed_2023_2025}）；${r.visibility_segment}`;
  }
}
writeCsv(candidateFile, candidateHeader, candidates);

fs.writeFileSync(
  outJson,
  JSON.stringify(
    {
      generated_at_utc: new Date().toISOString(),
      source: 'Europe PMC REST lite snapshot + PubMed E-utilities counts; see README/method note',
      journal_tier_version: tierFile.version || '2026-12-28-editorial-v1',
      candidate_count: outRows.length,
      missing_caches: missingCaches,
      rows: detail,
    },
    null,
    2
  ),
  'utf8'
);
console.log(`rows=${outRows.length} missing=${missingCaches.join(',') || 'none'}`);
console.log(`wrote ${outCsv}`);
console.log(`wrote ${outJson}`);
console.log(`updated saturation in ${candidateFile}`);
