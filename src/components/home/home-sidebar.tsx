"use client";

import { FileText, Mail } from "lucide-react";
import { GitHubMark, LinkedInMark } from "@/components/base/brand-icons";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { personalInfo, resumeRoute, socialLinks } from "@/constants";
import { HERO_ACTIONS_ATTR } from "@/lib/use-hero-actions-in-view";
import { cn } from "@/lib/utils";
import { useActiveSection } from "./use-active-section";
import { useStickyTop } from "./use-sticky-top";

export const HOME_BLOCKS = ["experience", "projects", "notes"] as const;

const action =
  "inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:border-primary-ink hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const iconLink =
  "grid size-11 place-items-center rounded-lg text-muted-foreground hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Who this is, where to go and how to reach them. Pinned on wide screens. */
export function HomeSidebar() {
  const t = useTranslations("hero");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const tContact = useTranslations("contact");
  const active = useActiveSection(HOME_BLOCKS);
  const rootRef = useRef<HTMLDivElement>(null);
  useStickyTop(rootRef);

  return (
    <div
      ref={rootRef}
      id="home"
      className="contents lg:row-span-2 lg:flex lg:flex-col lg:sticky lg:top-14 lg:self-start lg:py-12"
    >
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 lg:block">
        <Image
          src="/images/profile-headshot.jpg"
          alt={personalInfo.name}
          width={96}
          height={96}
          priority
          className="row-span-2 size-16 lg:size-24 rounded-full border border-border object-cover"
        />
        <h1 className="lg:mt-5 font-heading text-3xl lg:text-4xl font-semibold tracking-[-0.03em] text-foreground">
          {personalInfo.name}
        </h1>
        <p className="lg:mt-2 text-balance text-sm font-medium text-primary-ink">
          {t("role", { title: personalInfo.title })}
        </p>
      </div>
      <div className="row-start-3 flex flex-col">
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          {t("lead", { lead: personalInfo.lead })}
        </p>

        <nav aria-label={tNav("index_label")} className="mt-8 hidden lg:block">
          <ul>
            {HOME_BLOCKS.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "location" : undefined}
                  className={cn(
                    "flex min-h-9 items-center gap-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active === id
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-px bg-current",
                      active === id ? "w-12" : "w-6",
                    )}
                  />
                  {tNav(id)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div
          {...{ [HERO_ACTIONS_ATTR]: "" }}
          className="mt-4 lg:mt-8 flex flex-wrap gap-2"
        >
          {/* /resume is the PDF: a plain anchor in a new tab. */}
          <a
            href={resumeRoute}
            target="_blank"
            rel="noopener"
            className={action}
          >
            <FileText className="size-4" aria-hidden="true" />
            {tNav("resume")}
            <span className="sr-only"> {tCommon("pdf_new_tab")}</span>
          </a>
          {socialLinks
            .filter((link) => link.external)
            .map((link) => {
              const Icon = link.id === "github" ? GitHubMark : LinkedInMark;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className={iconLink}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </a>
              );
            })}
        </div>
        {/* The address as text: mailto: does nothing for webmail-only readers. */}
        <a
          href={`mailto:${personalInfo.contact.email}`}
          className="lg:mt-3 inline-flex min-h-11 items-center gap-2 self-start text-sm font-medium text-foreground hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Mail className="size-4" aria-hidden="true" />
          {personalInfo.contact.email}
        </a>
        <p className="text-sm text-muted-foreground">
          {tContact("status_location")} · {tContact("status_open")}
        </p>
      </div>
    </div>
  );
}
