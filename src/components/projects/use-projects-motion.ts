"use client";

import type { RefObject } from "react";
import { countUp } from "@/lib/count-up";
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

/**
 * The /projects ledger's choreography, all under `MOTION_OK`:
 *
 * - **Features** (`[data-feature]`) open their cover from the side it sits on,
 *   the title rises a word at a time, the rest follows and outcomes roll up.
 *   The art inside the cover drifts against the scroll.
 * - **Tiles** (`[data-tile]`) tip up into place in batches as the grid enters.
 *
 * Entrances apply only below the fold; the server-rendered page is complete.
 */
export function useProjectsMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const root = scope.current;
        if (!root) return;
        const restores: Array<() => void> = [];
        const belowFold = (el: Element) =>
          el.getBoundingClientRect().top > window.innerHeight * 0.9;

        gsap.utils
          .toArray<HTMLElement>("[data-feature]", root)
          .forEach((feature) => {
            const cover = feature.querySelector<HTMLElement>("[data-cover]");
            const art = feature.querySelector<HTMLElement>("[data-cover-img]");

            if (art && !cover?.querySelector("button")) {
              gsap.fromTo(
                art,
                { yPercent: -7 },
                {
                  yPercent: 7,
                  ease: "none",
                  scrollTrigger: {
                    trigger: feature,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }

            if (!cover || !art || !belowFold(feature)) return;

            const fromRight = feature.dataset.feature === "right";
            const tl = gsap.timeline({
              defaults: { ease: "power3.out" },
              scrollTrigger: { trigger: feature, start: "top 88%", once: true },
            });

            tl.addLabel("open")
              .fromTo(
                cover,
                {
                  clipPath: fromRight
                    ? "inset(0% 0% 0% 100%)"
                    : "inset(0% 100% 0% 0%)",
                },
                {
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: 0.95,
                  clearProps: "clipPath",
                },
                "open",
              )
              .from(art, { scale: 1.12, duration: 1.25 }, "open")
              .from(
                feature.querySelectorAll("[data-word]"),
                {
                  yPercent: 110,
                  duration: 0.72,
                  stagger: 0.06,
                },
                "open+=0.08",
              )
              .from(
                feature.querySelectorAll("[data-rise]"),
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.68,
                  stagger: 0.055,
                },
                "open+=0.16",
              );

            feature
              .querySelectorAll<HTMLElement>("[data-count]")
              .forEach((el) => restores.push(countUp(el, tl, 0.35)));
          });

        const tiles = gsap.utils
          .toArray<HTMLElement>("[data-tile]", root)
          .filter(belowFold);
        if (tiles.length) {
          // Hidden up front (only these, only now) so nothing blinks out on enter.
          gsap.set(tiles, {
            transformPerspective: 900,
            y: 70,
            rotateX: -14,
            opacity: 0,
          });
          ScrollTrigger.batch(tiles, {
            start: "top 92%",
            once: true,
            onEnter: (batch) => {
              const tl = gsap.timeline();
              tl.to(batch, {
                y: 0,
                rotateX: 0,
                opacity: 1,
                duration: 1.1,
                ease: "expo.out",
                stagger: 0.12,
                clearProps: "transform,opacity",
              });
              batch.forEach((tile) =>
                tile
                  .querySelectorAll<HTMLElement>("[data-count]")
                  .forEach((el) => restores.push(countUp(el, tl, 0.25))),
              );
            },
          });
        }
        return () => restores.forEach((restore) => restore());
      });

      return () => mm.revert();
    },
    { scope },
  );
}
