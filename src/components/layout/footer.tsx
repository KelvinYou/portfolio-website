"use client";

import { personalInfo } from "@/constants";
import { usePathname } from "@/i18n/navigation";
import { defaultLocale, locales } from "@/i18n/routing";
import dayjs from "dayjs";
import { Github, Linkedin, Mail } from "lucide-react";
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
      icon: Github,
      label: "GitHub Profile",
    },
    {
      href: personalInfo.contact.linkedin,
      icon: Linkedin,
      label: "LinkedIn Profile",
    },
    {
      href: `mailto:${personalInfo.contact.email}`,
      icon: Mail,
      label: "Send Email",
    },
  ];

  return (
    <footer className="py-8 bg-card border-t-2 border-foreground dark:border-white/25">
      <div className="container mx-auto px-4 text-center sm:px-6 lg:px-8">
        <p className="text-muted-foreground">
          {t("copyright", { year: dayjs().year(), name: personalInfo.name })}
        </p>
        <div className="flex justify-center mt-4 gap-6">
          {socialLinks.map(({ href, icon: Icon, label }, index) => (
            <a
              key={index}
              href={href}
              className="text-muted-foreground hover:text-primary-ink transition-colors duration-150"
              aria-label={label}
            >
              <Icon className="h-5 w-5" />
            </a>
          ))}
        </div>
        {/* Plain links to this page in each language. The navbar switch is a
          menu that mounts only when opened, so crawlers reading server HTML
          found no link to /zh or /ms at all. Each href is the final URL (en is
          unprefixed): next-intl's <Link> writes /en/..., a redirect hop. The
          click sets the locale cookie first, or the middleware would send a
          reader coming from /zh straight back to it. */}
        <nav aria-label={tNav("language")} className="mt-4">
          <ul className="flex justify-center gap-4 text-sm">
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
