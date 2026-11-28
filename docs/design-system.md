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
  - `.section-heading` / `.section-subheading` — Section typography
  - `.hero-heading` — Hero-specific large type
  - `.card-hover-lift` — Card interaction with lift + cyan border glow
  - `.glass-card` — Glassmorphism card (backdrop-blur + border)
  - `.smooth-interaction` — Micro-interaction (scale on hover/active)
  - `.btn-bold-hover` — Button with bold hover states and cyan glow

### Fonts
- **Body:** Archivo (`--font-archivo`) — Clean, modern sans-serif
- **Headings:** Space Grotesk (`--font-space-grotesk`) — Bold, distinctive
- Both loaded via `next/font/google` in `layout.tsx`.

### Colors (CSS Variables)
- **Light mode:** `--background: #FAFAFA`, `--foreground: #09090B`, `--primary: #00F0FF`
- **Dark mode:** `--background: #000000` (pure black, void-first), `--foreground: #E8E8E8`, `--primary: #00F0FF`
- Always reference via Tailwind (`bg-background`, `text-foreground`, `text-primary`).
- Never hardcode hex values in components.
- **Design System:** Hyper-Minimalist Neo-Brutalism x Apple Spatial Design
  - Accent color: `#00F0FF` (neon cyan) - use ONLY on hover/active states
  - Glassmorphism: `bg-white/[0.03] backdrop-blur-md ring-1 ring-white/10`
  - Mouse spotlight: `radial-gradient(600px circle, rgba(0,240,255,0.06), transparent 40%)`

### Animations
- **Library:** Framer Motion v12.
- **Shared variants:** Import from `@/lib/animations` — `fadeIn`, `staggerContainer`, `slideIn`, `scaleIn`.
- **Scroll-triggered:** Use `whileInView="visible"` with `viewport={defaultViewport}`.
- **Pattern:**
  ```tsx
  <motion.div initial="hidden" whileInView="visible" viewport={defaultViewport} variants={fadeIn}>
    {/* content */}
  </motion.div>
  ```
- **Timing:** 0.4–0.6s duration, "easeOut" easing, 0.2s stagger between children.
- **Rule:** Animations trigger once (`once: true`) with `-100px` margin.

### Icons
- **Library:** lucide-react (500+ icons).
- **Registry:** `src/components/icons.tsx` maps string keys to Lucide components.
- **Usage:** Import directly from `lucide-react` in components.

### Section Components Pattern
Every homepage section follows this pattern:
```tsx
"use client";
import { motion } from "framer-motion";
import { fadeIn, staggerContainer, defaultViewport } from "@/lib/animations";

export function XxxSection() {
  return (
    <section id="xxx" className="...">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={defaultViewport} variants={fadeIn}>
          <h2 className="section-heading">Title</h2>
          <p className="section-subheading">Subtitle</p>
        </motion.div>
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={defaultViewport}>
          {/* Grid content */}
        </motion.div>
      </div>
    </section>
  );
}
```
