# 数据字典

数据快照：2026-12-28。所有计数均来自公开论文题录与公开网站资料，没有参与者级临床数据。

## 1. `database_candidates.csv`

100 行、18 列。UTF-8 with BOM，Excel 可直接打开。字段内容以英文分号分隔多项；它是一张广度筛查长表，不是各数据库的最新官方说明书。

| 字段 | 含义 | 阅读提示 |
|---|---|---|
| `id` | 候选编号 | `N001`–`N100`，与发表生态表一一对应。 |
| `name_cn` | 中文名称 | 常用中文译名或描述性名称。 |
| `name_en` | 英文名称或平台名 | 以官方全称或常用简称为主。 |
| `cluster` | 数据资产或疾病领域标签 | 如运动障碍、老龄调查、重症 EHR、心脑代谢等。 |
| `geography` | 主要地区或覆盖范围 | 多国平台会列出多中心或全球覆盖。 |
| `access_model` | 访问路径概述 | 如公开下载、在线申请、DUA、机构审批、受控环境或商业许可。 |
| `cost_cycle` | 费用与周期线索 | “待核”表示当时未取得可靠公开明细；费用与审批周期会变化。 |
| `scale_followup` | 规模、样本与随访概况 | 保留入组目标、历史快照、平台合计等口径词；不同平台总人数不可直接比较。 |
| `core_variables` | 核心变量或数据域 | 临床量表、影像、遗传、组学、用药、EHR、理赔等。 |
| `neuro_assets` | 可用于神经方向的数据资产 | 研究广度线索，不代表已完成变量级核验。 |
| `linkage_update` | 数据连接、版本与更新说明 | 需注意版本、冻结日期、子样本和跨数据集重叠。 |
| `tool_ai_note` | 生成式 AI 与云处理相关公开资料备注 | 少量为早期资料摘录，其余标为未专项核验；不是法律意见，使用前必须查官方最新条款。公开版已移除内部工作措辞。 |
| `access_condition_note` | 访问协议或地域限制备注 | 同上，具体适用请咨询所在机构或合规人员。 |
| `saturation` | 题录命名计数与命名可见度摘要 | 三段 PubMed 计数及命名可见度分层；统一口径与完整指标见发表生态表。 |
| `evidence_grade` | 候选身份与公开资料强度 | `A-前期资料核验`、`A-官网`、`B-官网入口`、`C-入口待核`；只描述资料核验深度。 |
| `official_url` | 官方入口或主要数据页面 | 网站可能迁移或改版，访问前请核实。 |
| `next_check` | 公开版保留的后续核实问题 | 费用、最新版本、变量与数据字典等；已去除个人或内部待办措辞。 |
| `last_verified` | 最后核验日期 | 本快照为 2026-12-28。 |

`tool_ai_note` 与 `access_condition_note` 是历史资料摘录，不能代替官方数据使用协议、伦理审查或法律意见。公开版只做措辞中性化，没有改动样本、费用、变量、链接或数据库事实。

## 2. `publication_ecology_100.csv`

100 行、42 列。UTF-8 CSV，一行对应一个候选。3 个机构或资助代理的 `metric_status` 为 `proxy_not_comparable`，应保留查看但不应纳入排名与总体合计。

### 标识与检索式

| 字段 | 含义 |
|---|---|
| `id`, `name_cn`, `name_en`, `cluster`, `unit_type` | 候选标识、名称、领域标签与对象类型。 |
| `query_used` | 最终用于主计数的短语或上下文检索式。 |
| `query_correction_applied` | 是否启用上下文校正，`yes` 或 `no`。 |

### PubMed 三段计数

| 字段 | 含义 |
|---|---|
| `pubmed_2016_2019`, `pubmed_2020_2022`, `pubmed_2023_2025`, `pubmed_total` | PubMed 标题/摘要命名计数及合计。用于交叉核对，含多种出版类型。 |

### Europe PMC 抓取与清理

| 字段 | 含义 |
|---|---|
| `epmc_total` | Europe PMC 检索命中总数。 |
| `epmc_clean_n` | 主分析清理后论文数，排除非研究项，保留综述。 |
| `epmc_reviews_n` | 主分析中保留的综述/荟萃分析记录数。 |
| `epmc_excluded_nonresearch` | 被排除的非研究记录数。 |
| `clean_2016_2019`, `clean_2020_2022`, `clean_2023_2025` | 清理后三段论文数。 |
| `recent_share_pct` | 2023–2025 年论文在清理后总量中的百分比。 |

### 时间趋势

| 字段 | 含义 |
|---|---|
| `momentum_recent_vs_early` | 近三年年均 ÷ 2016–2019 年年均，用于观察长期扩张。 |
| `momentum_recent_vs_mid` | 近三年年均 ÷ 2020–2022 年年均，是网页“近期倍数”和趋势标签的主口径。 |
| `trend_label` | 按近期倍数与最小论文量标记：加速上升、仍在上升、高位平台/持平、降温、明显降温、命名量过低待核。 |
| `visibility_segment` | 仅按清理后题录命名量划分的可见度标签，供初筛参考：`A_高可见大领域`（≥2,000 篇）、`B_成熟中大规模`（500–1,999 篇）、`C_专科活跃`（100–499 篇）、`D_小众或早期`（20–99 篇）、`E_命名产出极低或早期`（<20 篇）、`X_基础设施或代理_单列不排名`。 |
| `metric_status` | 画像可用性：直接命名可见、平台名低估、方法学命名低估、上下文校正、代理不可比等。 |

### 期刊分布与层级

| 字段 | 含义 |
|---|---|
| `top_journals` | 发文量靠前期刊的计数摘要。 |
| `top10_journal_share_pct` | 前 10 个期刊的论文合计占比。 |
| `tier_T1_n`, `tier_T2_n`, `tier_T3_n`, `tier_T4_n` | 清理后论文落入 T1–T4 的篇数。T4 为其他/广泛 OA/未映射。 |
| `high_tier_T1T2_share_pct` | `(T1 + T2) / 清理后论文数`，网页称“较高层级 T1+T2 占比”。 |
| `strong_T3_share_pct` | `T3 / 清理后论文数`，网页称“专科强刊 T3 占比”。 |

层级由 `analysis/publication_ecology_20261228/journal_tier_rules_20261228.json` 的编辑规则决定，不是 JCR、中科院分区或官方 JIF。T4 为默认桶，包含普通专科刊、广泛 OA 与未映射期刊。

### 被引、主题与备注

| 字段 | 含义 |
|---|---|
| `mean_cites`, `median_cites` | 清理后论文的篇均被引与中位被引，来自 Europe PMC `citedByCount` 快照。 |
| `mean_cites_2016_2019` | 2016–2019 年成熟队列篇均被引；老队列样本不足时留空，是网页首要引用参考。 |
| `pct_cited_100plus` | 被引至少 100 次的论文占比，可能受时间窗和样本量影响。 |
| `neuro_title_share_pct` | 标题命中神经主题词表的论文占比；仅作广度线索。 |
| `dominant_topics`, `recent_topics` | 全期与近三年主要题名主题，可多标签。 |
| `alias_crosscheck` | 对低可见度候选做别名/扩展词核对的结果。 |
| `recent_high_cited_examples` | 近年代表性高被引题录，用于理解主题方向。 |
| `caveats` | 误命中、命名低估、样本量、机构代理等特殊口径提醒。 |

### 缺失与边界

- 空白或 `null` 通常表示老队列样本不足、比例无稳定意义或该对象属于代理不可比，不代表 0 篇。
- 计数是“论文题名/摘要可见度”，不是数据库官方全部产出；同一篇论文可被多个数据库检索命中。
- 被引次数是 2026-12-28 的截面快照；近年论文被引仍在累积。
- 百分比保留一位小数，因此在网页堆叠图中各行四舍五入后未必精确加总为 100.0%。

## 3. 原始缓存

`analysis/publication_ecology_20261228/cache_epmc/<id>.json.gz` 解压后为 JSON：

```text
id, term, correction_label, unit_type, query, hit_count,
fetched_at_utc, pages, complete, elapsed_sec, records[]
```

每条 `records[]` 只保留 `pmid, doi, title, journal, issn, year, cited, pubType, firstPublicationDate, isOpenAccess`。这些是公开文献题录元数据，不含全文或任何临床个体数据。

PubMed 原始计数在 `cache_pubmed/`；OpenAlex 早期试跑缓存只在 `cache_ps/N001.json` 与 `N002.json` 中保留，不参与最终聚合。
