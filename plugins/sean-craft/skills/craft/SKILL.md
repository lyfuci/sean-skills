---
name: craft
description: 端到端 AI 工程方法论总入口与流程护航器。用户显式调用 /craft、/sean-craft:craft、/skill:craft，或说"按完整方法论推进 / 严谨模式 / 全流程护航 / 先规划再做实验"时使用。根据任务类型串联 sharpen-goal、engineering-rigor、agent-harness、adversarial-audit、human-sync 与 distill-and-clean 走完闭环。Explicit front-door orchestrator for sean-craft. Sequences sharpen-goal, engineering-rigor, agent-harness, adversarial-audit, human-sync, and distill-and-clean end-to-end based on task type.
---

# craft

当你希望一次重要规划、实验、开发或重构**100% 按严谨工程闭环执行、不遗漏门禁**时，使用本入口。

## 硬约束

1. **只引用本轮实际读过的技能**：每一步要用到哪个子技能，必须先用文件读取工具读完同级 `../<skill>/SKILL.md` 再执行，绝不凭记忆复述。
2. **首轮先给外显回执**：在回复最开头用 1–2 行标明：
   - `[sean-craft: craft -> <已读子技能>]`
   - 本轮一句话目标 + 可证伪完成线（若是实验或调优，明确写出冻结评测命令与变更前基线状态）。
3. **只读阶段不越界**：目标未对齐或审计未完前，绝不偷跑改代码。

## 按任务类型路由闭环

| 任务类型 | 串联顺序 | 每一步怎么过门 |
| --- | --- | --- |
| **模糊想法 / 立项规划** | `sharpen-goal` → 等确认 → `engineering-rigor` | 先把目标磨成可证伪规格与完成线，确认后再进执行 |
| **完整科研发现 / 论文或深度研究报告** | `ai-scientist`（Phase 0→7）→ `human-sync` | 冻结任务契约与基线 → 文献与双轨 Rubric → 树搜索与双层记忆 → 受控消融与封印终评 → 溯源成稿、视觉审图与独立证据审计 |
| **实验 / 评测 / 对比 / 调优** | `engineering-rigor`（实验门禁 + 运行时取证 + TSV）→ `human-sync` | 必须先证评测器灵敏度并冻结 → 采基线 → 单变量迭代、过噪声才留 → 分层人话汇报结论、波动、瓶颈与下一步 |
| **功能开发 / Bug 修复 / 重构** | `engineering-rigor` →（若项目无自测闭环则 `agent-harness`）→ `adversarial-audit` → `human-sync` | 实体/契约与验收题先行 → 小步验证 → 对抗审查无实证阻塞 → 清晰交付与待决策卡 |
| **项目 Agent 友好改造 / 建验证技能** | `agent-harness` → `adversarial-audit` | 端到端实跑通 `Launch → Doctor → Drive → Evidence → Cleanup` 才算交付 |
| **长任务收尾 / 反复踩坑复盘** | `distill-and-clean` → `human-sync` | 把耐用教训沉淀到 L1–L3 硬约束，再输出无 AI 腔的清晰总结 |

## 默认推进节奏

- 可逆的工程与验证步骤直接推进并呈交实证；
- 不可逆变更、外部副作用、范围变更或关键产品偏好停下来给出待决策卡（按 `human-sync` 写出推荐、依据、风险或选项得失）等用户拍板。
