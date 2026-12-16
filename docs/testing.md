# Tests

| Layer | Command | Where | In CI |
|---|---|---|---|
| Unit (Vitest) | `npm test` | `src/**/*.test.ts` | yes |
| End-to-end (Playwright) | `npm run test:e2e` | `e2e/` | yes, against the production build, without the gallery spec |
| Model eval | `node scripts/chat-eval.ts` | `scripts/` | no: it spends free-tier quota ([AI chat](ai-chat.md#eval)) |

The unit tests pin the chat's trust boundary:
- `resolveAnswer` copies every card value from `data.ts`.
- `safeAnswerInput` rejects unknown ids and over-long fields.
- History markers are built only from validated ids.
- The limiter's windows and daily reset behave as specified.
- Every blog slug that a project or role links to exists.

## End-to-end tests

`npm run test:e2e` runs the Playwright suite in `e2e/` against a dev server on
`:3000`. It reuses a running server, or starts `npm run dev` if none is up.
Point it at a deployment with `E2E_BASE_URL=https://… npm run test:e2e`.

It uses the system Chrome channel, so no browser download is needed. The HTML
report lands in `playwright-report/`, and traces and screenshots in
`test-results/`. Both folders are git-ignored.

### What it covers

| Spec | Covers |
|---|---|
| `home.spec.ts` | Hero offers each action once; header Resume and launcher stay hidden and inert until the hero scrolls away; section order; `/resume` serves a PDF |
| `chat.spec.ts` | Hero question opens the overlay; card values equal `data.ts`; follow-up sends history; contact action → composer; card links navigate and close; 3-card cap; duplicate-post drop; Esc / ⌘K keep the conversation; 429 → WhatsApp fallback |
| `site.spec.ts` | Theme toggle persists across reload; language menu (endonyms, `/zh`, `lang`); projects page lists every project; blog Start here, search, Key points, sticky contents rail, figure frames |
| `projects.spec.ts` | Reel keyboard navigation, archive jumps, reduced-motion demo, device preview, zoom and focus return |
| `mobile.spec.ts` | Pixel 7: hero input above the fold, full-screen chat, menu-sheet language switch, collapsible contents |
| `a11y.spec.ts` | axe (WCAG 2.1 AA) on every page type in both themes, plus the open chat. Fails on serious or critical violations |
| `gallery.spec.ts` | Not assertions: screenshots of every page, both themes and both viewports, in `test-results/gallery/`, for design review |

### The chat is mocked, not faked

`e2e/support/chat.ts` answers `/api/chat` with a UI message stream. Each
`answer` output in that stream comes from the server's real `resolveAnswer()`,
so the browser renders exactly what production would for that tool input. Only
the model's choice is scripted. These runs are deterministic and spend no
free-tier quota.

The model itself is graded separately by `scripts/chat-eval.ts`
([AI chat](ai-chat.md#eval)). One opt-in browser test sends a real request:

```sh
LIVE_CHAT=1 npx playwright test -g "live model"
```
