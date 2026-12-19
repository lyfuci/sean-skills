# Run Layout & Machine-Readable Schemas

`ai-scientist` 所有产物集中在单一可恢复目录中，便于任意客户端跨会话续跑、独立审计与复现。

## 1. 标准运行目录（Run Envelope）

```text
research/<task>/<run_id>/
├── task_snapshot/               # Phase 0 冻结：只读任务快照
│   ├── task.md                  # 含 # Goal 与 # Rubrics
│   ├── evaluate.*               # 冻结搜索评测入口
│   ├── evaluate_final.*         # 可选：与搜索物理隔离的封印终评入口
│   └── program_0/               # 初始基线实现
├── investigation/               # Phase 1–2 探索与树搜索
│   ├── idea_bundle.json         # 本轮假设、计划与双轨 Rubrics
│   ├── target_rubrics.json      # 与 idea_bundle.target_rubrics 严格一致
│   ├── experiments.tsv          # 树状全量实验台账
│   ├── memory.md                # 只追加研究日志
│   ├── conclusions.md           # 门控更新的前瞻洞见（单段 ≤300 词）
│   └── nodes/<node_id>/         # 候选代码、metrics.json、correct.json、rubric_status.json
├── ablations/                   # Phase 3 受控对照与多种子消融
│   ├── ablation_plan.json
│   ├── ablation_summary.json
│   └── runs/<variant_id>/
├── final_evaluation/            # Phase 4 封印终评
│   ├── downstream_selection.json
│   ├── metrics.json
│   ├── correct.json
│   ├── qualification.json       # {"schema_version": 1, "qualified": bool, "reason": "..."}
│   └── evaluation_evidence.json # 可选：分种子明细
├── posthoc/                     # Phase 5 只读事后机理分析
│   ├── posthoc_bundle.json
│   └── analyses/<analysis_id>/
├── paper/                       # Phase 6 溯源报告/论文与图件
│   ├── report.md                # 报告模式主文件（或 paper.tex + paper.pdf）
│   ├── claims_grounding.json    # 宣称 → 证据来源与引用映射
│   ├── figure_manifest.json     # 图表来源、脚本、尺寸与字号元数据
│   ├── references.bib           # 核验过的真实 BibTeX（按需）
│   ├── references_provenance.json
│   └── figures/
└── review/                      # Phase 7 独立证据审计与同行评审
    ├── evidence_audit.txt       # AUDIT_VERDICT + AUDIT_FINDING
    └── peer_review.json         # 结构化同行评审
```

## 2. 关键文件契约

### `task_snapshot/task.md`
必须包含 `# Goal`（目标、约束与成功口径）与 `# Rubrics`（评测指标、方向、合格条件与禁止作弊边界）。

### `investigation/idea_bundle.json`
```json
{
  "idea_id": "cycle01_short_slug",
  "title": "Concrete hypothesis title",
  "hypothesis": "Falsifiable causal claim predicting metric movement and why",
  "novelty_check": {
    "status": "checked|offline_limited",
    "closest_prior_work": ["Author2025 - key difference"]
  },
  "implementation_plan": ["step 1", "step 2"],
  "target_rubrics": [
    {
      "id": "primary_metric_gain",
      "type": "metric",
      "description": "combined_score >= baseline + noise_floor"
    },
    {
      "id": "implements_core_mechanism",
      "type": "implementation",
      "description": "Core mechanism implemented cleanly without bypassing evaluator",
      "verification": {
        "type": "source_or_behavior",
        "checks": ["file:symbol or test command"]
      }
    }
  ],
  "risk_factors": ["potential failure mode or compute bottleneck"]
}
```
`target_rubrics.json` 必须与 `idea_bundle.json.target_rubrics` 完全一致。

### `metrics.json`、`correct.json` 与可选 `evaluation_evidence.json`
- `metrics.json`：扁平 JSON 对象，所有值为有限实数（无 `NaN`/`Infinity`），包含主指标（如 `combined_score` 或任务声明的主指标名）。
- `correct.json`：`{"correct": true}` 或 `{"correct": false, "error": "short reason"}`。
- `evaluation_evidence.json`（推荐用于多种子或分样本任务）：
```json
{
  "schema_version": 1,
  "episodes": [
    {
      "seed": 42,
      "score": 0.842,
      "correct": true,
      "duration_seconds": 12.4
    }
  ]
}
```
主指标与 `correct` 必须由评测器独立计算；候选程序上报的内部诊断指标一律视为未验证参考，不得决定是否合格。

### `investigation/experiments.tsv`（树搜索实验台账）
首行固定列头（Tab 分隔）：
```tsv
node_id	parent_id	stage	kind	hypothesis	change	seeds	before	after	delta	correct	status	artifact_dir
```
- `stage`：`S0_baseline` | `S1_init` | `S2_tune` | `S3_research` | `S4_ablation` | `S5_final`
- `kind`：`baseline` | `draft` | `improve` | `debug` | `ablation` | `final`
- `status`：`BASELINE` | `KEEP` | `REVERT` | `PRUNED` | `CRASHED` | `FINAL_QUALIFIED` | `FINAL_NOT_QUALIFIED`

### `investigation/memory.md` 与 `conclusions.md`
- `memory.md` 只追加、不删改，固定章节：`# Memory Log`、`## Context`、`## Idea Discoveries`、`## Program Evaluations`、`## Failures / Regressions`、`## Next Hypotheses`。每条记录包含时间戳、步骤类型、摘要、实证路径、门控决定（`gate=updated|kept|skipped; trigger=a|b|c|d|none; reason=...`）与下一步动作。
- `conclusions.md` 为单段前瞻操作指南：≤300 词（无空行），只写「值得深挖的方向」与「已证伪的死胡同」，不写流水账或过度精细的小数；仅当新结果满足四触发器之一（`(a)` 矛盾改写、`(b)` 新增类别、`(c)` 翻转建议、`(d)` 实质收窄/拓宽/强化/限定）才更新。

### `@evidence[[...]]` 溯源标记、`claims_grounding.json` 与 `figure_manifest.json`
- 行内证据标记语法：`@evidence[[相对路径]]` 或 `@evidence[[相对路径#定位符]]`
  - Markdown：`<!-- @evidence[[ablations/ablation_summary.json#proposed.mean]] -->`
  - LaTeX：`% @evidence[[ablations/ablation_summary.json#proposed.mean]]`
  - Python/Bash：`# @evidence[[investigation/experiments.tsv#node_id=n012]]`
- `claims_grounding.json`：
```json
{
  "claims": [
    {
      "id": "c1",
      "claim": "Proposed method improves primary metric over tuned baseline across 3 seeds.",
      "evidence_refs": [
        "@evidence[[ablations/ablation_summary.json#proposed.median]]",
        "@evidence[[ablations/ablation_summary.json#baseline_tuned.median]]"
      ],
      "citation_keys": ["OptionalPriorWork2025"]
    }
  ]
}
```
- `figure_manifest.json`：
```json
{
  "figures": [
    {
      "id": "fig_ablation",
      "path": "figures/ablation_comparison.png",
      "script": "scripts/plot_ablation.py",
      "derived_from": ["@evidence[[ablations/ablation_summary.json]]"],
      "placement": "two_column|single_column|report_inline",
      "visual_audit": "pass|needs_fix"
    }
  ]
}
```
