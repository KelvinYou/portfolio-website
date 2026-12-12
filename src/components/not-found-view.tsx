"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { MOTION_OK, MOTION_REDUCED, gsap, useGSAP } from "@/lib/gsap";
import { locales } from "@/i18n/routing";

export interface NotFoundCopy {
  eyebrow: string;
  heading: string;
  description: string;
  attempted: string;
  suggestionsLabel: string;
}

export interface NotFoundLink {
  /** Locale-agnostic path; the locale prefix is added here. */
  href: string;
  label: string;
  /** Set for addresses that exist at one URL only, e.g. the resume PDF. */
  unprefixed?: boolean;
}

interface NotFoundViewProps {
  copy: NotFoundCopy;
  primaryAction: NotFoundLink;
  suggestions: NotFoundLink[];
}

const DIGIT_START = { transform: "translateY(-120%) rotate(-12deg)" } as const;
const FADE_START = { opacity: 0, transform: "translateY(16px)" } as const;
const fade = { "data-nf-in": "", style: FADE_START } as const;

const PRIMARY_CLASS =
  "btn-bold-hover inline-flex h-11 items-center justify-center rounded-full border border-foreground/15 bg-foreground px-6 font-heading text-sm font-semibold tracking-tight text-background";

const SUGGESTION_CLASS =
  "smooth-interaction inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary-ink";

export function NotFoundView({
  copy,
  primaryAction,
  suggestions,
}: NotFoundViewProps) {
  const pathname = usePathname();
  const root = useRef<HTMLElement>(null);

  // The three digits drop in out of order and then hang in the room, drifting;
  // the copy settles after them. Reduced motion gets the still frame.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const digits = gsap.utils.toArray<HTMLElement>("[data-nf-digit]");
        gsap
          .timeline({ delay: 0.1 })
          .to(digits, {
            y: 0,
            yPercent: 0,
            rotate: 0,
            duration: 1.4,
            ease: "bounce.out",
            stagger: { each: 0.12, from: "center" },
          })
          .to(
            "[data-nf-in]",
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "expo.out",
              stagger: 0.07,
            },
            0.5,
          )
          .add(() => {
            digits.forEach((digit, i) => {
              gsap.to(digit, {
                y: i % 2 ? 18 : -18,
                rotate: i % 2 ? -3 : 3,
                duration: 3 + i * 0.6,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
              });
            });
          });
      });
      mm.add(MOTION_REDUCED, () => {
        gsap.set("[data-nf-digit], [data-nf-in]", {
          y: 0,
          yPercent: 0,
          rotate: 0,
        });
        gsap.to("[data-nf-in]", { opacity: 1, duration: 0.3 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Plain anchors, not `Link`. A soft navigation out of a 404 has no matching
  // router tree to patch — the address bar changes and the 404 stays on
  // screen. A document request is also the honest gesture: you are leaving a
  // dead route, not moving inside an app shell.
  //
  // The prefix is read off the live pathname rather than passed in, because
  // `getLocale()` is not available inside a not-found boundary: calling it
  // there throws and drops the whole page to Next's bare error shell.
  const [, firstSegment = ""] = pathname.split("/");
  const prefix = (locales as readonly string[]).includes(firstSegment)
    ? `/${firstSegment}`
    : "";
  const localized = (href: string) =>
    href === "/" ? prefix || "/" : `${prefix}${href}`;

  return (
    <main
      ref={root}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-background px-4 py-24 sm:px-6 lg:px-8"
    >
      {/* The cinematic room (light pools + grain) and an oversized 404 held at
          low contrast — the middle digit hollow — so it reads as the space the
          content sits in rather than as a second headline. */}
      <div className="cine-backdrop" aria-hidden="true" />
      <div className="cine-grain" aria-hidden="true" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <span className="flex select-none font-heading text-[38vw] font-bold leading-none tracking-[-0.06em] sm:text-[26rem]">
          {"404".split("").map((digit, i) => (
            <span
              key={i}
              data-nf-digit=""
              className={
                i === 1
                  ? "cine-outline inline-block"
                  : "inline-block text-foreground/[0.045]"
              }
              style={DIGIT_START}
            >
              {digit}
            </span>
          ))}
        </span>
      </div>

      <div className="container relative z-[2] mx-auto max-w-2xl">
        <p
          {...fade}
          className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-primary-ink"
        >
          {copy.eyebrow}
        </p>

        <h1
          {...fade}
          className="cine-title mt-5 font-heading text-5xl font-semibold tracking-[-0.045em] sm:text-7xl"
        >
          {copy.heading}
        </h1>

        <p
          {...fade}
          className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground"
        >
          {copy.description}
        </p>

        <div
          {...fade}
          className="cine-glass mt-8 flex flex-col gap-1 !rounded-xl px-4 py-3"
        >
          <span className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {copy.attempted}
          </span>
          <code className="break-all font-mono text-sm text-foreground">
            {pathname}
          </code>
        </div>

        <div {...fade} className="mt-10">
          <a href={localized(primaryAction.href)} className={PRIMARY_CLASS}>
            {primaryAction.label}
          </a>
        </div>

        <div {...fade} className="mt-12 border-t border-border pt-6">
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {copy.suggestionsLabel}
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
            {suggestions.map(({ href, label, unprefixed }) => (
              <li key={href}>
                <a
                  href={unprefixed ? href : localized(href)}
                  className={SUGGESTION_CLASS}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
