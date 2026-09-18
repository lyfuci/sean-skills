# sean-claude-pack

Personal Claude Code plugin marketplace: my own small tools and skills, installable on any machine.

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

## Plugins

| Plugin | What it gives you |
| --- | --- |
| `sean-tools` | `open-folder`: open any path, or a well-known folder such as `桌面/report.xlsx`, in the system file manager, selecting files; suggests similarly named entries when a path is missing. WSL, Windows (Git Bash), macOS, Linux. Skill: `/sean-tools:open-folder`. |

`wsl-tools` and `sean-tools` were earlier names of `sean-tools`; the marketplace's `renames` entry
moves existing installs over.

## Layout

```
.claude-plugin/marketplace.json   this marketplace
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
   cached copy and never see the change.
4. Check it: `claude plugin validate ./plugins/<plugin>` and `claude plugin validate .`, then try it
   with `claude --plugin-dir ./plugins/<plugin>` and `/reload-plugins` after further edits.
5. Push. On the other machines: `claude plugin marketplace update claude-pack` and
   `claude plugin update`.

## Conventions

- **Portable by default.** Tools detect the platform at runtime (WSL, Windows, macOS, Linux) and
  degrade gracefully. A tool that can only ever work on one platform goes in a separately named
  plugin, so other machines can skip it.
- **No machine-specific content.** No absolute paths from my home directory, no hostnames, no
  tokens. `open-folder` asks the OS where Desktop/Downloads live instead of assuming.
- **Tools must work outside Claude Code too**, so they stay useful from a plain shell.
- **Dry-run support.** Tools that open windows or change things take `--print` to show what they
  would do; `open-folder` also honours `OPEN_FOLDER_PLATFORM` to test other platforms' behaviour.
