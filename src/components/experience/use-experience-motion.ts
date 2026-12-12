"use client";

import type { RefObject } from "react";
import {
  MOTION_OK,
  MOTION_REDUCED,
  ScrollTrigger,
  gsap,
  useGSAP,
} from "@/lib/gsap";
import { countUp } from "@/lib/count-up";

/** Card hook-ups, set in `experience-entry.tsx`. */
export const ROLE_CARD = "[data-role-card]";
const TITLE_WORD = "[data-word]";
const RISE = "[data-rise]";
const COUNT = "[data-count]";

/**
 * The experience section's choreography:
 *
 * - **Active chapter** — which role sits at the reading line. Runs under every
 *   motion preference: it is information (the rail highlights it), not effect.
 * - **Spine** — the chapter rail's accent line scrubs down as the roles pass.
 * - **Entrances** — each card opens from a clipped band, its title rises a word
 *   at a time, then its body lines follow and the measured numbers roll up.
 *   Only below the fold and only when motion is allowed; the server-rendered
 *   card is complete, so nothing depends on the animation finishing.
 */
export function useExperienceMotion(
  scope: RefObject<HTMLElement | null>,
  onActive: (index: number) => void,
) {
  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(ROLE_CARD, scope.current);

      cards.forEach((card, index) => {
        ScrollTrigger.create({
          trigger: card,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && onActive(index),
        });
      });

      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const list =
          scope.current?.querySelector<HTMLElement>("[data-role-list]");
        const spine = scope.current?.querySelector<HTMLElement>("[data-spine]");
        if (list && spine) {
          gsap.fromTo(
            spine,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: list,
                start: "top 55%",
                end: "bottom 55%",
                scrub: 0.6,
              },
            },
          );
        }

        const restores: Array<() => void> = [];
        const belowFold = (el: Element) =>
          el.getBoundingClientRect().top > window.innerHeight * 0.9;

        cards.filter(belowFold).forEach((card) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: card, start: "top 85%", once: true },
          });

          tl.fromTo(
            card,
            { clipPath: "inset(14% 5% 0% 5% round 1.5rem)", y: 70, opacity: 0 },
            {
              clipPath: "inset(0% 0% 0% 0% round 1.5rem)",
              y: 0,
              opacity: 1,
              duration: 1.25,
              ease: "expo.out",
              clearProps: "clipPath,transform,opacity",
            },
          )
            .from(
              card.querySelectorAll(TITLE_WORD),
              {
                yPercent: 115,
                rotate: 4,
                duration: 1,
                ease: "expo.out",
                stagger: 0.06,
              },
              0.15,
            )
            .from(
              card.querySelectorAll(RISE),
              {
                y: 22,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
                stagger: 0.07,
              },
              0.3,
            );

          card
            .querySelectorAll<HTMLElement>(COUNT)
            .forEach((el) => restores.push(countUp(el, tl, 0.45)));
        });

        // Fonts and logos settle after first layout.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => restores.forEach((restore) => restore());
      });

      return () => mm.revert();
    },
    { scope },
  );
}

/** Slides the chapter rail's year stack to the active role. */
export function useYearStack(
  stack: RefObject<HTMLElement | null>,
  active: number,
  count: number,
) {
  useGSAP(
    () => {
      if (!stack.current || count === 0) return;
      const reduced = window.matchMedia(MOTION_REDUCED).matches;
      gsap.to(stack.current, {
        yPercent: (-100 / count) * active,
        duration: reduced ? 0 : 0.9,
        ease: "expo.out",
        overwrite: true,
      });
    },
    { dependencies: [active, count] },
  );
}
