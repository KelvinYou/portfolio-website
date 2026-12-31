# Design System

Paths in this document are relative to the repository root.

## Personal mascot

The homepage uses the cartoon technology human as a decorative companion. Export
only finished transparent WebP assets to `public/images/tech-human/v2/`; preserve
intrinsic proportions, responsive sizes and empty decorative alt text. Each pose
sits in a 768 px square with the feet at y = 720. A new art set goes in a new
version folder (`v3/`, …) so cached optimizer and CDN copies cannot serve the
old poses.

The v2 set (2026-12) is a young-adult restyle: matte black techwear with cyan and
violet emissive piping and a HUD visor. It was generated with Codex image
generation from the v1 poses, using `work` as the style reference for the rest.

- **Homepage lead (2026-12-31):** `HomeIntro` (claim, then three expandable figures from `data.ts` with scope and method; on narrow screens these appear between identity and contact details) and `WorkDemo` (current role; `components/home/work-demo/`, three tabs framing the working mocks in `public/demos/work/`, extracted from the owner's interview pages; generic scenarios with made-up data, no screenshots; light in both themes) open the right column. The payroll demo uses `payroll.js` and `payroll.css` for proportional department flows, tap and keyboard selection, and matching table highlights. Their copy lives in `messages/*.json` under `home.intro` and `home.work`; update it with `data.ts`.
- **Hero (2026-12-30):** the release gate diagram (`GateCard`) leads the right column and the mascot stands on it at 150–200 px. The diagram links to its design page.
- **Page pattern:** existing two-column introduction and single-column contact.
- **Reused components/assets:** hero terminal, buttons, MailComposer, theme tokens,
  Framer Motion and the owner's finished human mascot WebPs.
- **New design decisions:** code-first interaction refinement within the existing
  layout; short pose crossfades and a bounded spring response to fine-pointer
  movement, without continuous ambient animation or extra controls.

`InteractiveMascot` owns decorative pose rendering and fine-pointer movement.
The parent section owns the interaction state: project-link hover/focus presents
with `point`, resume-link hover/focus selects `think`, and the default is `work`.
Contact uses `wave`, then `celebrate` while the mail composer is hovered or
contains keyboard focus. Moving focus between its controls must retain that state.
Mouse hover must not replace normal link, keyboard or touch behavior.

Pose images share a fixed square frame to prevent layout shifts. Keep the default
pose until a requested image has loaded. Only hero poses load eagerly; contact
poses load lazily. Reduced-motion disables both the pointer response and pose
transitions; state changes remain visible. Touch pointers do not trigger hover
tracking. The terminal remains readable HTML and is stationary.

The design references the repository's installed `frontend-design` skill and the
[Vercel web-animation-design guide](https://github.com/vercel-labs/open-agents/blob/main/.agents/skills/web-animation-design/SKILL.md).
The source photograph and generation records stay private. These are animated
compositions of static images, not rigged or independently moving facial features.

## Cinematic direction (site-wide)

The homepage is a dark, cinematic reel (adopted 2026-12, replacing the hairline
ledger); since 2026-12-10 the other public routes share it, except reading pages (see "Other routes" below). Both themes stay supported; light is a bright studio version of the same
layout. Owned by `src/components/cinematic/` and the `CINEMATIC LAYER` block in
`globals.css`.

- **Atmosphere:** `Atmosphere` wraps the homepage: two slow light pools
  (`--glow-a` cyan, `--glow-b` violet) and film grain, fixed behind the content.
- **Type:** poster-scale display headings in `.cine-title` (ink falling to slate);
  the surname and other single highlights in `.cine-accent-text` (cyan → violet).
  Apply gradient text per glyph when the glyphs are transformed.
- **Surfaces:** `.cine-glass` panels (blur, 1px top highlight, gradient hairline);
  pointer-lit with `.cine-spotlight` + `moveSpotlight`.
- **Chapters:** `UnifiedSectionHeader` takes `index` — it must match the header's
  section index (Home is 01).
- **Key art:** generated images live in `public/images/cinematic/` as compressed
  JPEG; project covers map by project `id` in `project-card.tsx`. The hero backdrop
  is a dark-theme-only CSS background so light readers never download it.
- **Experience chapters:** on `lg` a sticky `ChapterRail` rolls a poster-size
  start year to the role at the reading line and scrubs an accent spine down the
  career; each chapter jumps to its card. Roles are `.cine-glass` cards
  (`experience-entry.tsx`): clip-path opening, title rising a word at a time,
  measured numbers rolling up from zero, a tenure bar whose length is time served
  (internships dashed). Only the latest role's detail is open by default; every
  card has its own disclosure. Motion lives in `use-experience-motion.ts`; the
  active-chapter tracking runs under reduced motion too (it is information).

### Other routes

- **Reading pages do not animate (owner decision, 2026-12-30):** `/blog`, posts and `/architecture/*` have no entrances, parallax, hover movement, reading-progress bar or looping diagrams. It replaces the 2026-12-10 decision to animate the article body. `ReadingLayout` applies `.no-motion`, which stops CSS animation, baked SVG loops included. These pages also have no `Atmosphere`, gradient type or glass: see [Blog reading treatment](#blog-reading-treatment).
- **Atmosphere:** every other route wraps its content in `Atmosphere` (light pools,
  grain, `data-reveal` choreography); the 404 view draws `.cine-backdrop` itself.
- **/projects (2026-12-30):** uses the reading layout below: one band per kind, one
  `ProjectSummaryCard` per project. Every card opens with its proof in the same
  8:5 slot: a real capture when the project has a UI, else an `ExampleFigure`.
  No reel, key art or gradient numbers. `CapturePreview` opens the capture dialog
  (device switching, zoom, demo playback; no autoplay under reduced motion).
  Entries keep stable IDs. Captures keep their original colors in both themes.
- **404:** the three digits drop in and then drift; the middle one is hollow.
- **Assistant ("Signal Core", 2026-12-11):** `ChatCore` is the assistant's
  state as light: an orb in two counter-rotating rings that breathes when idle,
  spins while it reads and pulses while words stream. Borders carry a `.chat-beam`
  comet that speeds up while an answer is in flight; the dialog has an aurora,
  a fading grid and a header scan line. GSAP choreography lives in
  `chat/chat-motion.ts`: the panel irises open, the greeting rises a word at a
  time, user turns fly in from the right, answer cards deal in with a tilt and
  their outcomes roll up (`count-up.ts`). Each message enters once per page
  session, not again on reopen (or after a reload restores it).
- **Assistant launcher (2026-12-30):** one corner pill on every page (a 48px
  circle on phones): KY mark, label, shortcut (`⌘K` or `Ctrl K` by platform).
  No glow and no idle motion; the mark becomes a spinner only while an answer is
  in flight. Once a conversation exists it reads "Continue chat". The orb and
  beam belong to the dialog. Loops are CSS in `chat/chat.css`, which is unlayered:
  it must not set `position` (it would beat Tailwind utilities). Reduced motion
  stops every loop and skips the choreography.
- **LCP rule:** the largest above-the-fold text (lead paragraphs, watermarks)
  starts at full opacity and animates by transform only. An `opacity: 0` start
  waits for hydration and held mobile LCP at ~7 s. Keep stable LCP nodes outside
  a `Suspense` boundary that swaps its fallback on the client (`/blog`).

## Blog reading treatment

`/blog`, posts, `/projects` and `/architecture/*` share one layout, owned by
`src/components/layout/reading-layout.tsx`, `reading-grid.tsx`. Readability comes first here
(owner decision, 2026-12-30): solid type and surfaces, no light pools or grain.

- **Grid:** the navbar's container. From `xl`, a 13rem side column (contents,
  year or band label) and a main column; below it, one column. Text keeps a
  44rem measure and only interactive demos may use the full main column.
- **Palette:** the site tokens; reading pages have no colour override.
- **Light-ground artwork in dark mode:** `.article-illustration` and the framed
  demos in `public/demos/` flip lightness and keep hue with a CSS filter, so no
  white panel sits on the dark page. Raster images are only dimmed.
- **Type:** headings in one solid color, labels in sentence case, nothing under
  12px, and 14px for metadata.

Article headings use the body sans-serif face, and borders appear only where they
separate content.
Keep navigation secondary to the article or archive. The outline is disclosed on
request (on wide screens, a sticky rail in the side column). In-article images and diagrams
use the shared `ArticleFigure` frame rather than their own borders or
backgrounds, so bright illustrations and dark diagrams read as one visual
language. Article galleries expose labeled thumbnails and a “View all” overview
so visual minimalism does not hide available content; image controls stay outside
the artwork. Nothing on these pages animates (Cinematic direction → Other routes). [Blog system](blog.md) owns the interaction details.

### Styling
- **Framework:** Tailwind CSS v4 with CSS variables.
- **Class merging:** Always use `cn()` from `@/lib/utils` for conditional classes.
- **Design tokens:** Defined as CSS custom properties in `globals.css` `:root` and `.dark`.
- **Shadcn/ui:** Style `new-york`. Add new primitives via `npx shadcn@latest add <component>`.
- **Custom classes in globals.css:**
  - `.hero-heading` — Hero name, display scale
  - `.neo-card` — Bordered card surface (`BaseCard`)
  - `.glass-card` / `.smooth-interaction` — 404 view only
  - `.btn-bold-hover` — Primary-button hover state

### Fonts
- **Body:** Open Sans (`--font-body`), weights 400 / 600 / 700.
- **Display (h1–h6, `font-heading`):** Schibsted Grotesk (`--font-display`), variable 400–700, latin subset. It replaced Space Grotesk on 2026-12-30.
- **Chrome / data:** system monospace (`--font-mono`), for numbers, dates and code only.
- Both faces are self-hosted from `public/assets/fonts/` via `next/font/local` and
  declared in `src/app/fonts.ts`. Social cards need their own static TTFs.

### Colors (CSS Variables)
- Tokens live in `src/app/globals.css` (`:root` light, `.dark` dark). Reference them via
  Tailwind (`bg-background`, `text-foreground`, `text-subtle`); never hardcode hex.
- **Light:** background `#F8F8FC`. **Dark:** background `#131318` on every
  route (charcoal, not near-black, per Material dark-theme guidance; owner asked
  for one background 2026-12-30), cards `#1C1C23`, text accent `#6FDCE8`. Body text steps
  `foreground` → `muted-foreground` → `subtle` → `faint`; text on the page uses
  `subtle` or stronger (AA), `faint` is for separators only.
- **The accent is the mascot's cyan**, so it stays: it ties the site to the character.
  It is spent on two things only:
  - **The primary action** — the filled button in the hero and the mail composer
    (`bg-primary-ink text-background`): raw cyan in dark, deep teal `#056775` (6:1)
    in light, where neon cyan would read cheap and measures 1.33:1.
  - **Live state and data** — the section index fill, the current-role and
    availability dots, the "shipped to paying users" marker, selected chips — plus
    hover/focus rules. Text in the accent uses `--primary-ink`.
- **Cinematic exception:** the cinematic layer spends cyan and violet on light —
  glows, halos, gradient display type, eyebrow rules (see Cinematic direction).

### Animations
- **Libraries:** GSAP 3 owns homepage motion; register plugins
  only in `src/lib/gsap.ts` and gate motion with `gsap.matchMedia()` (`MOTION_OK` /
  `MOTION_REDUCED`). Framer Motion v12 owns disclosure; `MotionPreferences`
  (`src/components/layout/motion-preferences.tsx`) wraps the whole (main) layout with
  `MotionConfig reducedMotion="user"`. Do not branch rendered output on
  `useReducedMotion()` (it mismatches on hydration).
- **Homepage (2026-12-30):** two columns (identity and the one intro pinned on the left,
  Experience, Projects, Notes on the right; contact links live only in the left column,
  so the homepage footer drops its icons), no entrance or scroll
  motion, no mascot. The photo is the only picture of the owner. Projects are
  divided rows, text first, each with one figure cropped until its text is readable:
  full width under the lead project, on the right for the others (below the text in
  narrow columns). A project without a UI shows real output as HTML (`ReconFigure`).
  The current role has one figure, a general case-review flow (`CaseReviewFigure`),
  never employer screens. Internships are one line that opens.
- **Visibility guard:** reveals start hidden only on the client, only below the fold,
  and only under `MOTION_OK`; print CSS forces `[data-reveal]` visible. Reduced
  motion gets the finished page with no movement and no ambient loops.
- **Not allowed:** cursor-following elements that move content, and reveals on
  anything above the fold.

### Social cards
- `app/api/og` draws every link preview with the light tokens, the homepage portrait and
  `personalInfo` (name, title, lead). No mascot, key art, glow or gradient text, so a
  shared link looks like the page it opens.

### Header chrome
- **Order (desktop):** logo · Resume · Notes · Projects | language · theme.
- **Resume** fades in (opacity only, slot reserved) once the homepage intro's own Resume button
  scrolls away, so nothing beside it moves. Both buttons say "Resume", with a
  visually hidden "(PDF, opens in a new tab)".
- **Language and theme state their current value:** the locale code, and the glyph of
  the mode in force (moon when dark). The theme button is a "Dark theme" switch with
  `aria-pressed`. The language menu lists endonyms only, with a check on the current one.
- **Type:** sentence case in the body face; monospace only for section ordinals and
  the locale code.

### Icons
- **Library:** lucide-react (500+ icons).
- **Registry:** `src/components/icons.tsx` maps string keys to Lucide components.
- **Usage:** Import directly from `lucide-react` in components.

### Section Components Pattern
Every homepage section is a `section[id]` (the id feeds the header's section index)
with a `UnifiedSectionHeader` and plain, non-animated content:
```tsx
export function XxxSection() {
  return (
    <section id="xxx">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <UnifiedSectionHeader title={t("xxx_title")} subtitle={t("xxx_subtitle")} />
        <div className="max-w-5xl">{/* content */}</div>
      </div>
    </section>
  );
}
```
