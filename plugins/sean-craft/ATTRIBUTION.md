# Attribution

The methodology skills in `sean-craft` synthesize, adapt, and distill engineering principles and workflows originally authored by Lauren Tan (`@poteto`) in `pstack` (upstream `cursor/plugins/pstack`, standalone mirror `https://github.com/backnotprop/pstack`), distributed under the MIT License.

Key adapted concepts include:

- `craft` & `rules/sean-craft-router.md`: distilled from `poteto-mode`'s front-door routing and explicit principle-citation accountability.
- `engineering-rigor`: distilled from `poteto-mode`, `figure-it-out`, `show-me-your-work`, `benchmark-checklist`, `tdd`, the `hillclimb` and `runtime-forensics` playbooks, and the `pstack` engineering principles (`foundational-thinking`, `redesign-from-first-principles`, `fix-root-causes`, `attack-the-premise`, `build-the-lever`, `sequence-verifiable-units`, `minimize-reader-load`, `subtract-before-you-add`, `migrate-callers-then-delete-legacy-apis`, `prove-it-works`, `explain-the-number`, `test-behavior-not-implementation`, `boundary-discipline`, `laziness-protocol`, `guard-the-context-window`, `never-block-on-the-human`).
- `agent-harness`: distilled from `create-verification-skill`, `maintain-verification-skill`, `principle-build-the-lever`, and `principle-minimize-reader-load`.
- `human-sync`: distilled from `teach`, `ketchup`, `technical-writing`, and `bro`, extended with reader-background calibration and layered delivery rules.
- `sharpen-goal`: distilled from `in-your-own-words`, `sharpen`, and `reframe`.
- `adversarial-audit`: distilled from `interrogate`, `blast-radius`, `why`, and `arena`.
- `distill-and-clean`: distilled from `correct`, `no-prose`, `reflect`, `unslop`, `bro`, and `principle-encode-lessons-in-structure`.

`sean-craft` reorganizes these practices into 8 harness-agnostic skills plus a single-source always-on skill router (`rules/sean-craft-router.md`) wired natively across Antigravity (`rules/`), Claude Code (`SessionStart` hook), and Pi (zero-dependency `before_agent_start` extension plus `/ai-scientist` prompt command).

## Scientific Discovery Workflow (`ai-scientist`)

The `ai-scientist` skill and command synthesize published research methodology and system design principles from all three generations of Sakana AI's AI Scientist research program:

- **The AI Scientist (v1)** (Lu et al., 2024, `arXiv:2408.06292`, `SakanaAI/AI-Scientist`): literature-checked ideation with self-reflection, baseline-first iterative experimentation, citation gathering, and NeurIPS/ICLR-calibrated structured peer review with multi-perspective ensembling.
- **The AI Scientist-v2** (Yamada et al., 2025, `arXiv:2504.08066`, `SakanaAI/AI-Scientist-v2`): template-free research brief ideation, 4-stage progressive agentic tree search (initial implementation, baseline tuning, creative research, ablation studies) with bounded debug depth and multi-seed evaluation, and VLM-based figure and layout review.
- **The Agentic Scientist / AI-Scientist-v3** (Sakana AI, 2026, `arXiv:2610.18933`, `SakanaAI/AI-Scientist-v3`, Apache-2.0): coding-agent orchestration over a unified run directory, immutable task/evaluator snapshots and sealed final evaluation, dual-rubric idea bundles (`metric` + `implementation`), dual memory (`memory.md` + gated forward-looking `conclusions.md`), honest no-winner / non-qualified reporting, read-only post-hoc mechanistic analysis, machine-checkable `@evidence[[...]]` grounding, and read-only evidence audits treating manuscript prose as untrusted data.

`plugins/sean-craft/skills/ai-scientist/` is independently authored original methodology documentation under this repository's MIT License; no source code, templates, or verbatim prompts are copied from upstream AI-Scientist repositories. Following sound academic integrity practices (and the spirit of AI Scientist disclosure norms), the skill mandates prominent AI-assistance disclosure in any resulting manuscript or public report.
