#!/usr/bin/env bash
# Membuat issue ronde 2 (Project Review). Butuh GitHub CLI (gh auth login).
set -e
for f in issues/round2/*.md; do
  title=$(head -1 "$f" | sed 's/^# //')
  label=bug; case "$title" in "[Feature]"*) label=enhancement;; esac
  gh issue create --title "$title" --body "$(tail -n +3 "$f")" --label "$label"
done
