# Ask-about-Kelvin assistant

A floating chat on every main-layout page that answers visitor questions about
Kelvin's experience, projects and writing. It runs at **zero cost** on the
Gemini API free tier, which needs no card.

## Pieces

| Part | Owner |
|---|---|
| Floating launcher + panel (⌘K / Ctrl+K; `OPEN_CHAT_EVENT` opens it from elsewhere, e.g. the hero) | `src/components/chat/ask-kelvin.tsx` |
| Opening screen, answers + source chips, composer | `chat-empty-state.tsx`, `chat-message.tsx`, `chat-sources.tsx`, `chat-composer.tsx` in `src/components/chat/` |
| Endpoint (`POST /api/chat`, streams UI messages) | `src/app/api/chat/route.ts` |
| Grounding prompt | `src/lib/chat/context.ts` |
| Per-IP / per-instance throttle | `src/lib/chat/rate-limit.ts` |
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
  characters; text parts only; ≤ 500 output tokens.
- The prompt refuses off-topic requests and prompt-injection attempts.
  This is the model's own behavior, not a guarantee.
