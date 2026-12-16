#!/usr/bin/env bash
# Membuat semua issue di repo GitHub aktif. Butuh GitHub CLI: https://cli.github.com (gh auth login)
set -e
for f in issues/*.md; do
  title=$(head -1 "$f" | sed 's/^# //')
  label=bug; case "$title" in "[Enhancement]"*) label=enhancement;; esac
  gh issue create --title "$title" --body "$(tail -n +3 "$f")" --label "$label"
done
