# Blog System

Paths in this document are relative to the repository root.

### Blog System
- **Content:** MDX files in `src/content/blog/`.
- **Frontmatter:** `title`, `date`, `description`, `tags[]`, `image?`, `author`,
  plus `topic`, and optional `draft?`, `featured?`, `format?`, `tldr?` and
  `seoTitle?` / `seoDescription?` (below).
  Every loader normalises frontmatter through `toFrontmatter()` in `src/lib/mdx.ts`.
  - `seoTitle` / `seoDescription` replace `title` / `description` in `<title>`,
    the meta description and social cards only, when the on-page text runs past
    what a result snippet shows (60 and 160 characters; `npm run audit:site`
    lists offenders). Shorten the original wording; add no claim the post does
    not make. The page keeps `title` and `description`.
  - `topic` is the post's one topic and drives the index filter, the row label
    and the "Start here" label. Use exactly one of: `AI agents & evals`,
    `Trading research`, `Payments & data correctness`, `Security & access`,
    `Testing & verification`, `Frontend architecture`. Add a new topic only when
    at least three posts need it. A post without one falls back to its first tag.
  - `tags[]` are keywords for search, SEO, the chat and the MCP server; they are
    not a filter.
  - `featured: true` lists the post in the index's "Start here" block.
  - `format: "note"` marks a short incident write-up (one bug, its mechanism,
    the fix). Notes are collapsed into the index's "Incident notes" block while
    browsing, and listed inline with a "Note" badge in search or topic results.
  - `tldr: [..]` is up to three "Key points" shown under the description. Take
    them verbatim or trimmed from the post's own closing takeaway section; never
    add a claim, number or opinion the body does not make. More than three are
    dropped with a build warning; posts without `tldr` render nothing.
- **Processing:** `gray-matter` for frontmatter, `next-mdx-remote` for rendering.
- **Static generation:** `generateStaticParams()` pre-renders all slugs at build time.
- **Static only:** `[slug]/page.tsx` is `force-static`. Posts live in the repo, so content changes only on rebuild; there is no ISR/revalidate.
- **Plugins:** remark-gfm, rehype-slug, rehype-external-links.

## Reading interface

The index uses the shared reading grid ([design system](design-system.md#blog-reading-treatment)):
year and band labels in the side column, posts with date, reading time, topic, title
and summary beside them. Search and a single topic selector retain their state in the URL; a legacy
`?topic=<tag>` link still narrows by that tag.
The topic filter uses the shared Shadcn/Radix `Select` primitive, including its
label, focus ring, themed popup and selected indicator; do not substitute an
unstyled native select. Its trigger and options have a minimum 44px target.
Year headings group entries; reading-length bars, per-row tag lists and entrance
animations are omitted.

A compact "Start here" block between the filters and the archive lists the
`featured` posts, each with its `topic` label. It is hidden while a search or
topic filter is active. The archive below stays complete, so featured posts
appear there too.

Articles use the existing sans-serif body face for their headings, a bounded
reading column, and an outline. Below `xl` the outline is a collapsible
"Contents" disclosure near the introduction; from `xl` it is a sticky rail in the
side column that highlights the current section. Optional "Key points" (`tldr`) sit
between the description and the outline; a post whose body has its own **TL;DR**
shows only that one. Text is
visible in the initial server-rendered page without waiting for entrance motion.
Unavailable comments do not add an empty section.

In-article images and mermaid diagrams share one figure frame,
`ArticleFigure` in `src/components/mdx/article-figure.tsx`: bordered, rounded,
padded, on the card surface, with an optional caption below. A
markdown image's alt text stays the accessible description; its optional title
(`![alt](src "caption")`) becomes the visible caption. A mermaid diagram's
caption is its `%% label:` directive. Raster images are dimmed slightly in dark
mode and return to full brightness on hover; light mode is unchanged. A
paragraph holding only images renders without the `<p>`, so the figure is not
nested inside it. Existing image, code, sharing
and adjacent-post behavior stays available with restrained styling.

`ArticleCarousel` is an optional MDX component registered in
`src/components/mdx/mdx-components.tsx`. Its `items` use the existing `GalleryItem`
shape. The gallery shows an uncropped main image, current title and count,
previous/next controls, and a labeled thumbnail strip with a visible current
selection. “View all” opens an overview grid for direct access to any image.
Mobile uses native horizontal scrolling with scroll snapping; the thumbnail
strip also scrolls to reveal additional pages. There is no automatic advance.

Selecting the main image or “Enlarge image” opens a lazily loaded PhotoSwipe
reader. It initially fits the whole image, supports zoom, double-tap and pinch,
keyboard navigation and Escape, and restores focus on close. Viewer changes
synchronize the inline gallery. Image links retain original-image fallback.
PhotoSwipe's visual tokens are scoped to `.article-image-viewer` in `globals.css`.
Alternative text accompanies each image, and the current title/count is announced.
Source prompts and private evidence are not part of the public image directory.

Interaction references: [NN/g mobile carousels](https://www.nngroup.com/articles/mobile-carousels/),
[Baymard thumbnails](https://baymard.com/research-articles/always-use-thumbnails-additional-images),
[W3C carousel guidance](https://www.w3.org/WAI/tutorials/carousels/),
and [PhotoSwipe zoom](https://photoswipe.com/adjusting-zoom-level/).
The thumbnail research is from ecommerce; applying it to article discovery is a
design judgment, not a claim of measured blog engagement improvement.

## Figures and review

Review criteria live in the `blog-expert` skill (`.claude/skills/blog-expert/SKILL.md`, dimensions A–F); this section records only the figure rules the site itself depends on.

- A figure shows a sequence, structure or comparison; it is not decoration. One idea per figure, stated again in the prose.
- Process and architecture figures are rendered from a spec by the diagram kit in the owner's personal-os repository (`scripts/diagram/`), in the article format: 1000 px canvas, one-line node captions, readable at the ~640 px article column. Detail stays in the prose.
- Each figure's spec is kept at `artwork/<slug>/<name>.spec.json` (outside `public/`, so it is not served) and carries the figure's `alt` (the caption) and `desc` (the alt text). From personal-os: `make diagram-lint SPEC=<spec>`, then `node scripts/diagram/render.mjs <spec> <tmp> --still` and `node scripts/diagram/bake-svg.mjs <tmp>/<name>.html public/images/blogs/<slug>/<name>-v<N+1>.svg --id=<slug-name>`, and point the MDX at the new version. Specs for figures baked before 2026-12-06 were recovered from the published SVG with `scripts/diagram/extract-svg.py` and re-render it exactly; their edge kinds and icons were not reviewed except where the figure is already at v4.
- Files live in `public/images/blogs/<slug>/`. Use a GIF only where order matters and keep it under about 400 KB; otherwise use a static `.webp` or `.png`. Next serves animated GIFs unoptimized.
- Every figure has alt text that says what it shows and a title caption (`![alt](src "caption")`). Check it in light and dark mode, since raster images are dimmed in dark mode.
