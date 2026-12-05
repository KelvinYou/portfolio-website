#!/usr/bin/env bash
# Tag the current main commit with its UTC release date and publish a GitHub
# Release. Run by the `release` job in .github/workflows/ci.yml after every
# check has passed on a push to main; rules live in docs/release.md.
#
#   DRY_RUN=1 scripts/release-tag.sh   # print the tag, title and notes only
#
# Tag: vYYYY.MM.DD, then vYYYY.MM.DD.2, .3 ... for later releases that day.
# Skipped when HEAD already carries a release tag, or when a line of the head
# commit message is exactly "[skip release]" (a mention inside prose does not count).
set -euo pipefail

if [ -n "$(git tag --points-at HEAD --list 'v[0-9]*')" ]; then
  echo "HEAD is already released as $(git tag --points-at HEAD --list 'v[0-9]*' | head -1)"
  exit 0
fi
if git log -1 --format=%B | grep -qxF '[skip release]'; then
  echo "Head commit asks to skip the release"
  exit 0
fi

previous=$(git describe --tags --abbrev=0 --match 'v[0-9]*' 2>/dev/null || true)

day=$(date -u +%Y.%m.%d)
tag="v${day}"
n=2
while git rev-parse -q --verify "refs/tags/${tag}" >/dev/null; do
  tag="v${day}.${n}"
  n=$((n + 1))
done

range=${previous:+${previous}..}HEAD

# Title: the newest feature in the release, else the head commit. A merge
# commit's subject is "Merge pull request #N from ..."; its body's first line is
# the pull request title, which describes the release better.
subject=$(git log --no-merges --format=%s "$range" | grep -m1 -E '^feat(\(|:|!)' || true)
if [ -z "$subject" ]; then
  subject=$(git log -1 --format=%s)
  case "$subject" in
    "Merge pull request"*) subject=$(git log -1 --format=%b | sed -n '/[^[:space:]]/{p;q;}') ;;
  esac
fi
title="$(date -u +%Y-%m-%d) · ${subject}"

notes=$(mktemp)
if [ -n "$previous" ]; then
  git log --no-merges --format='- %s (%h)' "${previous}..HEAD" > "$notes"
  printf '\n**Since:** %s\n' "$previous" >> "$notes"
else
  git log --no-merges --format='- %s (%h)' -n 50 > "$notes"
fi

if [ "${DRY_RUN:-}" = "1" ]; then
  echo "tag:   ${tag}"
  echo "title: ${title}"
  echo "notes:"
  cat "$notes"
  exit 0
fi

git tag -a "$tag" -m "$subject"
git push origin "refs/tags/${tag}"
gh release create "$tag" --verify-tag --title "$title" --notes-file "$notes"
echo "Released ${tag}"
