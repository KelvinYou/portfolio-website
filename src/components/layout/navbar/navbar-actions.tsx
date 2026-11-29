"use client";

import { resumeRoute, routes } from "@/constants";
import { Link, usePathname } from "@/i18n/navigation";
import { useHeroActionsInView } from "@/lib/use-hero-actions-in-view";
import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageMenu } from "./language-menu";
import { ThemeToggle } from "./theme-toggle";

export function NavbarActions({ onOpenMenu }: { onOpenMenu: () => void }) {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  // On the homepage the hero carries its own Resume button; the header's
  // copy waits until the hero scrolls away.
  const heroActions = useHeroActionsInView();
  // Opacity only: the slot keeps its width, so the links beside it hold still
  // when the hero scrolls away (it used to grow from 0 and push them ~70px).
  const resumeReveal = cn(
    "whitespace-nowrap transition-[opacity,color,background-color,border-color] duration-200 motion-reduce:transition-none",
    heroActions ? "pointer-events-none opacity-0" : "opacity-100",
  );

  return (
    <div className="flex items-center gap-1">
      <div className="hidden items-center gap-1 md:flex">
        {/* A plain anchor, not `Link`: /resume is the PDF itself, so this is a
            document request to a new tab and not an in-app navigation. It
            leads the group so that, while it is hidden on the hero, its
            reserved slot sits in the header's open middle instead of
            leaving a hole beside the language control. */}
        <a
          href={resumeRoute}
          target="_blank"
          rel="noopener"
          inert={heroActions}
          className={cn(
            resumeReveal,
            "mr-1 rounded-md border border-primary/40 bg-primary/10 px-3 py-1 text-[13px] font-medium",
            "text-foreground",
            "hover:border-primary hover:bg-primary hover:text-primary-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          {t("resume")}
          <span className="sr-only"> {tCommon("pdf_new_tab")}</span>
        </a>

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

        {/* The rule splits pages (left) from preferences (right). */}
        <span className="mx-1.5 h-4 w-px bg-border" aria-hidden />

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
            resumeReveal,
            "rounded-md border border-primary/40 bg-primary/10 px-2.5 py-1 text-[13px] font-medium text-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          {t("resume")}
          <span className="sr-only"> {tCommon("pdf_new_tab")}</span>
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
