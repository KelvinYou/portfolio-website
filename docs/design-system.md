# Design System

Paths in this document are relative to the repository root.

## Personal mascot

The homepage uses the cartoon technology human as a decorative companion. Export
only finished transparent WebP assets to `public/images/tech-human/`; preserve
intrinsic proportions, responsive sizes and empty decorative alt text.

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
the artwork. Blog content does not use page-entry opacity animations. This
treatment is scoped to the blog; homepage section layouts retain their existing
visual direction. [Blog system](blog.md) owns the interaction details.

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
- **Display (h1–h6, `font-heading`):** Quicksand (`--font-display`), weights 300 / 400 / 600.
- **Chrome / data:** system monospace (`--font-mono`), for numbers, dates and code only.
- Both faces are self-hosted from `public/assets/fonts/` via `next/font/local` in `src/app/fonts.ts`.
- Display type tops out at `font-semibold`. Quicksand ships no heavier file here, so
  `font-bold` and above are synthesised by the browser and render smeared.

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
- **Not accent:** the name, headings and decoration. The chat launcher is a `popover`
  surface. No ambient glows, gradient washes or accent rules under headings.

### Animations
- **Library:** Framer Motion v12. `MotionPreferences` (`src/components/layout/motion-preferences.tsx`)
  wraps the whole (main) layout with `MotionConfig reducedMotion="user"`; do not branch
  rendered output on `useReducedMotion()` (it mismatches on hydration).
- **One orchestrated moment.** The hero entrance on first load is the page's only
  unprompted motion. Sections do not fade in on scroll: content renders visible, so
  print, full-page capture, link previews and section-index jumps never meet a blank band.
- **Allowed:** motion that answers the reader — disclosure (earlier roles, menus,
  sheets), the mascot's pose change on hover/focus, and the section index filling as
  the page scrolls.
- **Not allowed:** `whileInView` entrances, magnetic/cursor-following buttons, infinite
  ambient loops (pulses, floats, glows).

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
