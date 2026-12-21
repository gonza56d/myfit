#!/bin/bash
# SessionStart hook: surface the vault's "Now" section and uncommitted vault
# changes so every session starts oriented.
VAULT="${MYFIT_VAULT:-/Users/gonza56d/code/personal/myfit-obsidian}"
[ -f "$VAULT/Home.md" ] || exit 0
now=$(sed -n '/^## 🚧 Now/,/^## /p' "$VAULT/Home.md" | sed '1d;$d' | sed '/^$/d' | head -20)
dirty=$(git -C "$VAULT" status --porcelain 2>/dev/null | head -5)
ctx="[myfit vault — $VAULT] Now (in flight):
${now:-"(empty)"}"
[ -n "$dirty" ] && ctx="$ctx

Vault has uncommitted changes — commit them (git -C $VAULT add -A && git -C $VAULT commit -m 'vault: <what>'):
$dirty"
jq -cn --arg c "$ctx" '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:$c}}'
exit 0
