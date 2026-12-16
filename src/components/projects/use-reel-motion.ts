"use client";

import { useRef, type RefObject } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

export function useReelMotion(
  scope: RefObject<HTMLElement | null>,
  index: number,
) {
  const last = useRef(index);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.to("[data-camera]", {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top 56px",
            end: "bottom top",
            scrub: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope },
  );

  useGSAP(
    () => {
      const previous = last.current;
      last.current = index;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const frames = scope.current!.querySelectorAll("[data-frame]");
        const track = scope.current!.querySelectorAll("[data-track]")[index];
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        // Leave the first paint readable. Only a manual cut masks the title.
        if (previous === index) {
          tl.from(
            frames[index],
            { scale: 1.09, duration: 2, ease: "power2.out" },
            0,
          ).from("[data-rule]", { scaleX: 0, duration: 0.8 }, 0);
        } else {
          tl.addLabel("cut")
            .fromTo(
              frames[previous],
              { opacity: 1 },
              { opacity: 0, scale: 1.05, duration: 0.7, ease: "power1.inOut" },
              "cut",
            )
            .from(
              frames[index],
              { opacity: 0, duration: 0.62, ease: "power1.inOut" },
              "cut",
            )
            .from(frames[index], { scale: 1.14, duration: 1.25 }, "cut")
            .from(
              "[data-reel-word]",
              { yPercent: 115, stagger: 0.05, duration: 0.64 },
              "cut",
            )
            .from(
              "[data-pitch]",
              { opacity: 0, y: 8, duration: 0.5 },
              "cut+=0.16",
            );
        }
        tl.from(track, { scaleX: 0, duration: 0.8 }, 0);
      });
      return () => mm.revert();
    },
    { scope, dependencies: [index], revertOnUpdate: true },
  );
}
