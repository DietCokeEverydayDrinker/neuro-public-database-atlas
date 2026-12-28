// Build the self-contained visual briefing HTML from the 2026-12-28 ecology metrics.
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const workbench = path.resolve(dir, '..', '..');
const metrics = JSON.parse(fs.readFileSync(path.join(dir, 'ecology_metrics_20261228.json'), 'utf8'));
const echarts = fs.readFileSync(path.join(dir, 'vendor', 'echarts.min.js'), 'utf8');
const template = fs.readFileSync(path.join(dir, 'report_template.html'), 'utf8');

const SHORT = {
  N001: 'PPMI', N002: 'NACC', N003: 'ADNI', N004: 'AMP-PD', N005: 'GP2', N006: 'Enroll-HD',
  N007: 'UK Biobank', N008: 'All of Us', N009: 'OpenNeuro', N010: 'MIMIC-IV', N011: 'eICU',
  N012: 'NHANES', N013: 'CHARLS', N014: 'Fox Insight', N015: 'NIAGADS/ADSP', N016: 'AMP-AD',
  N017: 'mPower', N018: 'OASIS-3', N019: 'AIBL', N020: 'Cam-CAN', N021: 'NARCOMS', N022: 'MSBase',
  N023: 'UK MS Register', N024: 'PRO-ACT', N025: 'Project MinE', N026: 'Answer ALS', N027: 'Target ALS',
  N028: 'FITBIR', N029: 'CENTER-TBI', N030: 'NSRR', N031: 'DANDI', N032: 'TUH EEG', N033: 'ABCD',
  N034: 'HCP', N035: 'ABIDE', N036: 'SFARI', N037: 'NIMH Data Archive', N038: 'dbGaP', N039: 'EGA',
  N040: 'PGC', N041: 'DPUK', N042: 'HRS', N043: 'SHARE', N044: 'ELSA', N045: 'LASI-DAD',
  N046: 'MHAS', N047: 'Gateway', N048: 'CHNS', N049: 'WHO SAGE', N050: 'BRFSS', N051: 'MEPS',
  N052: 'NHIS (US)', N053: 'NSCH', N054: 'Add Health', N055: 'GBD', N056: 'CDC WONDER',
  N057: 'CMS / Medicare', N058: 'HCUP / NIS', N059: 'CPRD', N060: 'SAIL', N061: 'ICES Ontario',
  N062: 'Manitoba MCHP', N063: 'PopDataBC', N064: 'Findata', N065: 'Danish Health Data Authority',
  N066: 'Swedish registers', N067: 'Japan NDB', N068: 'PCORnet', N069: 'N3C', N070: 'TriNetX',
  N071: 'MarketScan', N072: 'OHDSI', N073: 'BioLINCC', N074: 'Framingham', N075: 'ARIC', N076: 'CHS',
  N077: 'MESA', N078: 'CKB', N079: 'FinnGen', N080: 'MVP', N081: 'BioBank Japan', N082: 'Estonian Biobank',
  N083: 'NAKO', N084: 'EPIC', N085: 'AmsterdamUMCdb', N086: 'HiRID', N087: 'VISTA', N088: 'SITS',
  N089: 'GWTG-Stroke', N090: 'SEER-Medicare', N091: 'NCDB', N092: 'TCGA / GDC', N093: 'SSNAP',
  N094: 'Korea NHIS', N095: 'Taiwan NHIRD', N096: 'CLHLS', N097: 'CFPS', N098: 'VA CDW',
  N099: 'QResearch', N100: 'WHI',
};

function idRange(a, b) {
  const out = [];
  for (let i = a; i <= b; i++) out.push('N' + String(i).padStart(3, '0'));
  return out;
}

const GROUP_SETS = {
  neuro: new Set([
    ...idRange(1, 6), ...idRange(14, 30), ...idRange(32, 36), 'N040', 'N041',
    'N087', 'N088', 'N089', 'N093',
  ]),
  aging: new Set([
    'N012', 'N013', ...idRange(42, 46), ...idRange(48, 56), 'N096', 'N097',
  ]),
  ehr: new Set([
    'N010', 'N011', ...idRange(57, 71), 'N085', 'N086', 'N094', 'N095', 'N098', 'N099',
  ]),
  cardio: new Set([
    'N007', 'N008', ...idRange(74, 84), 'N090', 'N091', 'N092', 'N100',
  ]),
  platform: new Set(['N009', 'N031', 'N037', 'N038', 'N039', 'N047', 'N072', 'N073']),
};

const GROUP_LABEL = {
  neuro: '神经专病与影像',
  aging: '老龄与人群调查',
  ehr: '电子病历、理赔与重症',
  cardio: '心脑代谢、组学与肿瘤',
  platform: '通用平台与方法',
};

function groupOf(id) {
  for (const [k, set] of Object.entries(GROUP_SETS)) if (set.has(id)) return k;
  throw new Error('Unassigned group for ' + id);
}

const rows = metrics.rows.map((r) => {
  const clean = Number(r.epmc_clean_n) || 0;
  const t1 = Number(r.tier_T1_n) || 0;
  const t2 = Number(r.tier_T2_n) || 0;
  const t3 = Number(r.tier_T3_n) || 0;
  const t4 = Number(r.tier_T4_n) || 0;
  const years = Array.isArray(r.year_counts) ? r.year_counts : null;
  const topJournal = String(r.top_journals || '').split(';')[0] || '—';
  const firstRecent = Array.isArray(r.recent_high_cited_examples)
    ? r.recent_high_cited_examples[0]
    : null;
  return {
    id: r.id,
    short: SHORT[r.id] || r.name_en.split(' (')[0],
    name_cn: r.name_cn,
    name_en: r.name_en,
    cluster: r.cluster,
    unit_type: r.unit_type,
    group: groupOf(r.id),
    groupLabel: GROUP_LABEL[groupOf(r.id)],
    clean_n: clean,
    pubmed_total: Number(r.pubmed_total) || 0,
    epmc_total: Number(r.epmc_total) || 0,
    early: Number(r.clean_2016_2019) || 0,
    mid: Number(r.clean_2020_2022) || 0,
    recent: Number(r.clean_2023_2025) || 0,
    t1, t2, t3, t4,
    t12_n: t1 + t2,
    t12_share: Number(r.high_tier_T1T2_share_pct) || 0,
    t3_share: Number(r.strong_T3_share_pct) || 0,
    momentum: r.momentum_recent_vs_mid === '' || r.momentum_recent_vs_mid == null ? null : Number(r.momentum_recent_vs_mid),
    momentum_early: r.momentum_recent_vs_early === '' || r.momentum_recent_vs_early == null ? null : Number(r.momentum_recent_vs_early),
    trend: r.trend_label,
    old_cites: r.mean_cites_2016_2019 === '' || r.mean_cites_2016_2019 == null ? null : Number(r.mean_cites_2016_2019),
    mean_cites: r.mean_cites === '' || r.mean_cites == null ? null : Number(r.mean_cites),
    median_cites: r.median_cites === '' || r.median_cites == null ? null : Number(r.median_cites),
    top_journal: topJournal,
    top_journals: r.top_journals,
    dominant_topics: r.dominant_topics,
    recent_topics: r.recent_topics,
    neuro_share: r.neuro_title_share_pct === '' || r.neuro_title_share_pct == null ? null : Number(r.neuro_title_share_pct),
    metric_status: r.metric_status,
    corrected: r.query_correction_applied === 'yes',
    caveats: r.caveats,
    proxy: r.metric_status === 'proxy_not_comparable',
    year_counts: years,
    recent_example: firstRecent ? String(firstRecent.title || '').replace(/<[^>]+>/g, '') : '',
  };
});

const idSet = new Set(rows.map((r) => r.id));
if (rows.length !== 100 || idSet.size !== 100) throw new Error('Expected 100 unique rows');
const assigned = new Set(Object.values(GROUP_SETS).flatMap((s) => [...s]));
if (assigned.size !== 100) throw new Error('Portfolio groups do not cover 100 rows: ' + assigned.size);

const dataJson = JSON.stringify(rows).replace(/</g, '\\u003c');
const embeddedEcharts = () => echarts;
const embeddedData = () => dataJson;
let html = template
  .replace('/*__ECHARTS__*/', () => echarts)
  .replace('/*__DB_DATA__*/', () => dataJson);

const outFile = path.join(workbench, '15_数据库发表生态可视化汇报_20261228.html');
fs.writeFileSync(outFile, html, 'utf8');
console.log(`Wrote ${outFile} (${Buffer.byteLength(html, 'utf8')} bytes, ${rows.length} rows)`);

// The WeChat share edition is one truly standalone file: the companion CSV/Markdown links are removed
// because the recipient will not have the surrounding workbench directory.
const sourceLinks = /\s*<div class="source-links">[\s\S]*?<\/div>\s*/;
if (!sourceLinks.test(template)) throw new Error('Expected source-links block was not found');
const shareTemplate = template.replace(sourceLinks, '\n            ');
const shareHtml = shareTemplate
  .replace('/*__ECHARTS__*/', embeddedEcharts)
  .replace('/*__DB_DATA__*/', embeddedData);
if (shareHtml.includes('/*__ECHARTS__*/') || shareHtml.includes('/*__DB_DATA__*/')) {
  throw new Error('Share edition still contains unresolved embed placeholders');
}
const shareFile = path.join(workbench, '16_公共数据库发表生态地图_微信单文件版.html');
fs.writeFileSync(shareFile, shareHtml, 'utf8');
console.log(`Wrote ${shareFile} (${Buffer.byteLength(shareHtml, 'utf8')} bytes, ${rows.length} rows)`);
