"use client";

import { Check, ChevronDown, Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { cn } from "@/lib/utils";

import { MONO } from "./section-index";

/**
 * The language switch names itself: the trigger shows the current locale code
 * instead of hiding behind a settings gear, and each option is written in its
 * own language (English / 中文 / Bahasa Melayu), so a reader who can't read the
 * current page can still find theirs.
 */
export function LanguageMenu() {
  const t = useTranslations("nav");
  const tLang = useTranslations("language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${t("language")}: ${tLang(locale)}`}
        className={cn(
          "flex h-8 items-center gap-1.5 rounded-md px-2",
          "text-muted-foreground transition-colors duration-150",
          "hover:bg-foreground/[0.06] hover:text-foreground",
          "data-[state=open]:bg-foreground/[0.06] data-[state=open]:text-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        <Languages className="h-4 w-4" aria-hidden />
        <span className={cn(MONO, "text-[11px]")}>{locale}</span>
        <ChevronDown
          className="h-3 w-3 opacity-60 transition-transform duration-150 [[data-state=open]>&]:rotate-180"
          aria-hidden
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className={cn(
          "w-auto min-w-[11rem] rounded-xl p-1.5",
          "border-border/70 bg-popover/80 backdrop-blur-xl",
          "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_16px_40px_-12px_rgba(0,0,0,0.22)]",
          "dark:shadow-[0_1px_2px_rgba(0,0,0,0.6),0_16px_40px_-12px_rgba(0,0,0,0.8)]",
        )}
      >
        {locales.map((loc) => {
          const active = locale === loc;
          return (
            <DropdownMenuItem
              key={loc}
              lang={loc}
              onClick={() => router.replace(pathname, { locale: loc })}
              className={cn(
                // `focus:` overrides are load-bearing: the shadcn base paints
                // the highlighted row with the raw accent and black text.
                "group h-9 gap-2.5 rounded-lg px-2 text-[13px]",
                "focus:bg-foreground/[0.06] focus:text-foreground",
                active ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  MONO,
                  "w-5 shrink-0 text-center",
                  active ? "text-primary-ink" : "opacity-60",
                )}
              >
                {loc}
              </span>
              <span className="flex-1">{tLang(loc)}</span>
              <Check
                aria-hidden
                className={cn(
                  "h-3.5 w-3.5 !text-primary-ink",
                  active ? "opacity-100" : "opacity-0",
                )}
              />
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
