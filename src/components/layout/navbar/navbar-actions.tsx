"use client";

import { resumeRoute, routes } from "@/constants";
import { Link, usePathname } from "@/i18n/navigation";
import { useHeroActionsInView } from "@/lib/use-hero-actions-in-view";
import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageMenu } from "./language-menu";
import { MONO } from "./section-index";
import { ThemeToggle } from "./theme-toggle";

export function NavbarActions({ onOpenMenu }: { onOpenMenu: () => void }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  // On the homepage the hero carries its own Resume button; the header's
  // copy waits until the hero scrolls away.
  const heroActions = useHeroActionsInView();
  const resumeReveal = cn(
    "overflow-hidden whitespace-nowrap transition-[opacity,max-width,margin] duration-300 motion-reduce:transition-none",
    heroActions
      ? "pointer-events-none max-w-0 opacity-0 !px-0 !border-0"
      : "max-w-32 opacity-100",
  );

  return (
    <div className="flex items-center gap-1">
      {/* Pages, kept apart from the in-document index by the rule below. */}
      <div className="hidden items-center gap-1 md:flex">
        {routes.map((route) => {
          const active = pathname.startsWith(route.href);
          return (
            <Link
              key={route.href}
              href={route.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-[13px] transition-colors duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t(route.labelKey)}
            </Link>
          );
        })}

        {/* The rule is the split: sections live in the index, pages live here. */}
        <span className="mx-1.5 h-4 w-px bg-border" aria-hidden />

        {/* A plain anchor, not `Link`: /resume is the PDF itself, so this is a
            document request to a new tab and not an in-app navigation. */}
        <a
          href={resumeRoute}
          target="_blank"
          rel="noopener"
          inert={heroActions}
          className={cn(
            MONO,
            resumeReveal,
            "rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5",
            "text-foreground transition-colors duration-150",
            "hover:border-primary hover:bg-primary hover:text-primary-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          {t("resume")}
        </a>

        {/* Language and theme get their own controls: each states its
            current value at a glance, which the old settings gear hid. */}
        <LanguageMenu />
        <ThemeToggle />
      </div>

      <div className="flex items-center gap-1 md:hidden">
        <a
          href={resumeRoute}
          target="_blank"
          rel="noopener"
          inert={heroActions}
          className={cn(
            MONO,
            resumeReveal,
            "rounded-md border border-primary/40 bg-primary/10 px-2.5 py-1.5 text-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          {t("resume")}
        </a>
        <ThemeToggle />
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label={t("open_menu")}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-md text-foreground",
            "transition-colors duration-150 hover:bg-foreground/[0.06]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          <Menu className="h-[18px] w-[18px]" />
        </button>
      </div>
    </div>
  );
}
