#!/usr/bin/env bash
# Emit the sean-craft skill router as Claude Code SessionStart additionalContext.
set -euo pipefail

script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
router_file="$script_dir/../rules/sean-craft-router.md"

if [[ ! -r "$router_file" ]]; then
  exit 0
fi

# Read the router markdown and strip leading YAML frontmatter if present.
read_body() {
  local in_frontmatter=0
  local line_no=0
  local started=0
  local line
  while IFS= read -r line || [[ -n "$line" ]]; do
    line=${line%$'\r'}
    line_no=$((line_no + 1))
    if (( line_no == 1 )) && [[ "$line" == "---" ]]; then
      in_frontmatter=1
      continue
    fi
    if (( in_frontmatter )); then
      if [[ "$line" == "---" ]]; then
        in_frontmatter=0
      fi
      continue
    fi
    if (( ! started )) && [[ -z "$line" ]]; then
      continue
    fi
    started=1
    printf '%s\n' "$line"
  done < "$router_file"
}

body=$(read_body)
if [[ -z "$body" ]]; then
  exit 0
fi

if [[ "${SEAN_CRAFT_HOOK_PURE_BASH:-0}" != "1" ]]; then
  if command -v node >/dev/null 2>&1; then
    ROUTER_BODY="$body" node -e '
      process.stdout.write(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "SessionStart",
          additionalContext: process.env.ROUTER_BODY
        }
      }) + "\n");
    '
    exit 0
  elif command -v python3 >/dev/null 2>&1; then
    ROUTER_BODY="$body" python3 -c '
import json, os, sys
sys.stdout.write(json.dumps({
    "hookSpecificOutput": {
        "hookEventName": "SessionStart",
        "additionalContext": os.environ["ROUTER_BODY"],
    }
}, ensure_ascii=False) + "\n")
'
    exit 0
  fi
fi

# Pure-Bash JSON string escape fallback (no external runtime required).
escaped=$body
escaped=${escaped//\\/\\\\}
escaped=${escaped//\"/\\\"}
escaped=${escaped//$'\t'/\\t}
escaped=${escaped//$'\r'/\\r}
escaped=${escaped//$'\n'/\\n}

printf '{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"%s"}}\n' "$escaped"
