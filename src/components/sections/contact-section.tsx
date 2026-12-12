"use client";

import { useState } from "react";
import { InteractiveMascot } from "@/components/base/interactive-mascot";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { MailComposer } from "@/components/base/mail-composer";
import { socialLinks } from "@/constants";

// The page's terminus, so it deliberately breaks the shared section header
// (centred title + tapering accent dashes) that About/Skills/Projects share:
// arriving here should feel like arriving, not like another chapter. The
// status strip does the eyebrow's job with facts instead of decoration, and
// the three equal link cards are gone — email is the route that works, the
// other two are footnotes.
export function ContactSection() {
  const t = useTranslations("sections");
  const tc = useTranslations("contact");
  const [formHovered, setFormHovered] = useState(false);
  const [formFocused, setFormFocused] = useState(false);

  const secondary = socialLinks.filter((link) => link.id !== "email");

  return (
    <section
      id="contact"
      className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-20"
    >
      {/* A pool of light the page ends in. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,var(--glow-b),transparent_65%)] blur-3xl"
      />
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal="stagger" className="mx-auto max-w-3xl">
          {/* Status strip — verifiable facts, not an icon restating the heading */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border pb-5 text-[13px] text-muted-foreground">
            <span>{tc("status_location")}</span>
            <span>{tc("status_reply")}</span>
            <span className="flex items-center gap-2 text-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {tc("status_open")}
            </span>
          </div>

          <div className="mt-8 flex items-center gap-4 sm:gap-6">
            <h2
              className="cine-title min-w-0 flex-1 font-heading text-5xl font-semibold md:text-7xl lg:text-8xl"
              style={{ letterSpacing: "-0.05em", lineHeight: "0.92" }}
            >
              {t("contact_title")}
            </h2>
            <InteractiveMascot
              pose={formHovered || formFocused ? "celebrate" : "wave"}
              poses={["wave", "celebrate"]}
              sizes="(min-width: 640px) 144px, 96px"
              className="w-24 shrink-0 sm:w-36"
            />
          </div>

          <p className="mt-5 mb-10 text-lg leading-relaxed text-muted-foreground">
            {t("contact_subtitle")}
          </p>

          <div
            className="cine-glass p-5 md:p-8"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setFormHovered(true);
            }}
            onPointerLeave={() => setFormHovered(false)}
            onFocusCapture={() => setFormFocused(true)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setFormFocused(false);
              }
            }}
          >
            <MailComposer />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted-foreground">
            <span className="text-subtle">{tc("also_here")}</span>
            {secondary.map((link) => (
              <a
                key={link.id}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 transition-colors duration-200 hover:text-primary-ink"
              >
                {link.label}
                <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
