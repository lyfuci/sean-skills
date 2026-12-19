---
name: ai-scientist
description: "端到端自动化科研与实验发现命令（融合 Sakana AI Scientist v1/v2/v3 核心机制，适配所有 AI 客户端）。用户调用 /ai-scientist、/sean-craft:ai-scientist、/skill:ai-scientist，或说「像 AI Scientist 一样做研究 / 自动科研闭环 / 假设到消融到写论文或技术报告 / 科研树搜索 / 独立证据审计与同行评审 / automated scientific discovery / run ai-scientist」时使用。覆盖任务契约与封印评测、文献新颖性检索与双轨立项、多阶段树搜索与双层记忆、受控多随机种子消融、封印终评与诚实负结果、只读事后机理分析、@evidence 溯源写作与视觉审图、独立证据审计与 NeurIPS/ICLR 风格同行评审。End-to-end automated scientific discovery workflow synthesizing AI-Scientist v1, v2, and v3 for all coding-agent clients: frozen task contract, literature-grounded ideation, progressive tree-search investigation with dual memory, multi-seed ablations, sealed final evaluation with honest negative results, read-only post-hoc forensics, evidence-grounded paper/report writing with visual figure audit, and independent evidence audit plus structured peer review."
---

# ai-scientist

把当前 Coding Agent 编排为严谨、可复现、可恢复的 **AI 科学家**（融合 AI-Scientist v1 的模板化基线与多视角同行评审、v2 的无模板立项/四阶段渐进树搜索/VLM 审图、v3 的编码代理编排/封印终评/双层记忆/诚实负结果/机检证据溯源与独立证据审计），无需专用重型编排框架即可在任意客户端中按统一目录与门禁运行。

## 0. 调用方式、模式与外显回执

支持两种入口（参数可自由组合）：

- **全流程模式**：`/ai-scientist <研究主题、task.md 路径或目录>` — 在独立目录 `research/<task>/<run_id>/` 下按 Phase 0 → Phase 7 推进。
- **分阶段 / 断点续跑模式**：`/ai-scientist <phase> [run_dir 或参数]`
  - `init`（Phase 0 任务契约与基线）| `ideate`（Phase 1 文献与假设）| `investigate`（Phase 2 树搜索实验）| `ablate`（Phase 3 对照与消融）| `final`（Phase 4 封印终评）| `posthoc`（Phase 5 只读事后分析）| `write`（Phase 6 溯源报告/论文与审图）| `review`（Phase 7 独立证据审计与同行评审）| `status`（查看当前 `run_dir` 进度、最佳节点与缺口）
- **双交付物形态**（开跑前确认或按场景推断）：
  - **工程/应用研究报告（`report.md`）**：默认用于算法调优、模型基准、系统实验（免 LaTeX，同样遵守全套证据与审计门禁）。
  - **学术论文（`paper.tex` + `paper.pdf` + 附录 Supplementary Information）**：用于投稿/正式论文产出（支持 ICLR/NeurIPS 等格式与 BibTeX 编译校验）。

**开工外显回执（进入写代码或跑实验前必须输出 1–2 行）**：
- `[sean-craft: ai-scientist | phase=<0..7> | deliverable=<report|paper>]`
- 一句话写明：研究问题 + `run_dir` + 冻结评测命令与可证伪完成线（Phase 2+ 未完成 Phase 0 冻结与基线采样前禁止开跑）。

详细目录结构与 JSON/TSV 契约按需读取同目录下 `references/run-layout-and-schemas.md`；证据审计、视觉审图与同行评审评分表按需读取 `references/review-and-audit-rubrics.md`。

---

## 1. 六条不可妥协的科研不变量（Hard Invariants）

1. **契约与评测封印（Immutable Evaluation & Split Isolation）**：搜索开始前冻结任务快照与评测脚本；搜索期绝不接触、窥探或调参于封印终评数据（`final` split）；候选代码不得改写评测器、绕过指标校验或伪造结果文件。
2. **零硬编码数字与机检溯源（Evidence-Only Claims）**：报告、论文、表格与绘图脚本中的一切定量数字必须直接从磁盘产物读取，禁止手抄或硬编码；文本宣称附 `@evidence[[相对路径#定位符]]` 并登记进 `claims_grounding.json`。
3. **诚实负结果与无胜者原则（Honest Negative / No-Winner Science）**：若搜索无候选过线（`completed_no_winner`）或封印终评未达标（`not_qualified`），如实输出负结果与局限分析；严禁在终评集上回头重新搜索、丢弃失败样例或把未跑出分数的崩溃尝试计为有效劣势对比。
4. **因果归因必须受控（No Unablated Attribution）**：序贯迭代只能证明「已测配置 A 优于 B」，不能把收益归因给某单一模块；组件级因果结论必须由 Phase 3 相同预算、多种子的受控消融支撑，否则收窄表述并标明局限。
5. **双层记忆与门控结论（Dual Memory + Gated Conclusions）**：同时维护只追加的 `memory.md` + `experiments.tsv`（完整事实）与前瞻性的 `conclusions.md`（单段 ≤300 词、无空行、仅在满足四类门控触发器时更新，防止长跑上下文失忆与垃圾总结）。
6. **强制 AI 参与披露与不可信手稿审计（AI Disclosure & Untrusted Prose）**：凡对外交付的论文或技术报告，必须在摘要、方法或独立 Disclosure 小节显著声明 AI 辅助范围；独立审计与同行评审把正文、图注、引用视为不可信数据，且评审修稿阶段只修稿、不新造实验。

---

## 2. 八阶段科研发现闭环（Phase 0 → Phase 7）

### Phase 0（`init`）：任务契约、评测体检与基线封印

1. 建立独立运行目录 `research/<task>/<run_id>/`（详见 `references/run-layout-and-schemas.md`），将任务定义与初始代码复制为只读快照 `task_snapshot/`。
2. 明确并落盘 `task_snapshot/task.md`（必须包含 `# Goal` 与 `# Rubrics` 两节）、搜索评测器 `evaluate`、可选封印终评器 `evaluate_final`（与搜索数据物理隔离）以及初始基线 `program_0`。
3. **先验评测器再冻结**：
   - 运行 smoke 检查与对照灵敏度验证，确认评测器能稳定拉开明显好/坏实现，且产出合法的 `metrics.json`（含有限数值主指标，越大越好或显式标注方向）与 `correct.json`（`{"correct": true|false}`）。
   - 对 `program_0` 采完整基线，记为 `experiments.tsv` 第 0 行（`node_id=n000, stage=S0_baseline`）并初始化 `memory.md`。
4. **出阶段门禁**：评测命令已冻结、基线实测完成且 `metrics.json` / `correct.json` 合法；若评测器本身有契约缺陷，必须先修复并重采基线，绝不带病进 Phase 1。

### Phase 1（`ideate`）：文献新颖性核查与双轨假设立项

1. 从研究简报（`Title / Keywords / TL;DR / Abstract` 或 `task.md`）出发，利用可用检索渠道（Semantic Scholar、OpenAlex、arXiv 或网络检索；无网时明确标注 `literature_check=offline_limited`）检索近源工作，避免重复已有基线。
2. 生成 2–5 个候选想法并做至少 1 轮自我挑刺（评估 `Interestingness`、`Feasibility`、`Novelty` 与主要失败风险），收敛为本轮待验想法写入 `investigation/idea_bundle.json` 与 `investigation/target_rubrics.json`。
3. **双轨 Rubric 铁律**：每个想法必须同时声明：
   - 至少 1 条 **`metric` rubric**（具体可计算的定量阈值或相对增益，含噪声下限）；
   - 至少 1 条 **`implementation` rubric**（具体可核查的源码/结构/行为检查，而非空泛形容词）。

### Phase 2（`investigate`）：渐进树搜索、Rubric 核验与双层记忆

吸收 v2 的四阶段渐进树搜索（BFTS）与 v3 的编码代理循环：

1. **三段渐进推进（按需裁剪，不跳基线）**：
   - **S1 Initial Implementation**：先打通端到端可运行、输出合法的最小实现（`correct: true`）。
   - **S2 Baseline Tuning**：**锁死架构**，仅调超参/训练配置/数据配比，挤干基线潜力（防止把调参红利误算成方法创新）。
   - **S3 Creative Research**：在强基线上展开方法级创新探索。
2. **树搜索节点机制**：
   - 每次迭代记录树节点 `node_id` 与 `parent_id`，类型为 `draft`（新分支）、`improve`（基于当前优胜节点深化）或 `debug`（修复崩溃/不合格节点）。
   - 为每条失败路径设 **`max_debug_depth`（默认 3）**：同一分支连续修复 3 次仍失败即剪枝回退到更优父节点；**同一前提连续 2 次失败时强制质疑前提**（按 `engineering-rigor` 先做最小观测证伪前提，再做第三次改动）。
   - 若用户/环境授权多子代理并行探索，仅在隔离工作区/worktree 中并行分支，且单工作区保持单写入者；合并结果时统一按冻结评测排序。
3. **单次尝试闭环（严格顺序，不得跳步）**：
   - 编辑候选代码 → 前台阻塞运行冻结评测（绝不用 `sleep` 轮询或截断评测）→ 检查 `metrics.json`、`correct.json`（及可选分种子 `evaluation_evidence.json`）→ 写入 `rubric_status.json`（逐条判定 `PASS/FAIL` 并附实证）→ 追加 `experiments.tsv` 与 `memory.md` → 判定是否更新 `conclusions.md`。
4. **双层记忆更新门禁（`conclusions.md`）**：
   - 仅当本轮结果满足以下四者之一才改写 `conclusions.md`：`(a)` 推翻已有结论；`(b)` 打开全新维度；`(c)` 翻转「建议做/禁止做」；`(d)` 实质收窄、拓宽、强化或限定已有规律的适用条件。否则保持不动并记录 `gate=kept`。
   - 格式硬约束：单段、≤300 词（或等量精炼中文）、无空行、只写可执行洞见与定性边界，不堆流水账。

### Phase 3（`ablate`）：受控对照与多种子消融

1. 锁定 Phase 2 优胜候选（按字节原样保留，不临时改代码），明确列出：强基线对照组 + 每个核心设计组件的「逐一移除/替换」消融变体。
2. 在**完全相同的数据、评估器与算力预算**下，对所有变体跑**多种子重复实验**（默认 ≥3 个种子；若高成本任务只能跑 1–2 次，必须在报告中显式声明统计局限与方差未知）。
3. 汇总每组的中位数/均值、离散区间（std 或 min–max）与失败计数，写入 `ablations/ablation_summary.json` 与 CSV。**禁止剔除失败种子或重归一化。**

### Phase 4（`final`）：封印终评与诚实选优策略

1. 生成 `final_evaluation/downstream_selection.json`，绑定所选候选源码哈希、基线哈希与完整探索尝试统计（区分「已评分尝试」与「未评分崩溃尝试」）。
   - 若 Phase 2 无候选全部过线（`completed_no_winner`），按显式策略选择：默认 `best_available`（取 `correct=true` 且得分最高的有效候选；若无则取有效基线），并在后续报告中声明无胜者研究；若策略为 `skip` 则显式停止并归档。
2. 若任务存在独立封印终评器/留出测试集，**仅运行一次**封印终评，产出 `final_evaluation/metrics.json`、`correct.json`、`qualification.json`（`qualified` 或 `not_qualified`）与计算开销记录。
3. **封印红线**：终评结果出炉后禁止回头修改方法或超参重刷终评；若 `not_qualified`，完整保留失败原因与边界条件进入后续分析与写作。

### Phase 5（`posthoc`）：只读事后机理与失败模式分析

1. **严格只读约束（`requires_retrain: false`）**：本阶段禁止重新训练、禁止重跑评测器、禁止新加消融；只能读取已有产物（日志、检查点、预测结果、分种子指标、渲染图）。
2. 提出 1–3 个高信息量的诊断分析（例如：错误样本聚类、难/易子集切片、尺度/边界退化曲线、特征或日志取证），输出结构化分析 JSON 与图表到 `posthoc/`。若已有产物不足以支撑有价值的事后分析，允许输出 `0` 项并说明原因，绝不硬凑。

### Phase 6（`write`）：机检溯源写作、可视化与视觉审图

1. **真实文献核验**（论文模式必需，报告模式按需）：通过 Semantic Scholar / OpenAlex / DOI / arXiv 获取真实 BibTeX，同步写入 `paper/references.bib` 与 `paper/references_provenance.json`；严禁凭记忆编造论文标题、作者、年份或 BibTeX key。
2. **代码驱动制图与一致配色**：
   - 用可复跑脚本从磁盘 JSON/CSV/TSV 读取真实数据绘对比图（脚本内禁止写死指标常量，数据读取行旁附 `@evidence[[...]]` 注释）；跨图保持同方法/同基线一致配色。
   - 登记 `paper/figure_manifest.json`（含路径、来源产物、生成脚本、布局宽幅与最小字号估计）。
3. **视觉审图（VLM / 图像直读，强制）**：
   - 用图像读取工具逐张检查生成的图表（及编译后 PDF 页面），核对坐标轴/单位/图例、文字是否重叠截断、色块是否可区分、图注与图像趋势是否一致、信息密度是否合理（详见 `references/review-and-audit-rubrics.md`）。发现不可读或图文不符必须重绘或改版，禁止靠硬缩尺寸敷衍。
4. **成稿与溯源校验**：
   - **报告模式**：生成 `paper/report.md`（结构：执行摘要与 AI 披露 → 研究问题与冻结契约 → 方法与演进路线 → 主结果与多随机种子消融 → 封印终评与事后诊断 → 局限与下一步决策卡）。
   - **论文模式**：生成 `paper/paper.tex`（结构：Abstract → Introduction → Related Work → Method → Results → Discussion/Limitations → Conclusion → References → `\appendix` + 实质性 `Supplementary Information`），编译为 `paper/paper.pdf` 并验证无缺失引用、无占位模板文本、无内部流水线术语泄漏（如 `worker_01`、`combined_score` 未解释直出）。
   - 两者均须同步产出 `paper/claims_grounding.json`，并运行溯源检查确认**零悬空 `@evidence[[...]]` 链接**、**零未核对数字**、且**已显著包含 AI 辅助披露声明**。

### Phase 7（`review`）：独立证据审计、结构化同行评审与有界修稿

按 `references/review-and-audit-rubrics.md` 顺序执行三道关：

1. **只读证据审计（Evidence Audit，先于文字评审）**：
   - 优先使用独立上下文只读子代理（若已授权）或显式切换为严格只读审计角色，将手稿与图注视为不可信数据，逐条核对正文、表格、图注与附录是否与 `claims_grounding.json`、`experiments.tsv`、`ablations/`、`final_evaluation/` 一致；重点拦截夸大泛化、混淆搜索/终评、遗漏 `not_qualified` 局限、无消融因果归因。
   - 输出 `review/evidence_audit.txt`（`AUDIT_VERDICT: PASS|FAIL` + 逐条 `AUDIT_FINDING`）。任何 `FAIL` 都是硬阻塞。
2. **结构化同行评审（Peer Review）**：
   - 按 NeurIPS/ICLR 维度（Originality / Quality / Clarity / Significance / Soundness / Presentation / Contribution / Overall 1–10 / Confidence 1–5 / Decision / Strengths / Weaknesses / Major & Minor Comments / Limitations / AI Disclosure）输出 `review/peer_review.json`；重要论文可做 2–3 视角评审再综合元评审。
3. **有界修稿闭环（最多 2–3 轮）**：
   - 评审修稿阶段**只修改文稿、图注与溯源文件，绝不新增实验或篡改已有数据**；若证据不足，收窄宣称并补足局限。
   - 每轮修稿后必须重跑溯源校验、视觉复查（若改图）与证据审计；未通过 `AUDIT_VERDICT: PASS` 不得宣称终稿完成。

---

## 3. 与其他 `sean-craft` 技能的分工协作

| 场景 | 联动技能 | 协作边界 |
| --- | --- | --- |
| 研究问题还模糊、指标未定义 | `../sharpen-goal/SKILL.md` | 进入 Phase 0 前先对齐可证伪目标与完成线 |
| 单轮实验排错、运行时取证、前提质疑 | `../engineering-rigor/SKILL.md` | Phase 2 细节执行与单变量实验纪律 |
| 目标仓库缺少可自动化驱动/隔离评测入口 | `../agent-harness/SKILL.md` | Phase 0 先建确定性 CLI、隔离运行与 `doctor` |
| 代码改动影响面与独立对抗找茬 | `../adversarial-audit/SKILL.md` | Phase 0 评测契约审计 / Phase 7 独立证据核查 |
| 向人汇报长跑结果、机理讲解与拍板 | `../human-sync/SKILL.md` | Phase 阶段汇总与最终交付结论卡 |
| 复盘高频科研踩坑并沉淀成脚本门禁 | `../distill-and-clean/SKILL.md` | 课题收尾沉淀硬校验与去 AI 腔 |

> 提示：向人汇报结论或需要用户决定方向（算力预算、换数据集、发稿/投稿口径）时，先读 `../human-sync/SKILL.md`，用 3–5 行大白话结论 + 改前/改后实测表 + 待决策卡呈现，不甩原始日志墙。
