"use client";

import type { RefObject } from "react";
import {
  DRAWN_RULE_ATTR,
  MOTION_OK,
  ScrollTrigger,
  gsap,
  useGSAP,
} from "@/lib/gsap";

/**
 * Scrubs every `[data-drawn-rule]` inside `scope` from 0 to full length as it
 * crosses the viewport. The attribute value picks the axis: `"x"` draws left to
 * right, `"y"` top to bottom.
 *
 * The drawn line is an accent laid over a hairline that is already visible, so
 * a reader who never scrolls, prints, or asked for reduced motion still sees
 * the complete rule underneath. Nothing the reader needs is ever hidden.
 *
 * Pass `dependencies` when the scope's content changes (a disclosure opening)
 * so new rules are picked up and trigger positions are recalculated.
 */
export function useScrollDrawnRules(
  scope: RefObject<HTMLElement | null>,
  dependencies: unknown[] = [],
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const rules = gsap.utils.toArray<HTMLElement>(
          `[${DRAWN_RULE_ATTR}]`,
          scope.current,
        );

        for (const rule of rules) {
          const vertical = rule.getAttribute(DRAWN_RULE_ATTR) === "y";
          gsap.fromTo(rule, vertical ? { scaleY: 0 } : { scaleX: 0 }, {
            ...(vertical ? { scaleY: 1 } : { scaleX: 1 }),
            ease: "none",
            scrollTrigger: {
              trigger: rule,
              start: vertical ? "top 80%" : "top 90%",
              end: vertical ? "bottom 45%" : "top 55%",
              scrub: 0.6,
            },
          });
        }

        // A disclosure moves everything below it; recalc after it settles.
        ScrollTrigger.refresh();
      });

      return () => mm.revert();
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}
