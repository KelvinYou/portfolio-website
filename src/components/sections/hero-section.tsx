"use client";

import { Fragment, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { HeroVisual } from "@/components/sections/hero-visual";
import { HeroAsk } from "@/components/sections/hero-ask";
import { HeroActions } from "@/components/sections/hero-actions";
import { HERO_ACTIONS_ATTR } from "@/lib/use-hero-actions-in-view";
import { personalInfo } from "@/constants";
import { cn } from "@/lib/utils";
import { MOTION_OK, MOTION_REDUCED, gsap, useGSAP } from "@/lib/gsap";
import type { MascotPose } from "@/types";

/**
 * Server-rendered start state for the entrance, so the first paint already
 * matches frame zero of the GSAP timeline and nothing flashes before hydration.
 */
const CHAR_START = { transform: "translateY(115%) rotate(6deg)" } as const;
const FADE_START = { opacity: 0, transform: "translateY(18px)" } as const;

/**
 * Opening shot. The name arrives a letter at a time at poster scale over a
 * dark particle field, the mascot steps out of a halo of light, and on scroll
 * the whole frame pulls back — name lifting and dimming, mascot sinking — so
 * the page reads as a camera move into the work below.
 */
export function HeroSection() {
  const t = useTranslations("hero");
  const [hoveredPose, setHoveredPose] = useState<MascotPose | null>(null);
  const [focusedPose, setFocusedPose] = useState<MascotPose | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const ease = "expo.out";

      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ delay: 0.15 })
          .from("[data-hero-backdrop]", {
            opacity: 0,
            scale: 1.15,
            duration: 2.4,
            ease: "power2.out",
          })
          .to(
            "[data-hero-char]",
            {
              yPercent: 0,
              y: 0,
              rotate: 0,
              duration: 1.1,
              ease,
              stagger: 0.045,
            },
            0.1,
          )
          .from(
            "[data-hero-halo]",
            { scale: 0.4, opacity: 0, duration: 1.6, ease },
            0.3,
          )
          .to(
            "[data-hero-in]",
            { opacity: 1, y: 0, duration: 0.8, ease, stagger: 0.08 },
            0.6,
          );

        // The pull-back: scrubbed to the hero leaving the viewport.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          })
          .to("[data-hero-copy]", { yPercent: -18, opacity: 0.15 }, 0)
          .to("[data-hero-mascot]", { yPercent: 22, scale: 0.92 }, 0)
          .to("[data-hero-backdrop]", { yPercent: 12, scale: 1.08 }, 0);
      });

      mm.add(MOTION_REDUCED, () => {
        gsap.set("[data-hero-char], [data-hero-in]", {
          y: 0,
          yPercent: 0,
          rotate: 0,
        });
        gsap.to("[data-hero-in]", { opacity: 1, duration: 0.4, stagger: 0.05 });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-24 pt-32 md:py-32"
    >
      {/* Particle field (dark) / soft light wash (light). Decorative. */}
      <div
        data-hero-backdrop=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
      >
        {/* A CSS background rather than next/image: it only exists in the
            dark theme, so light readers never download it. */}
        <div className="absolute inset-0 bg-cover bg-center opacity-75 dark:bg-[url(/images/cinematic/hero-backdrop.jpg)]" />
      </div>

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-6">
          <div data-hero-copy="" className="max-w-3xl">
            <p
              data-hero-in=""
              className="cine-eyebrow mb-8 max-w-xl leading-relaxed after:hidden"
              style={FADE_START}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              {t("role", { title: personalInfo.title })}
            </p>

            {/* The name doesn't translate, so it lives in data.ts. Screen
                readers get it whole; the per-letter spans are for the entrance. */}
            <h1 className="font-heading text-[clamp(3.5rem,11vw,9.5rem)] font-semibold leading-[0.88] tracking-[-0.055em]">
              <span className="sr-only">{personalInfo.name}</span>
              <span
                aria-hidden="true"
                className="-mb-[0.1em] block overflow-hidden pb-[0.1em]"
              >
                {personalInfo.name.split(" ").map((word, w) => (
                  <Fragment key={w}>
                    {w > 0 && <br />}
                    {/* Gradient per letter: background-clip:text on a parent
                        doesn't paint through transformed children. */}
                    <span className="inline-block whitespace-nowrap">
                      {Array.from(word).map((char, c) => (
                        <span
                          key={c}
                          data-hero-char=""
                          className={cn(
                            "inline-block origin-bottom-left",
                            w > 0 ? "cine-accent-text" : "cine-title",
                          )}
                          style={CHAR_START}
                        >
                          {char}
                        </span>
                      ))}
                    </span>
                  </Fragment>
                ))}
              </span>
            </h1>

            {/* The LCP element: full opacity from first paint, only moves.
                An opacity-0 start held mobile LCP at ~7 s, until hydration. */}
            <p
              data-hero-in=""
              className="mt-10 max-w-xl text-xl leading-snug text-foreground/85 md:text-2xl"
              style={{
                transform: FADE_START.transform,
                letterSpacing: "-0.01em",
              }}
            >
              {t("lead", { lead: personalInfo.lead })}
            </p>

            {/* The assistant, inline. Asking opens the full-screen chat. */}
            <div data-hero-in="" className="mt-10 max-w-xl" style={FADE_START}>
              <HeroAsk />
            </div>

            <div
              {...{ [HERO_ACTIONS_ATTR]: "" }}
              data-hero-in=""
              className="mt-6 flex flex-wrap items-center gap-3"
              style={FADE_START}
            >
              <HeroActions
                setHoveredPose={setHoveredPose}
                setFocusedPose={setFocusedPose}
              />
            </div>
          </div>

          <div data-hero-mascot="" className="relative">
            {/* Halo: a lit disc and a slow conic ring behind the mascot. */}
            <div
              data-hero-halo=""
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[115%] -translate-x-1/2 -translate-y-1/2"
            >
              <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,var(--glow-a),transparent_68%)] blur-2xl" />
              <div className="absolute inset-[18%] animate-[spin_24s_linear_infinite] rounded-full border border-transparent [background:conic-gradient(from_0deg,transparent,var(--primary),transparent_30%,#7c5cff,transparent_60%)_border-box] [mask:linear-gradient(#000_0_0)_padding-box_exclude,linear-gradient(#000_0_0)] motion-reduce:animate-none" />
            </div>
            <HeroVisual pose={hoveredPose ?? focusedPose ?? "work"} />
          </div>
        </div>
      </div>

      {/* Scroll cue: a light running down a short rail. */}
      <div
        aria-hidden="true"
        className="absolute bottom-8 left-1/2 hidden h-14 w-px -translate-x-1/2 overflow-hidden bg-border md:block"
      >
        <span className="absolute inset-x-0 top-0 h-1/2 animate-[cine-cue_2.2s_ease-in-out_infinite] bg-gradient-to-b from-transparent to-primary motion-reduce:animate-none" />
      </div>
    </section>
  );
}
