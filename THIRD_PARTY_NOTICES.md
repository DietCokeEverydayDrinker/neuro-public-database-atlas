# 第三方组件与数据来源

## Apache ECharts 5.5.1

- 文件：`analysis/publication_ecology_20261228/vendor/echarts.min.js`
- 许可证：Apache License 2.0
- 项目：<https://echarts.apache.org/>
- 许可全文：<https://www.apache.org/licenses/LICENSE-2.0>

该文件保留原始许可头，未修改图表库本身。网页构建时把库内联到自包含 HTML。

## Europe PMC

- 接口：Europe PMC RESTful Web Service `search`
- 数据：`resultType=lite` 的公开文献题录元数据
- 项目：<https://europepmc.org/>
- 记录：2016–2025、`SRC:MED` 的检索快照，抓取日期 2026-12-28；只保存题名、期刊、年份、被引次数、出版类型等精简字段。

Europe PMC 与 EMBL-EBI 未参与本项目，也不为其分析结论背书。使用或再分发底层元数据时请核对来源当前条款与引用要求。

## PubMed / NCBI E-utilities

- 服务：NCBI Entrez E-utilities ESearch
- 数据：公开检索计数与校正计数
- 资源：<https://www.ncbi.nlm.nih.gov/books/NBK25501/>
- NCBI 未参与本项目，也不为其分析结论背书。

## OpenAlex（早期试跑）

- 服务：OpenAlex Works API
- 文件：`run_openalex_ecology.js`、`run_openalex_ecology.ps1`、`cache_ps/N001.json`、`cache_ps/N002.json`
- 项目：<https://openalex.org/>

OpenAlex 试跑不进入最终主指标，仅保留以说明探索过程。

## 论文与数据库名称

缓存中的论文标题、作者、期刊、DOI、PMID 等属于公开学术记录。引用到的数据库、平台、期刊与商标归各自权利人所有。本项目只做文献计量层面的名称检索与归类，不代表任何数据库方的官方统计、合作或认可。
