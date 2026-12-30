"use client";

import { personalInfo } from "@/constants";
import { usePathname } from "@/i18n/navigation";
import { defaultLocale, locales } from "@/i18n/routing";
import dayjs from "dayjs";
import { Mail } from "lucide-react";
import { GitHubMark, LinkedInMark } from "@/components/base/brand-icons";
import { useLocale, useTranslations } from "next-intl";

/** `pathname` (locale-free) as served in `loc`, with "as-needed" prefixing. */
function localeHref(pathname: string, loc: string) {
  if (loc === defaultLocale) return pathname;
  return pathname === "/" ? `/${loc}` : `/${loc}${pathname}`;
}

export function Footer() {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const tLang = useTranslations("language");
  const locale = useLocale();
  const pathname = usePathname();
  const socialLinks = [
    {
      href: personalInfo.contact.github,
      icon: GitHubMark,
      label: "GitHub Profile",
    },
    {
      href: personalInfo.contact.linkedin,
      icon: LinkedInMark,
      label: "LinkedIn Profile",
    },
    {
      href: `mailto:${personalInfo.contact.email}`,
      icon: Mail,
      label: "Send Email",
    },
  ];

  return (
    <footer className="border-t border-border py-8">
      <div className="container mx-auto flex flex-col gap-4 px-4 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:px-6 lg:px-8">
        <p className="text-muted-foreground">
          {t("copyright", { year: dayjs().year(), name: personalInfo.name })}
        </p>
        {/* The homepage sidebar already carries these. */}
        {pathname !== "/" && (
          <div className="-ml-3 flex sm:order-last sm:ml-0">
            {socialLinks.map(({ href, icon: Icon, label }, index) => (
              <a
                key={index}
                href={href}
                className="grid size-11 place-items-center text-muted-foreground transition-colors duration-150 hover:text-primary-ink"
                aria-label={label}
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        )}
        {/* Plain links to this page in each language. The navbar switch is a
          menu that mounts only when opened, so crawlers reading server HTML
          found no link to /zh or /ms at all. Each href is the final URL (en is
          unprefixed): next-intl's <Link> writes /en/..., a redirect hop. The
          click sets the locale cookie first, or the middleware would send a
          reader coming from /zh straight back to it. */}
        <nav aria-label={tNav("language")}>
          <ul className="flex gap-4">
            {locales.map((loc) => (
              <li key={loc}>
                <a
                  href={localeHref(pathname, loc)}
                  onClick={() => {
                    document.cookie = `NEXT_LOCALE=${loc}; path=/; samesite=lax`;
                  }}
                  lang={loc}
                  hrefLang={loc}
                  aria-current={loc === locale ? "page" : undefined}
                  className={
                    loc === locale
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-primary-ink transition-colors duration-150"
                  }
                >
                  {tLang(loc)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
