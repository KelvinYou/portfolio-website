"use client";

import { gsap } from "@/lib/gsap";

const CORE = "[data-dock-core]";
const SHELL = "[data-dock-shell]";

/**
 * The dock changing place (hero field ⇄ corner pill): a clone of the core
 * flies on a curve from where it was to where the new dock's core sits, with
 * a comet trail, while the new dock grows in around the landing point. The
 * real core stays hidden until the clone lands. Returns the cleanup.
 *
 * Call after the new dock is committed (layout effect), with the old core's
 * rect captured before the switch. Motion-allowed callers only.
 */
export function flyCore(from: DOMRect, toPill: boolean): () => void {
  const target = document.querySelector<HTMLElement>(CORE);
  const shell = document.querySelector<HTMLElement>(SHELL);
  if (!target || !shell) return () => {};
  const to = target.getBoundingClientRect();

  const ghost = target.cloneNode(true) as HTMLElement;
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    zIndex: "60",
    pointerEvents: "none",
    filter: "drop-shadow(0 0 14px rgba(0,240,255,0.9))",
  });
  ghost.setAttribute("aria-hidden", "true");
  ghost.removeAttribute("data-dock-core");
  document.body.appendChild(ghost);

  const dx = to.left - from.left;
  const dy = to.top - from.top;

  const ctx = gsap.context(() => {
    gsap.set(target, { opacity: 0 });
    const tl = gsap.timeline({
      onComplete: () => {
        ghost.remove();
        gsap.set(target, { clearProps: "opacity" });
      },
    });
    // Different eases on each axis bend the path into an arc.
    tl.to(ghost, { x: dx, duration: 0.85, ease: "power2.inOut" }, 0)
      .to(
        ghost,
        { y: dy, duration: 0.85, ease: toPill ? "power3.in" : "power3.out" },
        0,
      )
      .to(
        ghost,
        {
          keyframes: { scale: [1, 1.9, 1], rotate: [0, 200, 360] },
          duration: 0.85,
          ease: "none",
        },
        0,
      )
      .set(target, { opacity: 1 }, 0.85)
      .fromTo(
        target,
        { scale: 1.5 },
        {
          scale: 1,
          duration: 0.6,
          ease: "elastic.out(1, 0.45)",
          clearProps: "transform",
        },
        0.85,
      );

    // The new dock grows in toward where the core lands.
    const others = Array.from(shell.children).filter(
      (el) => !el.contains(target),
    );
    if (toPill) {
      tl.fromTo(
        shell,
        { clipPath: "inset(0% 0% 0% 100% round 999px)", opacity: 0.4 },
        {
          clipPath: "inset(0% 0% 0% 0% round 999px)",
          opacity: 1,
          duration: 0.55,
          ease: "expo.out",
          clearProps: "clipPath,opacity",
        },
        0.55,
      );
    } else {
      const field = target.closest("form");
      if (field) {
        tl.fromTo(
          field,
          { clipPath: "inset(0% 100% 0% 0% round 16px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 16px)",
            duration: 0.7,
            ease: "expo.out",
            clearProps: "clipPath",
          },
          0.6,
        );
      }
      tl.from(
        others,
        { y: 12, opacity: 0, duration: 0.5, stagger: 0.06, ease: "expo.out" },
        0.8,
      );
    }
  });

  return () => {
    ctx.revert();
    ghost.remove();
  };
}
