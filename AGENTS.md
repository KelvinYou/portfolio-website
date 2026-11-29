# Portfolio Website — Agent Instructions

This file owns shared agent instructions. `CLAUDE.md` links here; maintain one copy.

## Read order

1. Read [docs/INDEX.md](docs/INDEX.md) and select the documents relevant to the task.
2. Read those documents before editing their area; detailed conventions apply there.
3. Use the owning source files for current behavior, dependencies and content.

## Project

Personal portfolio for Kelvin You. Next.js App Router, React, TypeScript and Tailwind CSS; deployed on Vercel. Product scope remains in [REQUIREMENTS.md](REQUIREMENTS.md).

## Critical rules

- Never touch `.env` files without explicit permission.
- Never mock data outside tests. Portfolio data belongs in `src/constants/data.ts`.
- Keep new files under 300 lines; split modules when necessary.
- Follow existing patterns and keep changes within the requested scope.
- Before starting a dev server, stop existing project dev servers.
- After application changes, start the dev server for user testing. Documentation-only changes need no server.

## Enhancement requests

Before building a feature or UX change:

1. **Outcome.** Restate in one line who it is for and what they can do afterwards. For a taste judgement ("ugly", "feels off", "more modern"), ask for a reference — a screenshot, link or existing screen to match — unless one was given.
2. **Constraints.** Confirm the ones this request depends on; do not carry values over from earlier requests or assume them from this file. Typical dimensions: cost (free tier, paid, card required), visibility (public or private repo and data), target environment (local, preview, production), devices and network, third-party providers. Ask only about unknowns that would change the implementation.
3. **Done check.** Name the observable behaviour and the check that proves it before starting. Verify multi-user or realtime behaviour with at least two independent clients. Verify production-only paths (build, serverless limits, caching) in a production build or preview, or report them as unverified.
4. **Focus.** If the change does not serve the product's stated goal ([REQUIREMENTS.md](REQUIREMENTS.md)), say so and ask before spending effort on it.
5. **Batches.** When several items are approved together ("do all"), implement, verify and commit each as its own slice.

A completion claim cites the checks run and their results.

## Commands

Run from the repository root; [package.json](package.json) owns the command definitions.

- `npm run dev` — development server.
- `npm run typecheck` — TypeScript validation.
- `npm run lint` — ESLint.
- `npm run build` — production build.
- `npm run build:analytics` — bundle analysis.

## Documentation ownership

Keep detailed architecture, development, design and content guidance under `docs/`, indexed by [docs/INDEX.md](docs/INDEX.md). Update the owning document when behavior changes; do not copy its body into this file. Add plans or decisions only when there is material work to record.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
