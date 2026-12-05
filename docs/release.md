# Version Control and Release

How changes reach production. Vercel builds every push through its GitHub integration; this document owns the branching, gating and tagging rules.

## Branching

Trunk-based on `main`, with the route chosen by risk:

| Change | Route |
|---|---|
| `content(...)`: blog posts, profile copy, project data | Commit straight to `main` |
| Layout, routing, dependencies, resume PDF rendering, config | Short-lived branch → check the Vercel preview URL → merge to `main` → delete the branch |

Commit messages follow Conventional Commits (`feat`, `fix`, `content`, `refactor`, `chore`, `docs`), written in English. Delete merged branches on the remote; long-lived side branches are not kept.

## Production gate

Every push runs `.github/workflows/ci.yml` (typecheck, lint with `--max-warnings 0`, build). Vercel Deployment Checks require the `Typecheck, lint, build` check, so a production deployment gets its domain only after CI passes. **Force Promote** on the Vercel deployment page is the emergency bypass.

Rollback uses Vercel's deployment history (`vercel rollback <deployment>`), not git reverts. A rollback turns off auto-assignment; run `vercel promote` on a good deployment to resume.

## Versions and tags

The site is not a library, so it has no semantic version. `package.json` `version` is pinned at `0.0.0` so it never looks like one; production is whatever `main` holds, and Vercel's deployment history is the rollback record.

### Release tags (automatic)

Every push or merge to `main` that passes CI is tagged and released automatically: the `Tag release` job in `.github/workflows/ci.yml` runs `scripts/release-tag.sh` after `Typecheck, lint, build` succeeds, so only commits that passed every check are tagged.

- Tag: the UTC release date, `vYYYY.MM.DD`; a later release that day gets `vYYYY.MM.DD.2`, `.3`, …
- GitHub Release title: `YYYY-MM-DD · <newest feat commit in the release>`, or the head commit (the pull request title for a merge commit) when there is none.
- Notes: the non-merge commits since the previous `v*` tag.
- Skipped when the commit is already tagged, or when a line of the head commit message is exactly `[skip release]`.

`DRY_RUN=1 scripts/release-tag.sh` prints the tag, title and notes the next release would get. Do not create `v*` tags by hand; a manual tag on the head commit makes the job skip that release.

### Resume tags

Tag the commit whose resume is sent in each application round, so the exact wording an employer saw can be recovered later:

```bash
git tag -a resume-YYYY-MM -m "Resume sent to <round or role>"
git push origin resume-YYYY-MM
```

Use a suffix (`resume-2026-11b`) when more than one round happens in a month. Check out the tag to compare a past resume with the current one.
