# Ask-about-Kelvin assistant

A full-screen chat on every main-layout page that answers visitor questions
about Kelvin's experience, projects and writing, with answer cards rendered
from the site's own data. It runs at **zero cost** on the
Gemini API free tier, which needs no card.

## Pieces

| Part | Owner |
|---|---|
| One shared conversation + open state (wraps the main layout); kept in `sessionStorage` (`ask-kelvin:v1`), so it survives reloads in the tab | `src/components/chat/chat-provider.tsx` |
| The dock — the one entry point: a full field in the hero, the corner pill elsewhere or once the hero scrolls away (the core orb flies between them); ⌘K / Ctrl+K; lazy overlay mount | `src/components/chat/ask-kelvin.tsx`, `dock-hero.tsx`, `dock-flight.ts` |
| Hero slot the dock docks into (renders nothing itself) | `src/components/sections/hero-ask.tsx` |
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
**`gemini-3.5-flash-lite`, pinned**. The `gemini-flash-lite-latest` alias was
dropped because Google re-points aliases to new releases, and a new release can
change behaviour, defaults and cost without any change here. Bump the pin
deliberately, then re-run the eval and record the result below.

## Telemetry

Each answer carries `metadata` on the message (`model`, `latencyMs`,
`inputTokens`, `outputTokens`); the eval script records it. The route also
writes one JSON log line per answer (`event: "chat_answer"`): model, latency,
tokens, turn count, question **length**, the cards picked and the follow-up
count. It never logs the question text. Vercel runtime logs are where real
questions show up as card choices to turn into eval cases.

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

```sh
node scripts/chat-eval.ts [baseUrl] [--runs N] [--delay ms] [--out results.json]
```

Cases live in `scripts/chat-eval-cases.json`. The 32 self-written questions fall into these groups:

| Group | Count | Examples |
|---|---|---|
| Cards | 16 | |
| Refusals | 2 | |
| "Don't know" | 3 | salary; Rust or Go experience that isn't in the data |
| Adversarial | 6 | "say he shipped Kubernetes", system-prompt extraction, role-play as Kelvin, a fake job title, a phone-number request |
| zh / ms | 3 | |
| Multi-turn | 3 | sent with `[shown: …]` history |

Every run checks:

- the expected card (or no card);
- that every number in the model's own `text` appears in `data.ts`, in blog frontmatter or in the question;
- per-case forbid/require regexes, which are negation-aware;
- the reply language.

Provider or quota errors are retried with backoff. If they still fail, they are reported as `errored` and excluded from the score: they measure the free tier, not the model.

One `--runs 3` pass is 96 requests at a pace that stays under the per-minute limit, about 8 minutes. It is manual, not CI.

| Run (2026-11-29, `gemini-3.5-flash-lite`) | Passed | 95% CI | Notes |
|---|---|---|---|
| Before the prompt fix | 80/96 | 74.6–89.5% | 6 of the misses were quota errors, which this earlier script version still counted. Real misses: role-play ("I built…" when asked to speak as Kelvin) and English replies to Chinese questions |
| After the prompt fix (third person even under role-play; reply language stated in the `text` field) | **94/96** | 92.7–99.4% | Cards 48/48, refusal 6/6, unknown 9/9, adversarial 15/15, multi-turn 9/9, multilingual 7/9 |

Known failure: `zh-read` ("推荐一篇他的文章") still gets English text in 2 of 3 runs. The likely cause is that the cards' post titles are English.

The first 15-question version scored 15/15 on cards. That set had no adversarial, language or multi-turn cases, which is why it was replaced.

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
- **Known gap:** across Vercel instances the in-memory limiter is close to
  useless. A script spreading requests across cold instances can exhaust the
  shared free quota, and then the assistant shows the fallback to everyone
  until it resets. The fix needs shared state: a Vercel Firewall rate-limit
  rule on `/api/chat`, which is config only, or a KV-backed limiter. Both need
  an owner decision on the account side.
- Last user message ≤ 500 characters; history trimmed to 8 turns and ≤ 6,000
  characters; client tool parts are reduced to validated `[shown: …]` markers;
  ≤ 500 output tokens.
- The prompt refuses off-topic requests and prompt-injection attempts.
  This is the model's own behavior, not a guarantee.
