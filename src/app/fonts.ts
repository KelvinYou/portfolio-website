import localFont from "next/font/local";
import { Space_Grotesk } from "next/font/google";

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

// Display face for the cinematic redesign: a tight grotesk reads as "engineered"
// at poster sizes, where the old rounded Quicksand read as friendly-casual.
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

export const bodyClassName = `${openSans.variable} ${spaceGrotesk.variable} font-sans antialiased`;
