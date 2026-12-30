# Kelvin You — Portfolio

[![CI](https://github.com/KelvinYou/portfolio-website/actions/workflows/ci.yml/badge.svg)](https://github.com/KelvinYou/portfolio-website/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](License.txt)

I build payment software and multi-agent systems. This portfolio brings together my work, the results I can point to, and the engineering decisions behind it.

[Live portfolio](https://kelvinyou.vercel.app) · [Projects](https://kelvinyou.vercel.app/projects) · [Blog](https://kelvinyou.vercel.app/blog) · [Résumé](https://kelvinyou.vercel.app/resume)

For an example of how I evaluate agent output, read [The Code Under Test Found the Bug in Its Own Golden Set](https://kelvinyou.vercel.app/blog/the-code-under-test-found-the-bug-in-its-golden-set).

![Kelvin You’s portfolio homepage with the Ask about Kelvin chat and illustrated avatar](public/images/projects/portfolio.jpg)

## Features

- **Portfolio** — experience, projects, education, and skills from [`src/constants/data.ts`](src/constants/data.ts).
- **Blog** — MDX posts with GitHub Flavored Markdown, syntax highlighting, and Mermaid diagrams. Published posts are generated at build time.
- **Ask about Kelvin** — chat about my experience, projects, or writing. Answers can include cards drawn from portfolio records.
- **MCP (in development)** — `/api/mcp` gives compatible assistants read-only access to portfolio records and a dated hiring-market snapshot.
- **Languages** — English uses unprefixed URLs. Chinese (中文) and Malay (Bahasa Melayu) use `/zh` and `/ms`.
- **Résumé** — `/resume` serves the AI product version and `/resume/frontend` serves the frontend version. Both are English PDFs with stable, unprefixed URLs.
- **MDX editor** — edit posts on disk at `/mdx-editor` while the development server is running.
- **Light and dark mode** — managed by `next-themes`.
- **SEO and feeds** — generated sitemap, robots directives, RSS feed, and per-page metadata and Open Graph images.
- **Motion** — Framer Motion handles scroll-triggered animations.

## Getting Started

Use Node.js 22.12 or later and npm. CI runs on Node.js 22.

```sh
git clone https://github.com/KelvinYou/portfolio-website.git
cd portfolio-website
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and select **Projects** to see the project list, or open [the local résumé PDF](http://localhost:3000/resume).

The portfolio, blog, and résumé work without credentials. To enable blog comments and view counts, add your Firebase web app configuration to `.env.local`.

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
```

Firestore access rules for blog views and comments live in `firestore.rules`.

To enable **Ask about Kelvin**, set `GOOGLE_GENERATIVE_AI_API_KEY`. The chat offers an email link if the assistant is unavailable. [Chat configuration](docs/ai-chat.md).

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run build:analytics` | Build with bundle analysis (`ANALYZE=true`) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (`lint:fix` to autofix) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright end-to-end tests |

CI runs type checking, ESLint, unit tests, a production build, and selected Playwright tests on pushes to `main` and on pull requests. [CI workflow](.github/workflows/ci.yml) · [Local test setup](docs/testing.md).

## Project Structure

```
src/
├── app/
│   ├── [locale]/       # (main) site + (admin) MDX editor
│   ├── api/            # Locale-independent handlers for chat, MDX files, and social images
│   ├── resume/         # Both résumé PDF routes
│   └── sitemap.ts …    # robots.ts, feed.xml, global metadata
├── components/         # sections/, ui/ (shadcn), blog/, gallery/, layout/
├── constants/data.ts   # Typed portfolio records
├── content/blog/       # MDX posts
├── i18n/               # next-intl routing + request config (middleware.ts wires it)
├── messages/           # en.json / zh.json / ms.json
├── lib/                # chat, résumé rendering, MDX, Firebase, and shared helpers
└── types/              # shared TypeScript types
```

If you adapt the site for your own portfolio, replace the records in `src/constants/data.ts` with your own. Add posts under `src/content/blog/`. [Content guide](docs/content-guide.md) · [Blog guide](docs/blog.md).

[Documentation index](docs/INDEX.md) · [Agent instructions](AGENTS.md) · [Product requirements](REQUIREMENTS.md)

## License

The code is available under the [MIT license](License.txt). Personal content, résumé, and images are excluded.

## Built With

The site runs on Vercel with React 19, TypeScript 5, and the Next.js 16 App Router.

[Next.js](https://nextjs.org/) · [Tailwind CSS 4](https://tailwindcss.com/) ·
[shadcn/ui](https://ui.shadcn.com/) · [Framer Motion](https://www.framer.com/motion/) ·
[next-intl](https://next-intl.dev/)
