"use client";

import type { RefObject } from "react";
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

/**
 * Scroll entrances for the MDX body, one per top-level block, chosen by what
 * the block is (the owner chose full-body motion on 2026-12-10):
 *
 * - paragraphs rise; list items and table rows follow one another in
 * - headings wipe in from the left; blockquotes slide in with their rule lit
 * - figures open from a clipped frame and inline diagrams draw their strokes
 * - code blocks wipe open like a terminal; rules draw across
 *
 * Only blocks below the fold, only under `MOTION_OK`, each once. The server
 * page is complete; print CSS overrides any start state still pending.
 */

const STROKED = "path, line, polyline, polygon, rect, circle, ellipse";
/** Diagrams busier than this skip the draw — it would read as noise. */
const MAX_DRAWN = 240;

function isStroked(el: SVGElement) {
  const style = getComputedStyle(el);
  return style.stroke !== "none" && Number.parseFloat(style.strokeWidth) > 0;
}

function enter(block: HTMLElement) {
  const tl = gsap.timeline({
    scrollTrigger: { trigger: block, start: "top 88%", once: true },
    defaults: { ease: "expo.out" },
  });
  const tag = block.tagName;

  if (/^H[1-6]$/.test(tag)) {
    tl.from(block, {
      clipPath: "inset(0% 100% 0% 0%)",
      x: -24,
      duration: 1.1,
      clearProps: "clipPath,transform",
    });
  } else if (tag === "UL" || tag === "OL") {
    tl.from(block.children, {
      x: -16,
      opacity: 0,
      duration: 0.8,
      stagger: 0.08,
      clearProps: "transform,opacity",
    });
  } else if (tag === "BLOCKQUOTE") {
    tl.from(block, {
      x: 24,
      opacity: 0,
      duration: 1,
      clearProps: "transform,opacity",
    }).from(
      block,
      {
        borderLeftColor: "#00f0ff",
        duration: 1.8,
        ease: "power2.out",
        clearProps: "borderLeftColor",
      },
      0.2,
    );
  } else if (tag === "FIGURE") {
    const frame = block.firstElementChild as HTMLElement | null;
    tl.from(block, {
      y: 40,
      opacity: 0,
      duration: 1,
      clearProps: "transform,opacity",
    });
    if (frame) {
      tl.from(
        frame,
        {
          clipPath: "inset(10% 10% 10% 10% round 0.75rem)",
          duration: 1.3,
          ease: "expo.inOut",
          clearProps: "clipPath",
        },
        0,
      ).from(
        frame.querySelectorAll("img"),
        { scale: 1.12, duration: 1.6, clearProps: "scale" },
        0,
      );
    }
    const strokes = Array.from(
      block.querySelectorAll<SVGGeometryElement>(STROKED),
    ).filter(isStroked);
    // Drawing works by rewriting the dash pattern, so a line that is dashed by
    // design would come out solid. Only solid strokes draw; dashed ones fade.
    const solid = strokes.filter(
      (el) => getComputedStyle(el).strokeDasharray === "none",
    );
    const dashed = strokes.filter((el) => !solid.includes(el));
    const resetDash = () =>
      solid.forEach((el) => {
        el.style.removeProperty("stroke-dasharray");
        el.style.removeProperty("stroke-dashoffset");
      });
    if (strokes.length > 0 && strokes.length <= MAX_DRAWN) {
      tl.from(
        solid,
        {
          drawSVG: "0%",
          duration: 1.2,
          ease: "power2.inOut",
          stagger: { amount: 0.8 },
          onComplete: resetDash,
          onInterrupt: resetDash,
        },
        0.4,
      ).from(
        dashed,
        {
          opacity: 0,
          duration: 0.9,
          stagger: { amount: 0.6 },
          clearProps: "opacity",
        },
        0.7,
      );
    }
  } else if (tag === "HR") {
    tl.from(block, {
      scaleX: 0,
      transformOrigin: "left",
      duration: 1.2,
      clearProps: "transform",
    });
  } else if (block.querySelector(":scope > pre, :scope > div > pre")) {
    // Code block: the frame wipes open left to right, then the code settles.
    tl.from(block, {
      clipPath: "inset(0% 100% 0% 0% round 0.375rem)",
      duration: 1,
      ease: "expo.inOut",
      clearProps: "clipPath",
    }).from(
      block.querySelectorAll("pre"),
      { y: 12, opacity: 0, duration: 0.7, clearProps: "transform,opacity" },
      0.55,
    );
  } else if (block.querySelector(":scope > table")) {
    tl.from(block.querySelectorAll("tr"), {
      y: 14,
      opacity: 0,
      duration: 0.7,
      stagger: 0.05,
      clearProps: "transform,opacity",
    });
  } else {
    tl.from(block, {
      y: 28,
      opacity: 0,
      duration: 1,
      clearProps: "transform,opacity",
    });
  }
}

export function useArticleBodyMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const body =
          scope.current?.querySelector<HTMLElement>("[data-ap-body]");
        if (!body) return;
        const belowFold = (el: Element) =>
          el.getBoundingClientRect().top > window.innerHeight * 0.92;

        // The MDX renderer wraps the post in `.mdx-content`; its children are
        // the blocks.
        const content =
          body.querySelector<HTMLElement>(":scope > .mdx-content") ?? body;
        Array.from(content.children)
          .filter((el): el is HTMLElement => el instanceof HTMLElement)
          .filter(belowFold)
          .forEach(enter);

        // Images, diagrams and fonts settle after first layout.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });

      return () => mm.revert();
    },
    { scope },
  );
}
