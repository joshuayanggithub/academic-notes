#!/usr/bin/env bash
# academic-notes-latex (fork): pull the newest upstream release into the
# fork, rebuild, and install it into the vault.
#
#   scripts/fork-sync.sh "/path/to/Vault"     (or set ACADEMIC_NOTES_VAULT)
#
# Branches: `main` mirrors upstream main and is never edited; the fork's
# changes live on `latex-look`, which tracks upstream release tags.
set -euo pipefail
cd "$(dirname "$0")/.."
VAULT="${1:-${ACADEMIC_NOTES_VAULT:-}}"
[ -n "$VAULT" ] || { echo "usage: scripts/fork-sync.sh \"/path/to/Vault\"" >&2; exit 2; }

git remote get-url upstream >/dev/null 2>&1 || git remote add upstream https://github.com/kristal-boltinn/academic-notes.git
[ -z "$(git status --porcelain)" ] || { echo "Commit or stash your changes first." >&2; exit 1; }

git fetch --quiet upstream --tags
git push --quiet origin upstream/main:main      # keep the mirror branch current

latest="$(git tag -l '[0-9]*.[0-9]*.[0-9]*' | sort -V | tail -1)"
git checkout --quiet latex-look
if git merge-base --is-ancestor "$latest" HEAD; then
  echo "Already on upstream $latest."
else
  echo "Merging upstream release $latest ..."
  git merge --no-edit "$latest"
  git push --quiet origin latex-look
fi

git diff --quiet ORIG_HEAD HEAD -- package-lock.json 2>/dev/null || npm ci --no-audit --no-fund
[ -d node_modules ] || npm ci --no-audit --no-fund
node scripts/fork-install.mjs --vault "$VAULT"
echo "Restart Obsidian (or reload the plugin) to load $latest."
