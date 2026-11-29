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

export const quicksand = localFont({
  src: [
    {
      path: "../../public/assets/fonts/quicksand-v20-latin-300.ttf",
      weight: "300",
    },
    {
      path: "../../public/assets/fonts/quicksand-v20-latin-regular.ttf",
      weight: "400",
    },
    {
      path: "../../public/assets/fonts/quicksand-v20-latin-600.ttf",
      weight: "600",
    },
  ],
  variable: "--font-display",
  display: "swap",
});

export const bodyClassName = `${openSans.variable} ${quicksand.variable} font-sans antialiased`;
