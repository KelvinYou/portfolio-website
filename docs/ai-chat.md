# Ask-about-Kelvin assistant

A full-screen chat on every main-layout page that answers visitor questions
about Kelvin's experience, projects and writing, with answer cards rendered
from the site's own data. It runs at **zero cost** on the
Gemini API free tier, which needs no card.

## Pieces

| Part | Owner |
|---|---|
| One shared conversation + open state (wraps the main layout) | `src/components/chat/chat-provider.tsx` |
| Hero input + two starter questions (opens the overlay with the question sent) | `src/components/sections/hero-ask.tsx` |
| Floating launcher, ⌘K / Ctrl+K, lazy overlay mount | `src/components/chat/ask-kelvin.tsx` |
| Full-screen overlay (Radix dialog: focus trap, Esc, scroll lock) | `src/components/chat/chat-overlay.tsx` |
| Messages, follow-up chips | `src/components/chat/chat-message.tsx` |
| Answer cards: project, role, reading list, skill depth, contact action | `chat-cards.tsx`, `chat-record-cards.tsx` in `src/components/chat/` |
| Opening screen, composer | `chat-empty-state.tsx`, `chat-composer.tsx` in `src/components/chat/` |
| Endpoint (`POST /api/chat`, streams UI messages) | `src/app/api/chat/route.ts` |
| The `answer` tool, id enums, card resolution | `src/lib/chat/tools.ts` (shapes in `card-types.ts`) |
| Grounding prompt | `src/lib/chat/context.ts` |
| Per-IP / per-instance throttle | `src/lib/chat/rate-limit.ts` |
| Tool-calling eval (manual) | `scripts/chat-eval.ts` |
| UI strings (en / zh / ms) | `chat` namespace in `src/messages/*.json` |

Stack: AI SDK (`ai`, `@ai-sdk/react`, `@ai-sdk/google`), model
`gemini-flash-lite-latest`. The alias tracks the newest Flash-Lite, the tier
with the largest free daily allowance.

## Grounding

The model sees only `src/constants/data.ts` (profile without phone, roles,
projects, education, certifications, skills with their depth) and blog
**frontmatter** (title, description, tags, URL). That is about 9k tokens per
request. Post bodies are excluded: all of them together are about 75k tokens,
which would use up the free quota far faster. The prompt is built once per
instance. Blog files are traced into the function via
`outputFileTracingIncludes` in `next.config.ts`.

Content changes need no chat changes. Update `data.ts` or a post and redeploy.
Project and role `id`s feed the tool's enums, so treat them as stable slugs.

## Answers are one forced tool call

Every reply is a single `answer` tool call (`toolChoice` forces it,
`stopWhen: isStepCount(1)` keeps it to one model call):

- The model writes `text` (at most two sentences) and 1–2 `followUps`, and
  picks ids: `projects`, `roles`, `posts`, `skillLayer`, `contact`.
- The ids are enums built from `data.ts` and the blog, so the SDK rejects a
  record that does not exist.
- `execute` copies every card value — claims, measured results, dates,
  links — from the data. **The model never writes a number or a link a card
  shows.**
- The client renders at most 3 cards (projects → roles → posts → skills) and
  drops posts already linked from a card. A contact intent is a one-line action
  that expands into the mail composer, not a card.
- History goes back to the model as text: each earlier answer's text plus a
  `[shown: project personal-os, …]` marker, rebuilt server-side only from ids
  that pass the same schema.

Why forced and not one tool per card: in single-step mode Flash-Lite called the
card tools but wrote no text and no follow-ups in 12 of 15 eval answers. The
design and the eval history are in
[design/ai-chat-generative-ui.md](design/ai-chat-generative-ui.md).

## Eval

`node scripts/chat-eval.ts [baseUrl] [--out results.json]` sends 15 fixed
questions and checks the expected card and id per question, plus text,
follow-up and bracket-label rates. Each run spends 15 free-tier requests, so it
is manual, not CI. Pass bar: 12/15. Last run (2026-11-29, local):

| Cards correct | Text | Follow-ups | Bracket labels | Avg latency |
|---|---|---|---|---|
| 15/15 | 15/15 | 14/15 | 0 | ~1.2 s |

## Free-only setup

1. Create a key at [Google AI Studio](https://aistudio.google.com/apikey). No
   card is needed. **Do not enable billing** on its Google Cloud project; with
   billing off, the project stays on the free tier.
2. Add `GOOGLE_GENERATIVE_AI_API_KEY` to the Vercel project (Production +
   Preview), and to `.env` / `.env.local` for local testing.
3. Check the per-model free limits on AI Studio's rate-limit page. Google
   changes them, and they apply per project.

When the free quota runs out, Gemini returns `429` and nothing is billed. The
widget then shows "assistant unavailable" with a WhatsApp link
(`wa.me/` + `personalInfo.contact.phone`) until the quota resets. The link
pre-fills a short greeting plus the visitor's last question.

Free-tier prompts may be used by Google to improve its products. The grounding
data is already public, and the widget asks visitors not to share personal
data.

## Abuse limits

- 10 requests per IP per 10 minutes, 40 per day; 400 per server instance per
  day. These limits are in memory, so they are best-effort per instance; the
  free quota is the hard ceiling.
- Last user message ≤ 500 characters; history trimmed to 8 turns and ≤ 6,000
  characters; client tool parts are reduced to validated `[shown: …]` markers;
  ≤ 500 output tokens.
- The prompt refuses off-topic requests and prompt-injection attempts.
  This is the model's own behavior, not a guarantee.
