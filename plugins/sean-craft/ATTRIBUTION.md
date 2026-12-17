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

`sean-craft` reorganizes these practices into 7 harness-agnostic skills plus a single-source always-on skill router (`rules/sean-craft-router.md`) wired natively across Antigravity (`rules/`), Claude Code (`SessionStart` hook), and Pi (zero-dependency `before_agent_start` extension).
