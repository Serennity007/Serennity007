# CONTEXT

本仓库维护 GitHub Profile README；作品集与简历仓库为 `Serennity007/Serennity007-portfolio`，网址为 https://serennity007.github.io/Serennity007-portfolio/ 。

- 受众：实习/校招面试官、开源用户与科研合作者。首屏（英文 `.github/terminal.svg`、中文 `.github/terminal-zh.svg` + 简介 + Now 区块）突出研究背景、论文、最新旗舰项目与作品集入口。
- 身份口径（2026-12-28 用户最终指示）：**不写个人身份、学历或在读状态，直接写研究方向、在做的事和作品**。首屏、README 简介、GitHub bio 与 Profile 仓库描述都不出现 AI PhD、985、在读、AI researcher、AI 研究者、开源开发者、Education / 教育背景等身份标签，也不写任何具体学校名称；删除 Education 行后不再恢复。英文首屏直接写 `Agent collaboration · Agent safety · Multimodal LLM safety` 和 `Open tools · reproducible demos · evidence first.`；中文对应“智能体协作 · 智能体安全 · 多模态大模型安全”“开源工具 · 可复现示例 · 先看证据。”。
- 论文：README 统一写“KSEM（CCF-C）会议论文 1 篇”。公开副本按用户指示注明录用状态（“Paper accepted at KSEM (CCF-C)” / “会议论文已中稿”），可继续沿用；不写题目、年份、作者排序。不将研究经历与这篇论文自行绑定。
- 项目：优先展示有实际源码与功能的公开项目；区分原创、收录与快照，演示合成数据须标明。`serenity-stock-rss` 基于 Qiaomu AI RSS 改造，不能写成从零独立实现全部阅读器。
- 规模：不把仓库数量写成完整项目数量，不以占位仓库、fork 或镜像充当原创成果。历史 324/340、“35 Projects / 200+ Skills / 285+ Prompts”、“60+ open-source projects” 等固定数字停止作为个人业绩使用。数据卡只把公开仓库数标为 `PUBLIC REPOS`，脚注明确包含工具、合集与快照，不是独立产品数量。
- 语言：`README.md` 英文、`README.zh.md` 中文，结构、项目顺序、数字、链接与事实一致。两份 README 各有本地化首屏（`terminal.svg` / `terminal-zh.svg`）和一套本地化项目卡片（英文 `assets/card-<slug>.svg`，中文 `assets/card-<slug>-zh.svg`；`paper-zh` 的中文版为避免 `zh-zh` 命名为 `assets/card-paper-zh-cn.svg`）。卡片标题保留仓库名，正文、kicker 与 chips 各自本地化；增删项目时中英文两份卡片必须同步更新、顺序一致、事实一致。
- 技术描述以仓库源码、README 和文档为依据；不编写用户规模、性能提升或收益率。

## 视觉

- 极客风：深色终端卡片 + 青色 `#22d3ee` / 紫色 `#a78bfa` / 琥珀色 `#fbbf24` 强调，与作品集深色终端、青色强调保持一致。
- 首屏：`.github/terminal.svg`（英文）与 `.github/terminal-zh.svg`（中文），均 1200×360、终端窗口风格，左侧姓名/研究方向/在做的事/在维护项目，右侧 `SELECTED SIGNALS` 四项：KSEM、华为 ICT、国家奖学金、NUS 交流；英文强调行为 `Agent collaboration · Agent safety · Multimodal LLM safety` 与 `Open tools · reproducible demos · evidence first.`，中文为“梁正涛 / 智能体协作 · 智能体安全 · 多模态大模型安全 / 开源工具 · 可复现示例 · 先看证据。/ 1 篇论文已中稿 / 国家一等奖 / 国家奖学金 / 雅思 6.5”。全部文字静态可见，仅光标与状态点做轻量动画。首屏与正文都不出现身份头衔或院校名称。
- 项目卡片：`assets/card-*.svg`（600×240，英文 8 张 + 中文 8 张，共 16 张），由 `node scripts/build_project_cards.mjs` 一次生成；脚本内 `cards` 是英文主数据（仓库、配色、motif），`zhCopy` 是同一组项目的中文对应文案。改文案、加项目或改事实时两套都要改并重新运行；中文文案单行不超过约 30.5 个视觉单位（脚本会校验）。卡片统一深色，在 GitHub 明暗主题下都可读，每张图整体链接到对应仓库。
- 数据卡：`assets/stats-dark.svg` / `assets/stats-light.svg`，由 `node scripts/refresh_profile_stats.mjs` 从公开 GitHub API 生成；GitHub Actions `profile-refresh.yml` 每日自动刷新并在数字变化时提交。统计口径：仅本人原创、非 fork 的公开仓库；`FOLLOWERS` 取用户数据，`STARS` / `FORKS` 为原创仓库求和，`PUBLIC REPOS` 为原创非 fork 仓库数，`TOP LANGUAGES` 按拥有该语言的原创仓库数量排序取前五。每个 README 的数据卡下方都有一对 `<!-- stats-line:start -->` / `<!-- stats-line:end -->` 标记，脚本会同步写入可读的纯文字版数据（英文 `Live signal:`、中文 `实时数据：`），供手机端与读屏使用；不要手改标记内的数字，保持每份 README 恰好一对有序标记。
- Now 区块配图：`assets/murmurbay-now.jpg`（1240×620 宽幅），取自 https://serennity007.github.io/murmurbay/ 的 seed 42 推演面板。Now 区块采用单列（全宽配图在上、标题与正文在下），不要改回左右两栏 `<table>`：GitHub 手机端会把右栏挤成约 100px 宽的长条。八张项目卡片保留双列网格作桌面端主视觉，并在卡片下方提供 `Prefer text? / 更喜欢纯文字？` 纯文字链接行，保证手机端与读屏可直达每个仓库。
- 已删除旧的 `.banner.svg` 与 `.github/footer.svg`（含过期数字或未被引用）；不要再加回固定业绩数字的旧图。
- 贡献贪吃蛇继续由 `snake.yml` 生成到 `output` 分支，在 README 末尾的折叠块中展示。

## 自动同步块（不要手改内容）

- `README.md` / `README.zh.md` 中 `<!-- featured-projects:start -->` 与 `<!-- featured-projects:end -->` 之间的内容由 `Serennity007/repo-catalog` 的 `scripts/featured_projects.py` 根据 `data/projects.json` 生成。
- 两份 README 必须各保留恰好一对有序标记；当前放在末尾折叠块 `Maintenance shortlist` / `维护短名单` 内，目录仍由该脚本维护。外部同步前先拉取本仓库最新 main，避免覆盖手工排版。
- 同步后检查：折叠块内仍是脚本生成的 Markdown 表格，`details` 外壳和 `summary` 不被替换。
- 本仓库同时有其他定期更新（例如 AI 合集清单的新增条目）会直接提交到 main。每次动手前先 `git pull --rebase origin main`，只改自己负责的区块，推送前复查 diff；不要用旧副本强推覆盖新合集。
- 自检：`node scripts/check_profile.mjs` 检查本地图片、16 张中英文卡片、两套首屏 SVG、`featured-projects` 与 `stats-line` 标记、短名单行数/顺序、数据卡与纯文字数据一致、手机端 Now 区块不退回双栏、已移除的院校信息与旧“60+”数字不再出现。`.github/workflows/profile-check.yml` 在 push / PR 时运行该脚本，并重新生成一次全部卡片后 `git diff --exit-code` 验证生成脚本与已提交资产一致。提交前先本地跑一遍；`profile-refresh.yml` 的自动提交只改统计资产与两个 README 的 `stats-line` 区块。

## 已核对事实（2026-12-26）

- **MurmurBay v0.2.0**（`Serennity007/murmurbay`）：12 位居民、4 套精选场景（memory-shot / autopods / four-day / ai-maintainer）+ 通用场景、24 个邻近种子的 Parallel Bays 扫描、6 块反事实石头、35 项测试、零运行时依赖、可选 LLM 仅配音不改判词；线上 https://serennity007.github.io/murmurbay/ 。卡片上的 35 tests、v0.2.0、live demo 以该仓库当时的 README / `package.json` 为准。
- **awesome-stock-quant-skills**：2026-12-26 读取主分支 README，写明 **38 original Skills · 23 investment-method reference frameworks · 40 Python scripts · 202 passing local tests**；同时有 16 个第三方来源目录（225 个 vendored `SKILL.md`），原创实现、第三方快照与外链分开维护，不能混算。此前 30 Skills/35 tests、34 Skills/36 scripts/112 tests 都是旧快照，不再用于 README 或卡片；星数 Fork 数用动态数据卡，不写死在正文。
- **xss-audit-desktop**：桌面应用 + CLI；公开 GitHub 仓库导入、JS/TS/Python AST 有限流向证据、本地 triage、HTML/SARIF 报告、可选用自己的 API Key 做 AI 复核。
- **agent-trace**：本地编码 Agent 会话用量分析（Claude / Cursor / Kimi Code）；`npx @liangzhengtao/agent-trace`。
- **paper-zh-translation**：行级坐标抽段、逐页 JSON、原框位写回、双栏/图表/公式位置保持，附排版坑清单与端到端自检。
- **awesome-agent-memory**：33 个条目、实时链接检查、9 项测试；描述为记忆层、时序图谱、评测基准与论文双语合集。
- **taotao-futures-research**：按板块研究期货，公开日线、共同区间/信息时点/样本覆盖、快照校验与可重跑例子。
- **serenity-stock-rss**：五大主题（美股、AI、半导体、黄金、BTC）财经 RSS，45 个实测源，直接流入 Obsidian；基于 Qiaomu AI RSS 改造。
- **13 个新 AI 合集共 401 条**（2026-12-28 更新）：Agent Skill Packs 28（官方 SKILL.md 目录与工程/设计/科研/安全技能）、Agent Harnesses 32（编码 Agent harness、集群、远程控制与护栏，含 DeepSeek Harness 生态）、Context Engineering 26（token 压缩、持久上下文、代码库图谱、检索与规格驱动工作流；2026-12-28 合并社区 PR #1 新增 ClickHouse Loom，来自 ClickHouse 工程师并已披露任职关系，本地 9 项测试、`build.py --check` 与 26 条链接检查全部通过后合并）、Generative UI 25（Agent 前端、生成式 UI 协议、设计工程组件与 AI 设计工作台）、AI Creative Production 30（Agent 视频流水线、代码驱动影视工艺、生成式视频/音频模型与创作运行时）；以及 Agent Memory 33、Agent Evals 41、Local AI 39、LLM Reasoning 32、AI Scientists 30、Synthetic Data 31、Agent Protocols 25、Time Series Foundation Models 29。28+32+26+25+30+33+41+39+32+30+31+25+29 = 401。更多合集：Agent Interview（242 题 / 162 仓库 / 64 论文）、Agent Security（65 仓库 / 33 论文 / 60+ 红队测试）、CS Fundamentals（68 仓库 / 100 题 / 12 周路线）、Cybersecurity（72 仓库 / 30+ 实验 / 12 周路线）。这些清单的增删由合集更新任务负责，本项目只维护展示排版；若新增条目，先核对对应仓库 README/description 再改数字，并同步本行与两份 README 的总数/单条计数。
- **荣誉展示**：华为 ICT 大赛仅展示国家一等奖，不再展示全球赛事三等奖及相关参赛表述（用户 2026-10-24 指示）。国家奖学金、贵州大学人工智能本科排名 1/69、GPA 4.14/5、NUS 交流、雅思 6.5 均沿用既有公开简历口径。
