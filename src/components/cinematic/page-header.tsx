"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import { MOTION_OK, MOTION_REDUCED, gsap, useGSAP } from "@/lib/gsap";

/**
 * Server-rendered frame zero of the entrance, so the first paint matches the
 * timeline's start and nothing flashes before hydration (same rule as the hero).
 */
const CHAR_START = { transform: "translateY(110%) rotate(5deg)" } as const;
const FADE_START = { opacity: 0, transform: "translateY(18px)" } as const;
/**
 * Lead copy and the watermark are LCP candidates: they paint at full opacity
 * and only move into place. An opacity-0 start held LCP at ~7 s on mobile,
 * until hydration.
 */
const LEAD_START = { transform: "translateY(18px)" } as const;

interface CinematicPageHeaderProps {
  /** Mono eyebrow, e.g. "Index" or "Archive". */
  eyebrow: string;
  title: string;
  /** Oversized outlined word drifting behind the title. Decorative. */
  watermark?: string;
  /** Mono stats under the intro, e.g. [["9", "projects"]]. */
  stats?: Array<[value: string, label: string]>;
  align?: "left" | "center";
  className?: string;
  children?: React.ReactNode;
}

/**
 * Opening shot for a non-home route: the title rises a letter at a time out of
 * a mask, a giant outlined watermark drifts in behind it, then the intro and
 * stats settle. On scroll the frame pulls back like the homepage hero.
 */
export function CinematicPageHeader({
  eyebrow,
  title,
  watermark,
  stats,
  align = "left",
  className,
  children,
}: CinematicPageHeaderProps) {
  const root = useRef<HTMLElement>(null);
  const center = align === "center";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const ease = "expo.out";

      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ delay: 0.1 })
          .from("[data-ph-mark]", {
            xPercent: center ? 0 : 8,
            scale: 1.08,
            duration: 2,
            ease: "power3.out",
          })
          .to(
            "[data-ph-char]",
            {
              y: 0,
              yPercent: 0,
              rotate: 0,
              duration: 1,
              ease,
              stagger: 0.035,
            },
            0.05,
          )
          .to(
            "[data-ph-in]",
            { opacity: 1, y: 0, duration: 0.8, ease, stagger: 0.08 },
            0.45,
          )
          .from(
            "[data-ph-rule]",
            { scaleX: 0, duration: 1.2, ease, transformOrigin: "left" },
            0.5,
          );

        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          })
          .to("[data-ph-title]", { yPercent: -12, opacity: 0.35 }, 0)
          .to("[data-ph-mark]", { yPercent: 30, xPercent: -6 }, 0);
      });

      mm.add(MOTION_REDUCED, () => {
        gsap.set("[data-ph-char], [data-ph-in]", {
          y: 0,
          yPercent: 0,
          rotate: 0,
        });
        gsap.to("[data-ph-in]", { opacity: 1, duration: 0.4, stagger: 0.05 });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <header
      ref={root}
      className={cn(
        "relative mb-16 pt-6 md:mb-24",
        center && "text-center",
        className,
      )}
    >
      {watermark && (
        <span
          data-ph-mark=""
          aria-hidden="true"
          className={cn(
            "cine-outline pointer-events-none absolute -top-6 select-none whitespace-nowrap font-heading text-[clamp(7rem,24vw,22rem)] font-bold leading-none tracking-[-0.06em]",
            center ? "left-1/2 -translate-x-1/2" : "-right-4 md:-right-16",
          )}
        >
          {watermark}
        </span>
      )}

      <p
        data-ph-in=""
        className={cn("cine-eyebrow relative mb-8", center && "justify-center")}
        style={FADE_START}
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
        {eyebrow}
      </p>

      <h1
        data-ph-title=""
        className="relative font-heading text-[clamp(3.25rem,10vw,8.5rem)] font-semibold leading-[0.9] tracking-[-0.055em]"
      >
        <span className="sr-only">{title}</span>
        <span
          aria-hidden="true"
          className="-mb-[0.12em] block overflow-hidden pb-[0.12em]"
        >
          {title.split(" ").map((word, w) => (
            <span key={w} className="inline-block whitespace-nowrap">
              {w > 0 && <span className="inline-block">&nbsp;</span>}
              {Array.from(word).map((char, c) => (
                <span
                  key={c}
                  data-ph-char=""
                  // Gradient per glyph: background-clip on a parent doesn't
                  // paint through transformed children.
                  className={cn(
                    "inline-block origin-bottom-left",
                    w === 0 && c === 0 ? "cine-accent-text" : "cine-title",
                  )}
                  style={CHAR_START}
                >
                  {char}
                </span>
              ))}
            </span>
          ))}
        </span>
      </h1>

      <div
        data-ph-rule=""
        aria-hidden="true"
        className={cn(
          "relative mt-10 h-px w-full max-w-md bg-gradient-to-r from-primary via-[#7c5cff]/60 to-transparent",
          center && "mx-auto",
        )}
      />

      {children && (
        <div
          data-ph-in=""
          className={cn(
            "relative mt-8 max-w-[52ch] text-lg leading-relaxed text-muted-foreground md:text-xl",
            center && "mx-auto",
          )}
          style={LEAD_START}
        >
          {children}
        </div>
      )}

      {stats && stats.length > 0 && (
        <dl
          data-ph-in=""
          className={cn(
            "relative mt-10 flex flex-wrap gap-x-10 gap-y-4",
            center && "justify-center",
          )}
          style={FADE_START}
        >
          {stats.map(([value, label]) => (
            <div key={label} className="flex items-baseline gap-2">
              <dt className="sr-only">{label}</dt>
              <dd className="cine-accent-text font-mono text-3xl font-semibold tabular-nums tracking-tight">
                {value}
              </dd>
              <dd
                aria-hidden="true"
                className="font-mono text-xs uppercase tracking-[0.2em] text-subtle"
              >
                {label}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
