"use client";

import type { RefObject } from "react";
import { countUp } from "@/lib/count-up";
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

/**
 * The /projects ledger's choreography, all under `MOTION_OK`:
 *
 * - **Group notes** (`[data-lit]`) light up a word at a time, scrubbed by the
 *   scroll. They start at half strength (still over 3:1), never hidden.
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
          .toArray<HTMLElement>("[data-lit]", root)
          .filter(belowFold)
          .forEach((note) => {
            gsap.fromTo(
              note.querySelectorAll("[data-lit-word]"),
              // 0.5 keeps 48px/30px type over 3:1 in both themes.
              { opacity: 0.5 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: {
                  trigger: note,
                  start: "top 85%",
                  end: "bottom 45%",
                  scrub: 0.5,
                },
              },
            );
          });

        gsap.utils
          .toArray<HTMLElement>("[data-feature]", root)
          .forEach((feature) => {
            const cover = feature.querySelector<HTMLElement>("[data-cover]");
            const art = feature.querySelector<HTMLElement>("[data-cover-img]");

            if (art) {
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

            if (!cover || !belowFold(feature)) return;

            const fromRight = feature.dataset.feature === "right";
            const tl = gsap.timeline({
              scrollTrigger: { trigger: feature, start: "top 80%", once: true },
            });

            tl.fromTo(
              cover,
              {
                clipPath: fromRight
                  ? "inset(0% 0% 0% 100% round 1.75rem)"
                  : "inset(0% 100% 0% 0% round 1.75rem)",
              },
              {
                clipPath: "inset(0% 0% 0% 0% round 1.75rem)",
                duration: 1.5,
                ease: "expo.inOut",
                clearProps: "clipPath",
              },
            )
              .from(
                cover.querySelectorAll("img"),
                {
                  scale: 1.35,
                  duration: 1.8,
                  ease: "expo.out",
                  clearProps: "scale",
                },
                0,
              )
              .from(
                feature.querySelectorAll("[data-word]"),
                {
                  yPercent: 110,
                  rotate: 5,
                  duration: 1,
                  ease: "expo.out",
                  stagger: 0.07,
                },
                0.35,
              )
              .from(
                feature.querySelectorAll("[data-rise]"),
                {
                  y: 26,
                  opacity: 0,
                  duration: 0.9,
                  ease: "power3.out",
                  stagger: 0.08,
                },
                0.5,
              );

            feature
              .querySelectorAll<HTMLElement>("[data-count]")
              .forEach((el) => restores.push(countUp(el, tl, 0.8)));
          });

        const tiles = gsap.utils
          .toArray<HTMLElement>("[data-tile]", root)
          .filter(belowFold);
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

        document.fonts?.ready.then(() => ScrollTrigger.refresh());
        return () => restores.forEach((restore) => restore());
      });

      return () => mm.revert();
    },
    { scope },
  );
}
