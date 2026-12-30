"use client";

import { useRef } from "react";
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

/**
 * The homepage's cinematic layer: a fixed atmosphere (light pools + grain)
 * behind the page, and one scroll choreographer that drives every reveal and
 * parallax by data attribute, so sections declare motion without owning it.
 *
 * - `data-reveal` — rises, unblurs and fades in once as it enters.
 * - `data-reveal="stagger"` — same, applied to each direct child in turn.
 * - `data-parallax="0.15"` — drifts against the scroll by that fraction.
 *
 * Content is server-rendered visible; the hidden start state is applied only
 * on the client, only below the fold, and only when motion is allowed. Print
 * and reduced-motion readers get the finished page.
 */
export function Atmosphere({
  children,
  still = false,
}: {
  children: React.ReactNode;
  /** Reading pages: the same light, with no reveals, parallax or drift. */
  still?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (still) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const belowFold = (el: Element) =>
          el.getBoundingClientRect().top > window.innerHeight * 0.9;

        gsap.utils
          .toArray<HTMLElement>("[data-reveal]", root.current)
          .filter(belowFold)
          .forEach((el) => {
            const targets =
              el.dataset.reveal === "stagger" ? Array.from(el.children) : el;
            gsap.from(targets, {
              y: 48,
              opacity: 0,
              filter: "blur(8px)",
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.09,
              clearProps: "filter",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          });

        gsap.utils
          .toArray<HTMLElement>("[data-parallax]", root.current)
          .forEach((el) => {
            const speed = Number(el.dataset.parallax) || 0.15;
            gsap.to(el, {
              yPercent: -speed * 100,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            });
          });

        // Fonts and lazy images move things after first layout.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative">
      <div className="cine-backdrop" aria-hidden="true" />
      <div className="cine-grain" aria-hidden="true" />
      <div className="relative z-[2]">{children}</div>
    </div>
  );
}

/** Pointer handler for `.cine-spotlight`: moves the light under the cursor. */
export function moveSpotlight(event: React.PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    "--mx",
    `${event.clientX - rect.left}px`,
  );
  event.currentTarget.style.setProperty(
    "--my",
    `${event.clientY - rect.top}px`,
  );
}
