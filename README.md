# sean-skills

Portable AI agent skills and small desktop tools, installable across Claude Code, Pi, Antigravity, Codex, and plain shells.

## Install in Claude Code

```bash
claude plugin marketplace add lyfuci/sean-skills
claude plugin install sean-tools@sean-skills
claude plugin install sean-craft@sean-skills
```

Start a new session (or run `/reload-plugins`), then check:

- `claude plugin list` shows `sean-tools@sean-skills` and `sean-craft@sean-skills` as enabled
- `/sean-tools:open-folder` and `/sean-craft:engineering-rigor` (plus `sharpen-goal`, `adversarial-audit`, `distill-and-clean`) are available
- `echo "$PATH" | tr ':' '\n' | grep claude/plugins` shows `sean-tools`'s `bin/` directory

To get later versions: `claude plugin marketplace update sean-skills && claude plugin update`.

## Install in Pi

```bash
pi install git:github.com/lyfuci/sean-skills
```

Run `/reload` in an existing Pi session, then invoke `/skill:open-folder <path>` or the `sean-craft` skills (`/skill:engineering-rigor`, `/skill:sharpen-goal`, `/skill:adversarial-audit`, `/skill:distill-and-clean`; they also activate automatically or via plain-language requests).
To use a local checkout instead, run `pi install ./sean-skills` from its parent directory.
Update a git install with `pi update git:github.com/lyfuci/sean-skills`.

Pi discovers the same skills through the root `package.json`; the Claude Code
marketplace and `/sean-tools:open-folder` entry point remain unchanged. Pi does not
add the bundled `bin/` directory to PATH. The skill resolves its script relative
to `SKILL.md`, without changing the user's working directory.

This is a skills-only Pi package: no extension code, install hooks, or npm runtime
dependencies. The scripts require Bash 4+ (on native Windows, use Git Bash/MSYS/Cygwin;
on macOS, use Homebrew Bash 4+).

## Install in other agent clients (Antigravity / Codex / etc.)

Clone the repository and point your client's skills directory to `plugins/sean-tools/skills` and/or `plugins/sean-craft/skills`,
or use the Agent Skills CLI if your client supports it:

```bash
npx skills add lyfuci/sean-skills
```

Because `open-folder`'s `SKILL.md` resolves `../../bin/open-folder` relative to itself, keep the `plugins/sean-tools/`
directory structure intact (or place `open-folder` on your `PATH`).

## Plugins & Skills

| Plugin | What it gives you |
| --- | --- |
| `sean-tools` | `open-folder`: open any path, or a well-known folder such as `桌面/report.xlsx`, in the system file manager, selecting files; suggests similarly named entries when a path is missing. WSL, Windows (Git Bash), macOS, Linux. Skill: `/sean-tools:open-folder` (Claude Code) / `/skill:open-folder` (Pi). |
| `sean-craft` | Four harness-agnostic AI engineering methodology skills distilled from `@poteto`'s [`pstack`](https://github.com/backnotprop/pstack) (MIT). Designed for automatic or plain-language activation so you don't need to memorize commands:<br>• `engineering-rigor` *(auto-applied on non-trivial work)*: domain entities, invariants & caller contracts first; acceptance tests/evals, falsifiable DoD & baselines before coding; root-cause fixes & premise checks after 2 failed attempts; verifiable small loops; real-artifact evidence with sample/spread/limiter reporting; TSV decision logs.<br>• `sharpen-goal`: restate goals, reframe fuzzy concepts with domain vocabulary, and sharpen prompts into falsifiable specs before coding.<br>• `adversarial-audit`: history-aware blast-radius check and evidence-only adversarial review (unproven findings dropped).<br>• `distill-and-clean`: encode recurring lessons into types/lints/scripts/tests instead of bloated prose, and strip AI tells from writing. |

`wsl-tools` and `local-tools` were earlier names of `sean-tools`; the marketplace's `renames` entry
moves existing installs over.

## Layout

```
LICENSE                           MIT License
package.json                      Pi package manifest; exposes the shared skills
.claude-plugin/marketplace.json   Claude Code marketplace
plugins/<plugin>/
  .claude-plugin/plugin.json      the plugin's manifest
  bin/                            executables; on the Bash tool's PATH while the plugin is enabled
  skills/<name>/SKILL.md          skills, invoked as /<plugin>:<name>
```

## Add a tool

1. Drop the executable in `plugins/<plugin>/bin/` and `chmod +x` it. Keep it `bash`, no build step.
2. If agents should know when to run it, add `skills/<name>/SKILL.md` whose `description` says when
   to use it.
3. **Bump `version` in `plugins/<plugin>/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`
   (both root and plugin entry), and root `package.json`.** Without a bump, machines that already
   installed it keep the cached copy and never see the change.
4. Check it: `claude plugin validate ./plugins/<plugin>` and `claude plugin validate .`, then try it
   with `claude --plugin-dir ./plugins/<plugin>` and `/reload-plugins` after further edits.
5. Push. On other machines: `claude plugin marketplace update sean-skills && claude plugin update`,
   or `pi update git:github.com/lyfuci/sean-skills`.

## Compatibility checks

Validate the Claude Code resources and script syntax:

```bash
claude plugin validate ./plugins/sean-tools --strict
claude plugin validate ./plugins/sean-craft --strict
claude plugin validate . --strict
claude plugin validate ./plugins/sean-tools/skills --strict
claude plugin validate ./plugins/sean-craft/skills --strict
bash -n plugins/sean-tools/bin/open-folder
```

With Node.js and Pi installed, set `PI_SDK_ENTRY` to the installed Pi SDK's
`dist/index.js`, then run `node tests/pi-package.mjs`. Set `PI_BIN` if the Pi
launcher is not on PATH.

The smoke test uses a temporary HOME/config/cache and a package path containing
spaces. It checks local installation, skill discovery, relative script resolution
from a different working directory, unchanged dry-run results, the existing Claude
PATH invocation, and uninstallation. It only uses synthetic files and `--print`;
no model requests or GUI windows. Linux/macOS branches are simulated, and the WSL
branch is checked when `wslpath` is available. This is not a native-client model
session or a native macOS/Windows test.

## Conventions

- **Portable by default.** Tools detect the platform at runtime (WSL, Windows, macOS, Linux) and
  degrade gracefully. A tool that can only ever work on one platform goes in a separately named
  plugin, so other machines can skip it.
- **No machine-specific content.** No absolute paths from any home directory, no hostnames, no
  tokens. `open-folder` asks the OS where Desktop/Downloads live instead of assuming.
- **Tools must work outside AI clients too**, so they stay useful from a plain shell.
- **Dry-run support.** Tools that open windows or change things take `--print` to show what they
  would do; `open-folder` also honours `OPEN_FOLDER_PLATFORM` to test other platforms' behaviour.

## Attribution & License

- [MIT](LICENSE)
- `plugins/sean-craft` adapts and distills AI engineering methodology concepts from Lauren Tan (`@poteto`)'s `pstack` (upstream `cursor/plugins/pstack`, standalone mirror [backnotprop/pstack](https://github.com/backnotprop/pstack), MIT License). See [`plugins/sean-craft/ATTRIBUTION.md`](plugins/sean-craft/ATTRIBUTION.md).
