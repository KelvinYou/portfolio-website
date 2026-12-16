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
ledger); since 2026-12-10 every public route shares it (see "Other routes" below). Both themes stay supported; light is a bright studio version of the same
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
- **Projects reel:** on `lg` with motion allowed, the card viewport pins and scroll
  drives the cards sideways; otherwise a native snap scroller (desktop) or a stack.

### Other routes

- **Page opening:** `CinematicPageHeader` (`src/components/cinematic/page-header.tsx`)
  — pulsing eyebrow, per-letter masked title (first glyph in the accent), a giant
  hollow `.cine-outline` watermark word, a light rule, intro and mono stats; scroll
  pulls the title back. Used by `/blog`.
- **Atmosphere:** every route wraps its content in `Atmosphere` (light pools,
  grain, `data-reveal` choreography); the 404 view draws `.cine-backdrop` itself.
- **/projects** (`src/components/projects/`): `ProjectReel` opens with the
  projects that have key art in `COVERS`. Thumbnails, arrows, keyboard and
  horizontal swipes select a project. The reel holds until the reader acts.
  `use-reel-motion.ts` handles the opening pullback, scroll drift and cuts.
  Project details jump to stable IDs in the complete, grouped archive. Its
  systems and products alternate sticky captures or illustrations with outcomes,
  links and write-ups. Coursework stays in a grid. `use-projects-motion.ts`
  owns archive entrances. `CapturePreview` shares one dialog implementation
  between the reel and archive, with device switching, zoom and demo playback.
  Reduced motion keeps manual selection and skips animation and autoplay.
  In light mode, the reel continues the page background. The light treatment
  in `screening.module.css` applies to illustrations and their thumbnails only.
  Keep recorded screenshots and video in their original colors in both themes.
- **Lists:** writing rows are `.cine-row` + `.cine-spotlight` — lit
  glass and a gradient edge under the pointer, a small lean-in on fine pointers.
  `/blog` sets each year as a sticky hollow numeral beside its posts on `lg`, and
  "Start here" as lit glass cards.
- **Articles:** a reading-progress light (`.cine-progress`, runs under reduced
  motion too — it is information), title rising a word at a time, a clip-path
  cover reveal with scroll parallax. The body animates too (owner decision,
  2026-12-10, replacing "the body never animates"): each top-level MDX block
  enters once as it scrolls in — paragraphs rise, list items and table rows
  stagger, headings wipe in, blockquotes slide in with a lit rule, figures open
  from a clipped frame while diagram strokes draw (solid strokes only; dashed
  ones fade, so their dash pattern survives), code blocks wipe open. Below the
  fold and `MOTION_OK` only; print CSS forces everything visible. Owned by
  `blog/[slug]/article-body-motion.ts`; DrawSVG is registered in `src/lib/gsap.ts`.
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
- **Assistant dock (2026-12-11):** the hero field and the corner launcher are one
  dock. While the hero slot is on screen the dock is the field; when it leaves,
  the core orb flies on an arc to the corner and the pill unfurls around it, and
  back on return (`dock-flight.ts`). A fresh visitor gets starters and a
  placeholder that types example questions; once a conversation exists the hero
  shows "Continue · last question · N replies" plus the latest follow-ups, and
  the pill reads "Continue chat" with a count. Loops are CSS in `chat/chat.css`, which is unlayered:
  it must not set `position` (it would beat Tailwind utilities). Reduced motion
  stops every loop and skips the choreography.
- **LCP rule:** the largest above-the-fold text (lead paragraphs, watermarks)
  starts at full opacity and animates by transform only. An `opacity: 0` start
  waits for hydration and held mobile LCP at ~7 s. Keep stable LCP nodes outside
  a `Suspense` boundary that swaps its fallback on the client (`/blog`).

## Blog reading treatment

Blog routes use a restrained editorial treatment within the existing theme:
one centered reading column, the body sans-serif face for article headings,
normal-case secondary labels, and borders only where they separate content.
Keep navigation secondary to the article or archive. The outline is disclosed on
request (on wide screens, a sticky margin rail). In-article images and diagrams
use the shared `ArticleFigure` frame rather than their own borders or
backgrounds, so bright illustrations and dark diagrams read as one visual
language. Article galleries expose labeled thumbnails and a “View all” overview
so visual minimalism does not hide available content; image controls stay outside
the artwork. The article body uses the scroll entrances described under
Cinematic direction → Articles; the blog index and article header follow the
cinematic direction above. [Blog system](blog.md) owns the interaction details.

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
- **Display (h1–h6, `font-heading`):** Space Grotesk (`--font-display`), weights 400–700, via `next/font/google`.
- **Chrome / data:** system monospace (`--font-mono`), for numbers, dates and code only.
- The body face is self-hosted from `public/assets/fonts/` via `next/font/local`; both
  are declared in `src/app/fonts.ts`.

### Colors (CSS Variables)
- Tokens live in `src/app/globals.css` (`:root` light, `.dark` dark). Reference them via
  Tailwind (`bg-background`, `text-foreground`, `text-subtle`); never hardcode hex.
- **Light:** background `#F8F8FC`. **Dark:** background `#07070C`. Body text steps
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
- **Homepage motion:** the hero entrance (per-letter name, halo, backdrop) and a
  scrubbed pull-back as the hero leaves; `data-reveal` / `data-reveal="stagger"`
  entrances and `data-parallax` drift, all driven by `Atmosphere`; the pinned
  projects reel; the experience chapter rail and card entrances; tenure bars drawn by `useScrollDrawnRules`; slow ambient drift of
  the light pools and the halo ring.
- **Visibility guard:** reveals start hidden only on the client, only below the fold,
  and only under `MOTION_OK`; print CSS forces `[data-reveal]` visible. Reduced
  motion gets the finished page with no movement and no ambient loops.
- **Not allowed:** cursor-following elements that move content, and reveals on
  anything above the fold.

### Header chrome
- **Order (desktop):** logo · section index · Resume · Blog · Projects | language · theme.
- **Resume** fades in (opacity only, slot reserved) once the hero's own Resume button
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
