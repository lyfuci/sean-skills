# sean-claude-pack

Personal Claude Code plugin marketplace and Pi package: my own small tools and skills, installable on any machine.

## Install on a new machine

The repository is private, so the machine first needs git credentials for it:

```bash
gh auth login
gh auth setup-git      # lets background plugin updates reuse the credentials
```

Then either run these yourself, or tell Claude Code: "add my private plugin marketplace
lyfuci/sean-claude-pack and install its plugins".

```bash
claude plugin marketplace add lyfuci/sean-claude-pack
claude plugin install sean-tools@claude-pack
```

Start a new session (or run `/reload-plugins`), then check:

- `claude plugin list` shows `sean-tools@claude-pack` as enabled
- `/sean-tools:open-folder` is available
- `echo "$PATH" | tr ':' '\n' | grep claude/plugins` shows the plugin's `bin/` directory

To get later versions: `claude plugin marketplace update claude-pack && claude plugin update`.

## Install in Pi

With the same git credentials configured above:

```bash
pi install git:github.com/lyfuci/sean-claude-pack
```

Run `/reload` in an existing Pi session, then invoke `/skill:open-folder <path>`.
To use a local checkout instead, run `pi install ./sean-claude-pack` from its parent directory.
Update a git install with `pi update git:github.com/lyfuci/sean-claude-pack`.

Pi discovers the same skills through the root `package.json`; the Claude Code
marketplace and `/sean-tools:open-folder` entry point remain unchanged. Pi does not
add the bundled `bin/` directory to PATH. The skill resolves its script relative
to `SKILL.md`, without changing the user's working directory.

This is a skills-only Pi package: no extension code, install hooks, or npm runtime
dependencies. It does not install or configure skills in Codex or other clients.
The scripts require Bash (on native Windows, use Git Bash/MSYS/Cygwin).

## Plugins

| Plugin | What it gives you |
| --- | --- |
| `sean-tools` | `open-folder`: open any path, or a well-known folder such as `桌面/report.xlsx`, in the system file manager, selecting files; suggests similarly named entries when a path is missing. WSL, Windows (Git Bash), macOS, Linux. Skill: `/sean-tools:open-folder`. |

`wsl-tools` and `sean-tools` were earlier names of `sean-tools`; the marketplace's `renames` entry
moves existing installs over.

## Layout

```
package.json                    Pi package manifest; exposes the shared skills
.claude-plugin/marketplace.json   Claude Code marketplace
plugins/<plugin>/
  .claude-plugin/plugin.json      the plugin's manifest
  bin/                            executables; on the Bash tool's PATH while the plugin is enabled
  skills/<name>/SKILL.md          skills, invoked as /<plugin>:<name>
```

## Add a tool

1. Drop the executable in `plugins/<plugin>/bin/` and `chmod +x` it. Keep it `bash`, no build step.
2. If Claude should know when to run it, add `skills/<name>/SKILL.md` whose `description` says when
   to use it.
3. **Bump `version` in both `plugins/<plugin>/.claude-plugin/plugin.json` and the plugin's entry in
   `.claude-plugin/marketplace.json`.** Without a bump, machines that already installed it keep the
   cached copy and never see the change. Keep the root Pi package's `version` in sync.
4. Check it: `claude plugin validate ./plugins/<plugin>` and `claude plugin validate .`, then try it
   with `claude --plugin-dir ./plugins/<plugin>` and `/reload-plugins` after further edits.
5. Push. On the other machines: `claude plugin marketplace update claude-pack` and
   `claude plugin update`.

## Compatibility checks

Validate the existing Claude Code resources:

```bash
claude plugin validate ./plugins/sean-tools --strict
claude plugin validate . --strict
claude plugin validate ./plugins/sean-tools/skills --strict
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
- **No machine-specific content.** No absolute paths from my home directory, no hostnames, no
  tokens. `open-folder` asks the OS where Desktop/Downloads live instead of assuming.
- **Tools must work outside Claude Code too**, so they stay useful from a plain shell.
- **Dry-run support.** Tools that open windows or change things take `--print` to show what they
  would do; `open-folder` also honours `OPEN_FOLDER_PLATFORM` to test other platforms' behaviour.
