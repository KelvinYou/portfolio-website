"use client";

import { MOTION_OK, MOTION_REDUCED, gsap, useGSAP } from "@/lib/gsap";

/** Frame zero of the title entrance, server-rendered so nothing flashes. */
const WORD_START = { transform: "translateY(105%)" } as const;
const FADE_START = { opacity: 0, transform: "translateY(14px)" } as const;

/**
 * The article title, a word at a time out of its own mask so long titles can
 * wrap freely. Screen readers get the sentence whole.
 */
export function ArticleTitle({ title }: { title: string }) {
  const words = title.split(" ");
  return (
    <h1 className="mt-4 text-balance font-heading text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.045em] sm:text-[3.5rem]">
      <span className="sr-only">{title}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={i}>
            <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
              <span
                data-ap-word=""
                className="cine-title inline-block"
                style={WORD_START}
              >
                {word}
              </span>
            </span>
            {i < words.length - 1 && " "}
          </span>
        ))}
      </span>
    </h1>
  );
}

/** Spread onto anything that should settle in after the title. */
export const ARTICLE_FADE = { "data-ap-in": "", style: FADE_START } as const;
/** For the lead paragraph, an LCP candidate: paints at full opacity, only moves. */
export const ARTICLE_LEAD = {
  "data-ap-in": "",
  style: { transform: "translateY(14px)" },
} as const;

/**
 * Header entrance, cover reveal and the reading-progress light for one
 * article. The body's block entrances live in `article-body-motion.ts`.
 */
export function useArticleMotion(scope: React.RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const ease = "expo.out";

      // Progress is information, not decoration: it runs for everyone.
      gsap.to("[data-ap-progress]", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-ap-body]",
          start: "top 30%",
          end: "bottom bottom",
          scrub: 0.3,
        },
      });

      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ delay: 0.05 })
          .to("[data-ap-word]", {
            y: 0,
            duration: 1,
            ease,
            stagger: 0.04,
          })
          .to(
            "[data-ap-in]",
            { opacity: 1, y: 0, duration: 0.8, ease, stagger: 0.07 },
            0.25,
          )
          .from(
            "[data-ap-cover]",
            {
              clipPath: "inset(18% 12% 18% 12% round 2rem)",
              duration: 1.6,
              ease: "expo.inOut",
            },
            0.3,
          )
          .from(
            "[data-ap-cover] img",
            { scale: 1.25, duration: 2, ease: "power3.out" },
            0.3,
          );

        gsap.to("[data-ap-cover] img", {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-ap-cover]",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      mm.add(MOTION_REDUCED, () => {
        gsap.set("[data-ap-word], [data-ap-in]", { y: 0 });
        gsap.to("[data-ap-in]", { opacity: 1, duration: 0.3 });
      });

      return () => mm.revert();
    },
    { scope },
  );
}
