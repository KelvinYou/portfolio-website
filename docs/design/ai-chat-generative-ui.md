# Ask-about-Kelvin: Generative UI Answers — Technical Design

**Author:** Kelvin You **Status:** Implemented (2026-11-29; see §10 for deviations) **Last updated:** 2026-11-29
**Reviewers:** Kelvin You

## 1. Context

The assistant currently restates structured facts from `src/constants/data.ts` as markdown prose, and the UI recovers citations from that prose with a regex. On 2026-11-29 a single local test question produced three defects:

- Bare bracketed labels such as `[dtcpay]` and `[Multi-Agent Stock Analysis]`, although the prompt forbids them.
- A nested link, `[Multi-Agent Stock Analysis, [Why My AI…](url)]`, which `extractSources` turned into a garbled source chip.
- A three-paragraph answer against the prompt's "2–5 sentences" rule, which needed several scrolls in the 400px panel.

The assistant is the site's main live demonstration of the "AI-native engineer" positioning, so visible grounding failures there undercut the whole pitch. The driver for this design is to **stop asking the model to restate facts**. The model will choose *which* facts to show; `data.ts` will supply them, and the UI will render them as components. A secondary driver is that answer cards need more width than the corner panel provides.

**Out of scope:** changing the model provider or tier, adding post bodies to the context, chat persistence or shareable transcripts, analytics, and `?ask=` deep links (see Open Questions).

## 2. Scope

| # | Function | Change | Surface |
|---|---|---|---|
| 1 | Answer rendering: tool parts become cards | New | Frontend |
| 2 | Display tools on `POST /api/chat` | New | Backend |
| 3 | Stable `id` on `Project` and `Experience` | Modify | Data + types |
| 4 | Source chips built from tool outputs; regex `extractSources` removed | Modify / Remove | Frontend |
| 5 | Chat surface: full-screen overlay replaces the 400px corner panel | Modify | Frontend |
| 6 | Hero inline input replaces the terminal card | Modify | Frontend |
| 7 | Follow-up suggestions after each answer | New | Backend + Frontend |
| 8 | Screen-reader announcements: `aria-live` scoped to completed answers | Modify | Frontend |
| 9 | Prompt rules rewritten for tool use | Modify | Backend |

## 3. Current Architecture

```text
Corner launcher / hero link ──OPEN_CHAT_EVENT──→ AskKelvin (400px panel, useChat)
                                                     │  POST /api/chat (text parts only)
                                                     ↓
                                       streamText(gemini-flash-lite-latest,
                                                  RULES + data.ts JSON, ~9k tokens)
                                                     │  text stream
                                                     ↓
                                     ChatMessage → ReactMarkdown + extractSources(regex)
```

**Current limitations**
- Every fact the visitor sees comes from model output, so a wrong number or a malformed link reaches the screen unchecked.
- `extractSources` (`src/components/chat/chat-sources.tsx:6`) depends on the model producing well-formed markdown links. Flash-Lite does not reliably do this.
- `Project` and `Experience` have no identifier. Titles are not unique: two roles are both titled "Frontend Engineer".
- `aria-live="polite"` covers the whole scroll container (`ask-kelvin.tsx:183`), so screen readers announce partial streaming tokens.

## 4. Proposed Architecture

```text
Hero input [NEW] ─┐                            Corner launcher [MODIFIED: opens overlay]
                  └──→ ChatProvider [NEW] ←──────┘
                       (one shared Chat instance in (main)/layout)
                              │
                       ChatOverlay [MODIFIED from AskKelvin panel]
                              │  POST /api/chat  (request contract unchanged)
                              ↓
                 streamText + tools [NEW], stopWhen: stepCountIs(1)
                   showProject · showRole · showPosts · showSkills
                   startContact · suggestFollowUps
                   execute() looks up data.ts by enum id ──→ card payload
                              │  text parts + tool-* parts
                              ↓
          ChatMessage [MODIFIED] → part registry [NEW]
            text → markdown │ tool-showProject → ProjectCard │ … │ unknown → ignored
          Sources [MODIFIED] = URLs taken from tool outputs, not parsed from prose
```

> The model decides what to show, and `data.ts` supplies every fact that appears in a card, so card numbers and links cannot be invented or malformed.

| Component | Change | Reason |
|---|---|---|
| `src/app/api/chat/route.ts` | Add `tools` with an `execute` per tool; pin a single step | Facts come from data rather than the model; request count stays at one per question |
| `src/lib/chat/tools.ts` | New: tool definitions, enum ids, card payload mappers | Keeps the route short and under the 300-line rule |
| `src/lib/chat/context.ts` | Rules rewritten; facts JSON includes the new ids | The model must know which ids exist and when to show a card |
| `src/constants/data.ts`, `src/types/index.ts` | Add `id: string` to `Project` and `Experience` | Stable enum values; editing a title must not break tools |
| `src/components/chat/*` | Part registry, card components, overlay, shared provider | Rendering, layout and the hero entry point |
| `chat-sources.tsx` | Remove `extractSources`; sources derived from tool outputs | Eliminates the garbled-chip class of bug |

## 5. API Changes

### Modified: `POST /api/chat` (response stream only)

The request body is unchanged: `{ messages: UIMessage[] }`. The response is still a UI message stream, but assistant messages can now contain typed tool parts in addition to text:

```json
{
  "type": "tool-showProject",
  "toolCallId": "call_1",
  "state": "output-available",
  "input": { "id": "multi-agent-stock-analysis" },
  "output": {
    "title": "Multi-Agent Stock Analysis",
    "kind": "system",
    "year": 2026,
    "claim": "Four analyst desks … argued through a debate stage …",
    "outcome": [
      { "value": "93%", "label": "hit@5 for hybrid RAG on a 30-query SEC filing eval" },
      { "value": "10/12", "label": "tickers still net-positive at 30 bps/side" }
    ],
    "links": { "github": "https://github.com/…" },
    "posts": [{ "title": "Why My AI Analysts Argue Before Giving an Answer", "url": "https://kelvinyou.vercel.app/blog/…" }]
  }
}
```

### Tool contract

All ids are `z.enum([...])`, built at module load from `data.ts` and blog frontmatter, so a malformed call cannot name a record that does not exist.

| Tool | Input | Output (from `data.ts`) | Renders |
|---|---|---|---|
| `showProject` | `{ id: ProjectId }` | title, kind, year, claim, ≤2 outcomes, links, ≤2 posts | `ProjectCard` |
| `showRole` | `{ id: RoleId }` | company, title, dates, description, top 3 responsibilities, ≤2 posts | `RoleCard` |
| `showPosts` | `{ slugs: PostSlug[] }` (max 3) | title, date, description, url | `PostList` |
| `showSkills` | `{ layer: SkillLayer }` | skills of that layer with literal `depth` | `SkillDepth` |
| `startContact` | `{ topic: "hiring" \| "freelance" \| "project" \| "hi" }` | topic only | the existing `MailComposer`, preset to that topic |
| `suggestFollowUps` | `{ questions: string[] }` (max 2, each ≤ 80 chars) | echoes input | Chips that call `ask()` |

`execute` is a synchronous lookup with no I/O. The client cannot supply tool parts: the route already strips every non-text part from incoming history (`route.ts:58`), and that stays true.

**Backward compatibility:** the endpoint has no consumer other than this widget, which ships in the same deploy. Messages already open in a tab from before the deploy are plain text and render as before.

## 6. Function Changes

**Function 1: answer rendering**
- **Current:** the whole answer is one markdown string.
- **Proposed:** `ChatMessage` iterates `message.parts` and maps each part type through a registry. Unknown types render nothing. The client renders at most 3 cards per answer.
- **Reason:** cards carry the facts, and the text shrinks to one or two framing sentences.

**Function 2: prompt rules**
- **Current:** "cite as markdown links", "keep answers short".
- **Proposed:** "When a project, role, post, skill layer or contact intent is relevant, call the matching tool instead of describing it. Write at most two sentences of your own. Do not repeat numbers or links that a card shows. End with `suggestFollowUps`." The existing scope, refusal and injection rules stay unchanged.
- **Reason:** brevity becomes the default path for the model, not a rule it has to remember.

**Function 3: history sent to the model**
- **Current:** only text parts are kept, so earlier cards disappear and a question like "tell me more about that project" has no referent.
- **Proposed:** while cleaning history on the server, replace each assistant tool part with a text marker, `[shown: project multi-agent-stock-analysis]`. Only ids that pass the enum check are written; anything else is dropped.
- **Reason:** the model keeps context about what it showed, and no client-controlled text is re-injected into the prompt.

**Function 4: chat surface and entry points**
- **Current:** a 400px panel in the bottom-right corner, opened from the launcher, ⌘K or the hero link.
- **Proposed:**
  - A centered full-screen overlay (`max-w-[720px]`, 100dvh on mobile).
  - The hero gets an inline input with 2–3 suggestion chips where the terminal card was. Submitting opens the overlay and sends the question.
  - The launcher and ⌘K open the same overlay.
- **Reason:** cards need width, and the hero entry point replaces the hero's least readable element (per the 2026-11-29 page review).

## 7. Trade-offs

**Decision A: how many model calls per question**

- **Option A1: single step.** Text and tool calls are emitted in one model call, and `execute` runs without a second call.
  - Pros: one request per question, the same quota cost as today.
  - Cons: the model cannot react to a tool result. Some answers may be a card with no framing text.
- **Option A2: two steps** (`stepCountIs(2)`).
  - Pros: the model writes its text after seeing the card data.
  - Cons: two requests per question, which halves the effective free quota.
- **Option A3: structured output.** One `Output.object` call with `{ answer, blocks: [{ type, id }] }`.
  - Pros: one call, and the schema is fully controlled.
  - Cons: text streams as partial JSON, and it is not the AI SDK's standard generative-UI path, so the code shows less.

**Recommendation:** A1. The tool output is data the model already has in its context, so it gains nothing by seeing it twice, and quota is the binding constraint. A card with no framing text is an acceptable answer. Fall back to A3 if the Flash-Lite eval in section 8 fails.

**Decision B: should a full-page chat replace the homepage?**

- **Option B1: chat as the landing page.**
  - Pros: maximum novelty.
  - Cons: a recruiter skimming for 15 seconds lands on an empty input box. Crawlers and link previews see nothing.
- **Option B2: keep the page, with the hero input expanding into an overlay.**
  - Pros: the content stays scannable, and the chat is one keystroke away.

**Recommendation:** B2.

## 8. Impact & Risks

**Impacted areas:**
- The homepage hero (layout changes: terminal card removed, input added).
- Every main-layout page (overlay replaces the panel; a provider is added to `(main)/layout.tsx`).
- `/api/chat`.
- `data.ts` consumers that read `Project` or `Experience`: homepage sections, the projects page, the resume PDF and the chat context. They gain a field; nothing is removed.

| Risk | Mitigation |
|---|---|
| Flash-Lite calls tools unreliably (skips them, or picks the wrong id) | Before building the UI, run a 15-question eval script. Pass bar: at least 12/15 call the expected tool with a valid id. Below that, switch to A3 or to `gemini-flash-latest` (smaller free quota) |
| Tool declarations increase prompt size | Measure input tokens before and after on the eval run, and record the number in `docs/ai-chat.md`. The enums are short (7 projects, 5 roles, 33 slugs) |
| The model writes bracket labels again in its own text | Its own text is limited to two sentences with no links. Cards carry the links. Markdown still renders whatever is left |
| Hero layout regresses on mobile | Check at 390px and 1440px, in both themes, before and after |
| Overlay traps focus badly or fights page scroll | Use the existing Radix `Dialog` primitive (`src/components/ui/dialog.tsx`) rather than a hand-rolled modal |
| New strings missing in zh/ms | Add every new key to `en.json`, `zh.json` and `ms.json` in the same change; typecheck catches missing keys |

**Regression scope:**
- Chat empty state.
- Streaming text.
- The 429/unavailable fallback to WhatsApp.
- ⌘K toggle.
- Esc to close.
- The hero CTAs.
- The resume PDF (it reads `experiences`).
- The projects page ledger (it reads `projects`).

### Error handling

| Scenario | Expected behaviour |
|---|---|
| Tool input fails enum validation (`tool-*` part with `state: "output-error"`) | Render nothing for that part. The text still shows. No error UI |
| Stream ends while a tool input is still streaming | Show a card skeleton while `state` is `input-streaming`; remove it if no output arrives |
| Model returns text only | Render as today. No cards and no sources row |
| More than 3 card calls in one answer | Render the first 3 |
| Quota exhausted / provider error | Existing behaviour: one "unavailable" line plus the WhatsApp link |
| Unknown part type (a future tool, or a reasoning part) | Ignored by the registry |

### Testing

The repo has no test runner, so the gate is `npm run typecheck`, `npm run lint`, `npm run build`, plus:

- `scripts/chat-eval.ts`: run by hand against the real endpoint. It sends a fixed question set and reports, per question, the tool called and whether the id was valid. It is not wired into CI, because each run spends free quota.
- A manual drive at desktop and mobile widths, with screenshots of the empty state, one card per tool, and the error fallback.

**Rollout:** a single Vercel deploy, checked on a preview URL first. Rollback is a revert; there is no data or state to migrate.

## 9. Open Questions

Resolved 2026-11-29: every question below was accepted as proposed.

1. **Ids:** add an explicit `id` field to `Project` and `Experience` in `data.ts`, or derive slugs from title/company at runtime? *(Proposal: explicit `id`. Titles collide, and a copy edit should not change an id.)*
2. **Eval pass bar:** is 12/15 the right threshold before committing to Flash-Lite with single-step tool calls? *(Proposal: yes. Below it, try A3 first, then a Flash model.)*
3. **Card coverage:** should `showProject` cover all 7 projects, including coursework, or only featured ones? *(Proposal: all. The card shows the honest "no measured result" state that the ledger already uses.)*
4. **Hero cleanup:** remove the hero's "Ask the AI" link and social icons in the same change, since the hero layout is being reworked anyway? *(Proposal: yes, as a separate commit in the same PR.)*
5. **Dependency:** `zod` is currently only a transitive dependency (4.2.0, via the AI SDK). Add it as a direct dependency, or use the SDK's `jsonSchema()` helper? *(Proposal: add `zod`.)*
6. **Deep links:** support a `?ask=<question>` URL that opens the overlay pre-filled? *(Proposal: defer. It invites links that burn quota.)*


## 10. Implementation notes (2026-11-29)

What shipped differs from §4–§6 in three places. Each change was driven by evidence from the eval or the browser:

1. **One forced `answer` tool instead of six display tools.**
   - With one tool per card plus `suggestFollowUps`, single-step Flash-Lite chose the right cards (14/15) but wrote no text and no follow-ups in 12 of 15 answers.
   - Moving the words into the tool (`reply`) only raised that to 3/15.
   - The shipped shape is a single `answer({ text, followUps, projects, roles, posts, skillLayer, contact })` call forced with `toolChoice`. It is still one model call, and ids are still enums.
   - Eval after the change: cards 15/15, text 15/15, follow-ups 14/15, bracket labels 0, about 1.2 s.
   - This is option A3 (structured output) delivered as a forced tool call, so it keeps the typed `tool-answer` UI part.
2. **No separate sources row.** Every card carries its own links, so a sources row would repeat them. `extractSources` and `chat-sources.tsx` were deleted rather than rewritten.
3. **The contact draft is an action, not a card.**
   - The model attached `contact` to answers that only mentioned work.
   - It now renders as a one-line "Draft an email" action outside the 3-card cap, which expands into `MailComposer`.
   - Posts already linked from a project or role card are dropped from the reading list.

Placement: the hero input sits in the left column, between the lead sentence and the CTAs, rather than in the terminal card's old slot under the mascot. On mobile, the old slot was below the fold.

---

## Frontend Design

### Component & state changes

| Component | Status | Owns |
|---|---|---|
| `ChatProvider` (`src/components/chat/chat-provider.tsx`) | New | One AI SDK `Chat` instance plus `open` state, placed in `(main)/layout.tsx` |
| `HeroAsk` (`src/components/sections/hero-ask.tsx`) | New | Local input value only. On submit it calls `open()` then `sendMessage()` from the provider |
| `ChatOverlay` (from `ask-kelvin.tsx`) | Modified | Layout and focus. Message state comes from the provider |
| `ChatMessage` | Modified | Iterates parts through `PART_RENDERERS` |
| `cards/project-card.tsx`, `role-card.tsx`, `post-list.tsx`, `skill-depth.tsx` | New | Stateless. Reuse `project-row` evidence styling and Skills markers |
| `ChatSources` | Modified | Takes `{label, href}[]` gathered from tool outputs |
| `HeroVisual` terminal block | Removed | n/a |

**Second source of truth?** No. The hero input and the overlay both read and write the single `Chat` instance in `ChatProvider`, and `OPEN_CHAT_EVENT` is replaced by the provider's `open()`.

### UI states

| State | Trigger | UI |
|---|---|---|
| Empty | No messages | Title, corpus caption, 3 suggestion chips |
| Submitted | `status === "submitted"` | Existing "reading…" shimmer |
| Streaming text | `streaming` plus text part | Text with caret |
| Card pending | Tool part `input-streaming` / `input-available` | Card-shaped skeleton |
| Card ready | Tool part `output-available` | Card |
| Card failed | Tool part `output-error` | Nothing |
| Unavailable | `error` | Existing line plus WhatsApp link |

### Accessibility & i18n

- The overlay is built on Radix `Dialog`, which provides a focus trap, Esc to close, focus restored to the trigger, and scroll lock.
- A visually hidden `aria-live="polite"` region announces only the final text of a completed answer (`status` changes to `ready`). The scroll container loses `aria-live`.
- Every card heading is a real heading element, and every link has discernible text.
- Reduced motion keeps the current behaviour: no slide-in, and instant scroll.
- New `chat` keys go into en/zh/ms: hero placeholder, follow-up label and card labels. Card *data* (titles, claims) is the English source text from `data.ts`, the same as the rest of the site.

### Performance

The overlay and the card components load with `next/dynamic` on first open, so the hero only ships the input. The cards reuse existing styles and add no new dependencies, except possibly `zod` (Open Question 5), which is already in the bundle through the AI SDK.
