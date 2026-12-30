import localFont from "next/font/local";

// Shared by the locale layout and by global-not-found.tsx, which replaces the
// root layout outright and so has to declare the document's fonts itself.
export const openSans = localFont({
  src: [
    {
      path: "../../public/assets/fonts/open-sans-v17-latin-regular.ttf",
      weight: "400",
    },
    {
      path: "../../public/assets/fonts/open-sans-v17-latin-600.ttf",
      weight: "600",
    },
    {
      path: "../../public/assets/fonts/open-sans-v17-latin-700.ttf",
      weight: "700",
    },
  ],
  variable: "--font-body",
  display: "swap",
});

// Display face: a news grotesk, drawn for headlines beside plain text. It
// replaced Space Grotesk (2026-12-30), which many developer portfolios share.
// Self-hosted (SIL OFL 1.1, Google Fonts latin subset), so a build needs no network.
export const schibstedGrotesk = localFont({
  src: "../../public/assets/fonts/schibsted-grotesk-latin-var.woff2",
  weight: "400 700",
  variable: "--font-display",
  display: "swap",
});

export const bodyClassName = `${openSans.variable} ${schibstedGrotesk.variable} font-sans antialiased`;
