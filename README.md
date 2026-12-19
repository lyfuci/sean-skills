# sean-skills

Portable AI agent skills, an install-and-active skill router, and small desktop tools across Claude Code, Pi, Antigravity, Codex, and plain shells.

## Install in Claude Code

```bash
claude plugin marketplace add lyfuci/sean-skills
claude plugin install sean-tools@sean-skills
claude plugin install sean-craft@sean-skills
```

Start a new session (or run `/reload-plugins`), then check:

- `claude plugin list` shows `sean-tools@sean-skills` and `sean-craft@sean-skills` as enabled
- `/sean-tools:open-folder`, `/sean-craft:ai-scientist`, and `/sean-craft:craft` (plus `engineering-rigor`, `agent-harness`, `human-sync`, `sharpen-goal`, `adversarial-audit`, `distill-and-clean`) are available
- `sean-craft` ships a `SessionStart` hook (`hooks/hooks.json`) that injects `rules/sean-craft-router.md` into session context automatically—no manual edits to `CLAUDE.md` required
- `echo "$PATH" | tr ':' '\n' | grep claude/plugins` shows `sean-tools`'s `bin/` directory

To get later versions: `claude plugin marketplace update sean-skills && claude plugin update`.

## Install in Pi

```bash
pi install git:github.com/lyfuci/sean-skills
```

Run `/reload` in an existing Pi session, then invoke `/ai-scientist [phase] [topic or run_dir]` directly (via the bundled prompt template), or invoke `/skill:ai-scientist`, `/skill:open-folder <path>`, `/skill:craft`, and individual `sean-craft` skills (`/skill:engineering-rigor`, `/skill:agent-harness`, `/skill:human-sync`, `/skill:sharpen-goal`, `/skill:adversarial-audit`, `/skill:distill-and-clean`).
To use a local checkout instead, run `pi install ./sean-skills` from its parent directory.
Update a git install with `pi update git:github.com/lyfuci/sean-skills`.

Pi discovers the skills, the `/ai-scientist` prompt command (`pi-prompts/ai-scientist.md`), and the tiny zero-dependency router extension (`pi-extension/sean-craft-router.mjs`) through the root `package.json`. The extension injects the same single-source `plugins/sean-craft/rules/sean-craft-router.md` on `before_agent_start`, so automatic skill routing works out of the box without touching `~/.pi/agent/AGENTS.md` or installing a separate rules plugin. To opt out of the router extension while keeping the skills, configure `"extensions": []` on the package entry in Pi's `settings.json`.

Pi does not add the bundled `bin/` directory to PATH. The `open-folder` skill resolves its script relative to `SKILL.md` without changing the user's working directory. No install hooks or npm runtime dependencies are required. The shell scripts require Bash 4+ (`open-folder`; on native Windows use Git Bash/MSYS/Cygwin; on macOS use Homebrew Bash 4+).

## Install in Antigravity (AGY)

Install the plugins natively so Antigravity loads both skills and the bundled `always_on` rule (`plugins/sean-craft/rules/sean-craft-router.md`) directly:

```bash
agy plugin install https://github.com/lyfuci/sean-skills/tree/main/plugins/sean-craft
agy plugin install https://github.com/lyfuci/sean-skills/tree/main/plugins/sean-tools
```

Or from a local checkout:

```bash
agy plugin install ./plugins/sean-craft
agy plugin install ./plugins/sean-tools
```

Run `agy plugin list` to verify `sean-craft` loads **1 rule + 8 skills** and `sean-tools` loads **1 skill** (no manual edits to `GEMINI.md` required). Invoke `/ai-scientist` directly in Antigravity to run or resume the full scientific discovery pipeline.

## Install in other agent clients (Codex / etc.)

Clone the repository and point your client's skills directory to `plugins/sean-tools/skills` and/or `plugins/sean-craft/skills`, or use the Agent Skills CLI:

```bash
npx skills add lyfuci/sean-skills
```

If your client does not support plugin rules or hooks, include `plugins/sean-craft/rules/sean-craft-router.md` (without its YAML frontmatter) in your client's always-on instructions so models route to the skills reliably.

Because `open-folder`'s `SKILL.md` resolves `../../bin/open-folder` relative to itself, keep the `plugins/sean-tools/` directory structure intact (or place `open-folder` on your `PATH`).

## Plugins & Skills

| Plugin | What it gives you |
| --- | --- |
| `sean-tools` | `open-folder`: open any path, or a well-known folder such as `桌面/report.xlsx`, in the system file manager, selecting files; suggests similarly named entries when a path is missing. WSL, Windows (Git Bash), macOS, Linux. Skill: `/sean-tools:open-folder` (Claude Code) / `/skill:open-folder` (Pi). |
| `sean-craft` | Eight harness-agnostic AI engineering & scientific discovery skills + a single-source always-on skill router (`rules/sean-craft-router.md`) distilled from `@poteto`'s [`pstack`](https://github.com/backnotprop/pstack) (MIT) and Sakana AI's AI-Scientist v1/v2/v3 research program:<br>• `ai-scientist`: end-to-end automated scientific discovery command (`/ai-scientist` in Pi/AGY/Claude Code, `/sean-craft:ai-scientist`, `/skill:ai-scientist`) synthesizing AI-Scientist v1, v2, and v3 — frozen task/evaluator contracts, literature-checked ideation with dual (`metric` + `implementation`) rubrics, progressive tree-search investigation with dual memory (`memory.md` + gated `conclusions.md`), controlled multi-seed ablations, sealed final evaluation with honest no-winner / non-qualified reporting, read-only post-hoc forensics, `@evidence[[...]]`-grounded report or LaTeX paper writing with visual figure audit and AI disclosure, and independent read-only evidence audit plus NeurIPS/ICLR peer review.<br>• `craft`: explicit end-to-end orchestrator (`/craft`) that sequences the sub-skills below with pre-flight receipts.<br>• `engineering-rigor`: domain entities, invariants & caller contracts first; **Experiment Gate & hillclimb loop** (prove & freeze harness, baseline first, single-variable mechanistic hypotheses, keep-or-revert, `experiment-log-template.tsv`); **runtime forensics** & **build-the-lever** rerunnable scripts; root-cause fixes & premise checks after 2 failed attempts; low reader load & subtract-before-add; real-artifact evidence with sample/spread/limiter reporting.<br>• `agent-harness`: make repos agent-friendly (deterministic CLI/JSON/`--dry-run`, isolated instances, `doctor` checks, low reader load) and generate/maintain project-local verification skills (`Launch/Doctor/Drive/Evidence/Cleanup` + `features/` user-POV maps).<br>• `human-sync`: calibrate explanations to reader background, anchor unfamiliar jargon in plain words on first use, layered delivery (conclusions & observable changes first), progressive diagrams for 3+ moving parts, decision-ready catch-up cards, and single-mode Diátaxis docs.<br>• `sharpen-goal`: restate goals, reframe fuzzy concepts with domain vocabulary, and sharpen prompts/experiment plans into falsifiable specs before coding.<br>• `adversarial-audit`: history-aware blast-radius check and evidence-only adversarial review (unproven findings dropped).<br>• `distill-and-clean`: encode recurring lessons into types/lints/scripts/tests instead of bloated prose, prune agent docs, and strip AI tells from writing. |

`wsl-tools` and `local-tools` were earlier names of `sean-tools`; the marketplace's `renames` entry moves existing installs over.

## Layout

```
LICENSE                             MIT License
package.json                        Pi package manifest; exposes shared skills, prompts + router extension
pi-extension/sean-craft-router.mjs  Zero-dep Pi extension injecting rules/sean-craft-router.md
pi-prompts/ai-scientist.md          Pi top-level /ai-scientist slash command invoking the skill
.claude-plugin/marketplace.json     Claude Code marketplace
plugins/<plugin>/
  .claude-plugin/plugin.json        Claude Code plugin manifest
  .antigravity-plugin/plugin.json   Antigravity (AGY) native plugin manifest
  rules/                            Always-on rules (native in AGY; single source for Claude/Pi)
  hooks/ & hooks-handlers/          Claude Code SessionStart hook (injects rules/sean-craft-router.md)
  bin/                              Executables; on the Bash tool's PATH while the plugin is enabled
  skills/<name>/SKILL.md            Skills, invoked as /<plugin>:<name> or /skill:<name>
```

## Add a tool or skill

1. Drop executables in `plugins/<plugin>/bin/` and `chmod +x` them. Keep them `bash`, no build step.
2. Add `skills/<name>/SKILL.md` with clear trigger phrasing in `description`.
3. **Bump `version` in `plugins/<plugin>/.claude-plugin/plugin.json`, `plugins/<plugin>/.antigravity-plugin/plugin.json`, `.claude-plugin/marketplace.json` (both root and plugin entry), and root `package.json`.** Without a bump, machines that already installed it keep the cached copy and never see the change.
4. Validate across clients (see below), then push and update installed copies.

## Compatibility checks

Validate Claude Code resources, Antigravity plugins, and shell script syntax:

```bash
claude plugin validate ./plugins/sean-tools --strict
claude plugin validate ./plugins/sean-craft --strict
claude plugin validate . --strict
claude plugin validate ./plugins/sean-tools/skills --strict
claude plugin validate ./plugins/sean-craft/skills --strict
agy plugin validate ./plugins/sean-tools
agy plugin validate ./plugins/sean-craft
bash -n plugins/sean-tools/bin/open-folder
bash -n plugins/sean-craft/hooks-handlers/session-start.sh
```

With Node.js and Pi installed, set `PI_SDK_ENTRY` to the installed Pi SDK's `dist/index.js`, then run `node tests/pi-package.mjs`. Set `PI_BIN` if the Pi launcher is not on PATH.

The smoke test uses a temporary HOME/config/cache and a package path containing spaces. It checks version parity across all manifests, Pi package installation, skill and router-extension discovery, `before_agent_start` system-prompt injection, Claude Code `SessionStart` hook JSON output (both standard and pure-Bash fallback), relative script resolution from a different working directory, dry-run parity across platforms, Claude PATH invocation, and clean uninstallation.

## Conventions

- **Portable by default.** Tools detect the platform at runtime (WSL, Windows, macOS, Linux) and degrade gracefully.
- **No machine-specific content.** No absolute paths from any home directory, no hostnames, no tokens.
- **Single source of truth for routing.** `plugins/sean-craft/rules/sean-craft-router.md` drives Antigravity, Claude Code, and Pi without duplicating prose.
- **Dry-run support.** Tools that open windows or change things take `--print` to show what they would do; `open-folder` also honours `OPEN_FOLDER_PLATFORM` to test other platforms' behaviour.

## Attribution & License

- [MIT](LICENSE)
- `plugins/sean-craft` adapts and distills AI engineering methodology concepts from Lauren Tan (`@poteto`)'s `pstack` (upstream `cursor/plugins/pstack`, standalone mirror [backnotprop/pstack](https://github.com/backnotprop/pstack), MIT License), and synthesizes scientific discovery methodology across Sakana AI's AI-Scientist v1 (`arXiv:2408.06292`), v2 (`arXiv:2504.08066`), and v3 (`arXiv:2610.18933`) into original MIT skill documentation. See [`plugins/sean-craft/ATTRIBUTION.md`](plugins/sean-craft/ATTRIBUTION.md).
