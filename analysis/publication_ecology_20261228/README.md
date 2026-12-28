# 发表生态分析与原始缓存

本目录保留 2026-12-28 的检索式、原始公开元数据缓存、校正规则、指标生成与网页构建脚本。

## 数据流

```text
queries_phrases.json
   ├─ run_pubmed_counts.ps1 ───────→ cache_pubmed/*.json + pubmed_counts_2016_2025.json
   │                                      └─ run_pubmed_corrections.js（14 个对象）
   └─ run_europepmc_profiles.js ───→ cache_epmc/N*.json.gz
corrections_20261228.json ────────────┘
journal_tier_rules_20261228.json ─────┐
cache_epmc + pubmed_counts ───────────┴─ build_ecology_metrics.js
                                               ↓
                                  ecology_metrics_20261228.json
                                               ↓
report_template.html + vendor/echarts.min.js + build_visual_report.js
                                               ↓
                         完整工作版 HTML + 可独立发送的单文件 HTML
```

## 文件说明

- `queries_phrases.json`：100 个候选的主检索词与对象类型。
- `corrections_20261228.json`：14 个缩写或通用词的上下文限定式。
- `run_pubmed_counts.ps1`：PowerShell 访问 NCBI E-utilities，按三个时间窗计数并缓存。
- `run_pubmed_corrections.js`：对校正对象重算 PubMed 计数，保留原始字段。
- `run_europepmc_profiles.js`：Node.js 访问 Europe PMC REST，按游标分页，写入精简 gzip 缓存。支持 `--ids N001,N007 --force`。
- `alias_counts_2016_2025.json`：低命名可见度候选的别名核对原始结果，不进入主画像分母。
- `journal_tier_rules_20261228.json`：T1–T3 期刊规则；未映射期刊进入 T4。
- `build_ecology_metrics.js`：读取缓存，清理记录、排除非研究项、匹配期刊层级、计算趋势、被引与主题，生成指标 JSON 与发表生态 CSV。
- `report_template.html`：响应式中文报告模板，含内联 CSS 与图表逻辑。
- `vendor/echarts.min.js`：Apache ECharts 5.5.1，用于离线自包含绘图。
- `build_visual_report.js`：把指标、数据与 ECharts 内联到模板，生成完整工作版与去掉旁文件链接的分享版。
- `cache_ps/`、`run_openalex_ecology.*`：早期 OpenAlex 试跑留档，不进入最终主指标。
- `provenance/`：补全候选时的公开网络检索记录。

## 重新运行

在仓库根目录：

```bash
npm run build:metrics
npm run build:web
```

不使用 npm 时可直接执行：

```bash
node build_ecology_metrics.js
node build_visual_report.js
```

重新联网抓取前请先备份现有缓存。脚本内置重试与基础限速，但无法替代使用者对 API 当前条款、速率和引用规范的确认。PubMed PowerShell 脚本中的联系邮箱是占位符；如需按 NCBI 建议填写联系信息，请自行替换。

抓取日期是 2026-12-28。Europe PMC 缓存中的被引次数与论文集合是当日快照；后来重跑会得到不同数字，这是时间更新而非原分析错误。
