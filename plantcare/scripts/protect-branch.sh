#!/usr/bin/env bash
# Mengaktifkan proteksi branch v1.0: merge hanya boleh bila job CI hijau.
# Jalankan di folder repo setelah `gh auth login`. (Repo privat gratis mungkin tidak mendukung fitur ini.)
set -e
gh api -X PUT "repos/{owner}/{repo}/branches/v1.0/protection" --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["Lint, unit test & build", "E2E (Playwright)"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null
}
JSON
echo "Proteksi branch v1.0 aktif."
