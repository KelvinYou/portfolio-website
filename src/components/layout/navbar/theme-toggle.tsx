"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

/**
 * One button, two states. It replaced a light / dark / system menu: a first
 * visit still follows the OS (`defaultTheme="system"`), and anyone who cares
 * flips it once.
 *
 * Which glyph shows is decided by the `dark` class on <html>, not by
 * `resolvedTheme`, so the server render and the first client render agree and
 * there is no icon flash on hydration.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={t("theme_toggle")}
      title={t("theme_toggle")}
      className={cn(
        "relative flex h-8 w-8 items-center justify-center rounded-md",
        "text-muted-foreground transition-colors duration-150",
        "hover:bg-foreground/[0.06] hover:text-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {/* Shows the mode you would switch to. */}
      <Moon
        aria-hidden
        className="h-4 w-4 transition-transform duration-300 motion-reduce:transition-none dark:-rotate-90 dark:scale-0"
      />
      <Sun
        aria-hidden
        className="absolute h-4 w-4 rotate-90 scale-0 transition-transform duration-300 motion-reduce:transition-none dark:rotate-0 dark:scale-100"
      />
    </button>
  );
}
