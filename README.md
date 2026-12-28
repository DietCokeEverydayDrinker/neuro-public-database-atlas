# 神经病学方向公共数据库发表生态地图

**100 个公共数据库、队列、登记库、电子病历与开放平台的文章规模、期刊层级和近三年走势。**

这是一个面向神经病学方向及邻近领域研究者的开放数据与可视化项目。我们希望把“哪些公共数据库值得进一步了解、它们的论文通常发到哪里、近年是在升温还是降温”讲清楚，为后续的数据可及性核查和合作讨论提供一张共同的地图。

[![数据快照](https://img.shields.io/badge/快照-2026--12--28-0e7c78)](https://github.com/DietCokeEverydayDrinker/neuro-public-database-atlas)
[![许可证](https://img.shields.io/badge/代码-MIT-356da6)](LICENSE)
[![数据许可](https://img.shields.io/badge/数据与文档-CC%20BY%204.0-d28b1f)](DATA_LICENSE.md)

**在线浏览：** <https://dietcokeeverydaydrinker.github.io/neuro-public-database-atlas/>

也可以下载仓库中的 [`index.html`](index.html) 离线打开。它是单个自包含文件，图表、100 个数据库的明细和筛选逻辑都在文件内，不依赖网络或同目录其他文件。

![网页首屏](assets/overview.png)

![规模、期刊层级与引用表现](assets/scatter.png)

## 这张地图包含什么

- **100 个候选数据库或科研数据基础设施**：覆盖运动障碍、痴呆与认知老化、多发性硬化、ALS、卒中与脑外伤、睡眠与脑发育、老龄调查、医保理赔、电子健康记录、重症、心脑代谢、生物样本库、肿瘤邻接及全球疾病负担等。
- **97 个有可比发表画像的候选**：另 3 个是机构或资助代理，检索计数无法代表数据库产出，保留在明细中但不参与排名与汇总。
- **142,993 篇清理后的可比论文题录**：来自 Europe PMC，时间窗为 2016–2025 年，排除更正、评论、社论、通讯、新闻、撤稿、会议摘要等非研究项；跨数据库的同一篇论文没有去重。
- **两类公开数据表、原始聚合缓存与可复现脚本**：候选库特征长表记录数据库特征，发表生态表记录发表指标；配套提供题录缓存、期刊分层规则、计数与可视化脚本。

网页适合直接阅读；机器可读数据适合二次分析、纠错和扩展。这个项目只处理公开论文题录与公开网站资料，没有读取或发布任何参与者级临床数据、影像或组学原始数据。

## 四个核心发现

1. **发文多，不等于较高层级期刊占比高。** 全部可比论文中，T1 顶刊或顶级领域刊占 1.7%，T2 子刊或领域旗舰占 5.4%，T3 专科强刊占 9.8%，其余 83.1% 位于其他期刊或广泛 OA。GWTG-Stroke 的 T1+T2 占 45.8%，MSBase 为 37.7%，MVP 为 37.1%，NACC 为 30.2%；TCGA/GDC 有 35,446 篇清理后论文，但 T1+T2 仅占 1.4%，NHANES 为 1.5%，MIMIC-IV 为 2.5%。
2. **部分平台近三年快速放量。** FinnGen、MIMIC-IV、TriNetX 近三年年均论文量约为 2020–2022 年的 10 倍；All of Us 为 7.18 倍，CHARLS 为 3.85 倍，NHANES 为 3.77 倍，GBD 为 2.74 倍，UK Biobank 为 2.50 倍。快速增长既意味着热度，也意味着投稿供给和竞争同步增加。
3. **另一些平台已从高位回落或进入平台期。** Taiwan NHIRD、CENTER-TBI、NARCOMS、Enroll-HD 等的近三年年均产出明显低于 2020–2022 年；TCGA/GDC、CMS/Medicare、ARIC 等总量趋稳，但成熟平台仍可能持续产出较高层级研究。
4. **基于发表生态的初筛分为三层。** 16 个旗舰候选适合优先考察访问条件与数据适配；16 个成长型候选作为差异化后备；10 个体量大、竞争拥挤的成熟平台需要更清晰的数据、设计、方法或链接优势。这个分层只反映发表生态，不替代访问资格、费用、变量字典和研究问题评估。

## 打开网页

### 在线访问

打开 GitHub Pages：<https://dietcokeeverydaydrinker.github.io/neuro-public-database-atlas/>

### 离线访问

1. 下载或克隆本仓库。
2. 用 Chrome、Edge、Firefox 或 Safari 打开 [`index.html`](index.html)。
3. 页面可离线使用。散点图支持按数据库组筛选，圆点悬停可看指标；100 库明细支持搜索、按组、按走势筛选和多种排序；点击领域地图中的数据库名称可直接跳到对应行。

## 数据文件

| 文件 | 内容 |
|---|---|
| [`data/database_candidates.csv`](data/database_candidates.csv) | 100 个候选的公开版特征长表，18 列。含地区、访问模式、费用与周期、规模与随访、核心变量、神经数据资产、数据连接与更新、官方入口、证据等级和最后核验日期等。内部工作备注已改写为中性公开表述，数据库事实未改。 |
| [`data/publication_ecology_100.csv`](data/publication_ecology_100.csv) | 100 个候选的发表生态主表，42 列。含三段论文计数、清理与排除量、期刊分布、T1–T4 数量与占比、被引、神经主题占比、趋势标签和校正说明。 |
| [`analysis/publication_ecology_20261228/ecology_metrics_20261228.json`](analysis/publication_ecology_20261228/ecology_metrics_20261228.json) | 由脚本生成的完整指标与年度分布，供程序读取。 |
| [`data/README.md`](data/README.md) | 候选长表与发表生态表的字段字典、趋势阈值和缺失值说明。 |

原始聚合缓存保存在 [`analysis/publication_ecology_20261228/`](analysis/publication_ecology_20261228/)：

- `cache_epmc/N001.json.gz` 至 `N100.json.gz`：Europe PMC `resultType=lite` 的公开题录精简缓存，每条保留 PMID、DOI、标题、期刊、ISSN、年份、被引次数、出版类型、首次出版日期和开放获取标记。
- `cache_pubmed/`、`pubmed_counts_2016_2025.json`、`alias_counts_2016_2025.json`：PubMed E-utilities 计数与别名交叉核对。
- `queries_phrases.json`、`corrections_20261228.json`：100 个初始检索词与 14 个上下文校正检索式。
- `journal_tier_rules_20261228.json`：公开可复现的期刊编辑分层规则。
- `cache_ps/`、`run_openalex_ecology.*`：早期 OpenAlex 试跑留存，用于保留探索过程；最终主指标以 Europe PMC + PubMed 为准。
- `provenance/`：新增候选前的公开网络检索记录。

## 方法速览

### 时间窗与来源

- 研究时间窗为 **2016-01-01 至 2025-12-31**，按 2016–2019、2020–2022、2023–2025 三段汇总。
- **PubMed ESearch**：在标题或摘要中检索数据库名称、全称或常用缩写，用于题录命名计数和跨库核对。
- **Europe PMC REST search**：限定 `SRC:MED` 与出版年份，抓取公开题录元数据并做主画像。最终可视化没有读取论文全文。
- **OpenAlex**：仅保留早期试跑缓存与脚本，不进入最终指标。

### 计数与清理

“题录命名计数”只统计标题或摘要中出现数据库名称或缩写的论文。它适合比较文献体的相对规模和趋势，不能当作数据库官方发表总数。平台名只写在方法、致谢或补充材料时会被漏计；通用缩写也可能产生同名误命中。后者已对 14 个候选加入疾病、平台或机构语境重新检索，原始精确短语计数保留在 `original_pubmed_*` 字段中。

Europe PMC 主分析排除更正、评论、社论、通讯、新闻、撤稿、会议摘要等非研究项，综述保留并单列。最终 97 个可比对象共 142,993 篇；3 个机构或资助代理不进入合计、百分比和图形。

### 期刊分层

项目使用公开的**编辑规则**，将期刊分为：

- **T1**：综合顶刊与顶级领域刊，如 Nature、Science、Cell、NEJM、Lancet、JAMA、Nature Medicine、Lancet Neurology、JAMA Neurology、Brain、Circulation、Journal of Clinical Oncology 等。
- **T2**：高影响子刊、综合大刊与大领域旗舰，如 Nature Communications、Science Advances、Neurology、Stroke、Annals of Neurology、Alzheimer's & Dementia、JAMA Network Open、Critical Care、Sleep、NeuroImage 等。
- **T3**：专科强刊与中坚期刊，如 Parkinsonism & Related Disorders、European Journal of Neurology、Journal of Neurology、Epilepsia、Multiple Sclerosis Journal 等。
- **T4**：其他期刊、普通或广泛 OA、一般专科刊与未映射期刊。

这套规则**不是** Clarivate JCR 分区、中科院分区或官方影响因子。它的优点是透明、可复算，适合建立广度认知。被引指标来自 Europe PMC `citedByCount` 快照；考虑到新论文引用时间不足，优先展示 2016–2019 年成熟队列的篇均被引。

### 近期倍数

对清理后论文计算：

```text
近期倍数 = (2023–2025 年论文数 / 3) ÷ (2020–2022 年论文数 / 3)
```

- `≥ 1.30`：加速上升
- `1.10–1.29`：仍在上升
- `0.90–1.09`：高位平台或持平
- `0.70–0.89`：降温
- `< 0.70`：明显降温
- 清理后不足 20 篇：论文太少，待核实

倍数容易受低基数影响。新平台从很少的论文起步会出现很大的倍数；成熟平台的持平也可能对应稳定产出。因此网页把它称为“速度”参考，并与论文总量、期刊层级和篇均被引一起阅读。

## 仓库结构

```text
neuro-public-database-atlas/
├── index.html                       # 可直接打开或托管的单文件交互报告
├── assets/                          # 网页预览图
├── data/
│   ├── database_candidates.csv      # 100 个候选的公开版特征长表
│   ├── publication_ecology_100.csv  # 100 个候选的发表生态主表
│   └── README.md                    # 字段字典
├── docs/
│   ├── METHODS_AND_LIMITATIONS.md   # 更详细的方法、校正与限制
│   ├── PRIOR_WORK_AND_POSITIONING.md # 已有整理、先例边界与项目定位
│   └── CONTRIBUTING.md              # 如何纠错、补充候选或复现构建
├── analysis/publication_ecology_20261228/
│   ├── run_europepmc_profiles.js
│   ├── run_pubmed_counts.ps1
│   ├── run_pubmed_corrections.js
│   ├── build_ecology_metrics.js
│   ├── build_visual_report.js
│   ├── report_template.html
│   ├── vendor/echarts.min.js
│   ├── cache_epmc/                  # 100 个 gzip 公开题录精简缓存
│   ├── cache_pubmed/
│   └── ...                          # 规则、校正、指标与探索日志
├── analysis/landscape_prior_work_20261228/
│   └── prior_work_records_20261228.json # 人工核验的数据库整理与文献计量先例
├── package.json
├── LICENSE                          # 软件与代码：MIT
├── DATA_LICENSE.md                  # 数据、文档与图形：CC BY 4.0
└── THIRD_PARTY_NOTICES.md
```

## 复现与扩展

需要 Node.js 18 或更高版本；PubMed 计数脚本另需 PowerShell。可视化构建不依赖 npm 第三方包，ECharts 已随仓库保存。

```bash
# 由仓库内缓存重新生成指标 JSON 与网页
npm run build:metrics
npm run build:web
```

如果本机只有 `node` 命令而没有 npm，可直接运行：

```bash
node analysis/publication_ecology_20261228/build_ecology_metrics.js
node analysis/publication_ecology_20261228/build_visual_report.js
```

`build:web` 会在仓库根目录生成完整工作版与单文件分享版。网页模板和样式可读性调整在 `report_template.html`，数据库分组名称与分享版生成逻辑在 `build_visual_report.js`。

原始计数脚本会访问 PubMed、Europe PMC 或 OpenAlex。再次运行前请阅读各平台当前的服务条款、速率限制与引用要求，并保留自己的缓存快照。数据库访问方式、费用、周期和 AI/云条款随时间变化；本仓库记录的是 **2026-12-28** 的公开资料快照，不构成法律、伦理、隐私或数据访问授权意见。

更详细的口径、误命中校正、限制与贡献方式见 [`docs/METHODS_AND_LIMITATIONS.md`](docs/METHODS_AND_LIMITATIONS.md) 和 [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md)。

## 与已有整理工作的关系

神经病学相关数据库的系统整理已有丰富先例。例如，2025 年的 **Dementia Data Landscape 1. Cohorts** 识别了 883 个痴呆相关队列，并报告在线工具、元数据框架、数据可及性和年度发文趋势；痴呆、多发性硬化、卒中、儿童癫痫与功能神经外科、帕金森病、ALS 等方向也各有登记库或队列综述，脑影像和多组学资源另有模态目录。单个或多个数据库的文献计量研究同样成熟，覆盖 GPRD、SEER、台湾全民健保、MIMIC、All of Us 等。

本项目的增量在跨方向、跨资源类型的统一比较与开放实现：把神经病学多个亚方向及邻近资源放在同一观察窗，并列展示逐个资源的发文规模、期刊层级、近期动量、成熟引用与可复算题录缓存。它属于发表生态的广度初筛工具，不能替代病种登记库综述、官方数据字典或机构内部尽调，也不应被表述为“全球首个”或“此前无人做过”。完整证据、先例边界与建议措辞见 [`docs/PRIOR_WORK_AND_POSITIONING.md`](docs/PRIOR_WORK_AND_POSITIONING.md)，人工核验题录见 [`analysis/landscape_prior_work_20261228/prior_work_records_20261228.json`](analysis/landscape_prior_work_20261228/prior_work_records_20261228.json)。

## 引用

如果这张地图对你的研究、教学或数据库筛选有帮助，请引用本仓库与数据快照。仓库提供 [`CITATION.cff`](CITATION.cff)，GitHub 页面可直接生成 APA、BibTeX 等格式。

也请引用底层数据来源：PubMed / NCBI E-utilities、Europe PMC，以及被收录论文、期刊与数据库的原始工作。期刊层级为本地编辑规则，不应在论文中表述为官方 JCR 或影响因子分区。

## 许可证

- **代码与软件**：MIT，见 [`LICENSE`](LICENSE)。
- **数据表、文档、图形与报告内容**：Creative Commons Attribution 4.0 International，见 [`DATA_LICENSE.md`](DATA_LICENSE.md)。
- **ECharts 5.5.1**：Apache License 2.0，见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。
- PubMed、Europe PMC、OpenAlex 返回的公开元数据仍受各自来源条款约束；本仓库不主张对底层题录数据享有排他权利。

欢迎神经病学方向、流行病学、医学信息学、数据科学与开放科学同行纠错、补充数据库或改进可视化。
