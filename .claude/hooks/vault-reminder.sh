#!/bin/bash
# PostToolUse(Bash) hook: after `git push` / `gh pr create` in this repo,
# remind Claude to update the myfit-obsidian vault (see CLAUDE.md).
VAULT="${MYFIT_VAULT:-/Users/gonza56d/code/personal/myfit-obsidian}"
input=$(cat)
cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // empty')
case "$cmd" in
  *myfit-obsidian*) exit 0 ;;  # the vault's own git ops must not re-trigger
esac
if printf '%s' "$cmd" | grep -qE 'git push|gh pr create'; then
  ctx="[vault reminder] Commits were just pushed or a PR was created. Per CLAUDE.md, update the project vault at $VAULT NOW: create/update the Deliveries/ note for this work (what shipped, decisions, gotchas, pending), write a Decisions/ note for any reusable decision taken in this session, refresh Home.md (Now + Recent activity + Decisions index), then commit the vault: git -C $VAULT add -A && git -C $VAULT commit -m 'vault: <what>'. Push the vault only if it has a remote. Skip only if the vault was already updated for this exact push."
  jq -cn --arg c "$ctx" '{hookSpecificOutput:{hookEventName:"PostToolUse",additionalContext:$c}}'
fi
exit 0
