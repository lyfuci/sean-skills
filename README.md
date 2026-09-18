# claude-pack

Personal Claude Code plugin marketplace: my own small tools and skills, installable on any machine.

## Install

```bash
claude plugin marketplace add lyfuci/claude-pack
claude plugin install wsl-tools@claude-pack
```

Inside a session, the same thing works as `/plugin marketplace add lyfuci/claude-pack` and
`/plugin install wsl-tools@claude-pack`. The repository is private, so the machine needs git
credentials for it — `gh auth login` is enough.

## Plugins

| Plugin | What it gives you |
| --- | --- |
| `wsl-tools` | `open-folder`: open any path in Windows Explorer from WSL, in either WSL or Windows notation. Skill: `/wsl-tools:open-folder`. WSL only. |

## Layout

```
.claude-plugin/marketplace.json   this marketplace
plugins/<plugin>/
  .claude-plugin/plugin.json      the plugin's manifest
  bin/                            executables; on the Bash tool's PATH while the plugin is enabled
  skills/<name>/SKILL.md          skills, invoked as /<plugin>:<name>
```

## Add a tool

1. Drop the executable in `plugins/<plugin>/bin/` and `chmod +x` it. Keep it POSIX `sh`/`bash`, no
   build step.
2. If Claude should know when to run it, add `skills/<name>/SKILL.md` whose `description` says when
   to use it.
3. **Bump `version` in both `plugins/<plugin>/.claude-plugin/plugin.json` and the plugin's entry in
   `.claude-plugin/marketplace.json`.** Without a bump, machines that already installed it keep the
   cached copy and never see the change.
4. Check it: `claude plugin validate ./plugins/<plugin>`, then try it with
   `claude --plugin-dir ./plugins/<plugin>` and `/reload-plugins` after further edits.
5. Push. On the other machines: `claude plugin marketplace update claude-pack` and
   `claude plugin update`.

## Conventions

- **One plugin per platform assumption.** `wsl-tools` may assume WSL and Windows. Anything portable
  belongs in a separate plugin so a Mac or a plain Linux box can install just that one.
- **No machine-specific content.** No absolute paths from my home directory, no hostnames, no
  tokens. `open-folder` derives the WSL distro name at runtime instead of hardcoding it.
- **Tools must work outside Claude Code too**, so they stay useful from a plain shell.
