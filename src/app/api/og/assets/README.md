# Social card assets

Read by `../route.tsx` at server start; not served publicly.

| File | Source | How it was made |
|---|---|---|
| `space-grotesk-500.ttf`, `space-grotesk-700.ttf` | Space Grotesk (SIL OFL 1.1), Google Fonts | Static TTFs: satori reads only `ttf`/`otf`/`woff`, one file per weight |
| `backdrop.jpg` | `public/images/cinematic/hero-backdrop.jpg` | `sharp` cover-resize to 1200×630, mozjpeg q78 |
| `mascot-wave.png`, `mascot-think.png` | `public/images/tech-human/v2/{wave,think}.webp` | `sharp` trim, resize to 520 px tall, palette PNG (satori does not decode WebP) |

Regenerate the images after the source art changes.
