"use client";

import { useState, type RefObject } from "react";

import { countUp } from "@/lib/count-up";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";

/**
 * GSAP choreography for the assistant. Content always renders visible; every
 * hidden start state is applied client-side inside `MOTION_OK`, so reduced
 * motion (and a failed script) shows the finished chat.
 */

const EXPO = "expo.out";

// Messages remount when the dialog reopens; each one enters only once.
const entered = new Set<string>();

/** True on the first mount of `id` in this page session, false after. */
export function useFirstMount(id: string): boolean {
  const [fresh] = useState(() => {
    const first = !entered.has(id);
    entered.add(id);
    return first;
  });
  return fresh;
}

/** Marks ids as already entered (a conversation restored from storage). */
export function markEntered(ids: string[]) {
  for (const id of ids) entered.add(id);
}

/** Forgets entered ids, so a new conversation choreographs from scratch. */
export function resetEntered() {
  entered.clear();
}

/** Dialog opening: the panel irises open, then header, body and composer. */
export function usePanelIntro(stage: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const el = stage.current;
      const panel = el?.parentElement;
      if (!el || !panel) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ defaults: { ease: EXPO } });
        tl.fromTo(
          panel,
          { clipPath: "inset(46% 30% 46% 30% round 32px)", opacity: 0.4 },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            opacity: 1,
            duration: 0.9,
            clearProps: "clipPath,opacity",
          },
        )
          .from(
            "[data-intro='head'] > *",
            { y: -14, opacity: 0, stagger: 0.06, duration: 0.7 },
            0.25,
          )
          .from(
            "[data-intro='body']",
            {
              y: 28,
              opacity: 0,
              filter: "blur(10px)",
              duration: 0.9,
              clearProps: "filter",
            },
            0.32,
          )
          .from(
            "[data-intro='foot']",
            { y: 40, opacity: 0, duration: 0.8 },
            0.4,
          );
      });
      return () => mm.revert();
    },
    { scope: stage },
  );
}

/** Opening screen: core blooms, title rises a word at a time, starters slide. */
export function useEmptyIntro(root: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: EXPO }, delay: 0.35 })
          .from("[data-e='core']", {
            scale: 0,
            rotate: -180,
            opacity: 0,
            duration: 1.2,
            ease: "back.out(1.6)",
          })
          .from(
            "[data-e='word']",
            { yPercent: 110, rotate: 4, duration: 0.9, stagger: 0.06 },
            0.2,
          )
          .from("[data-e='caption']", { opacity: 0, y: 12, duration: 0.8 }, 0.5)
          .from(
            "[data-e='starter']",
            { x: -32, opacity: 0, duration: 0.8, stagger: 0.08 },
            0.6,
          );
      });
      return () => mm.revert();
    },
    { scope: root },
  );
}

/** A turn arriving: the user's flies in from the right, the answer unfolds. */
export function useTurnEnter(
  root: RefObject<HTMLDivElement | null>,
  role: "user" | "assistant",
  enabled: boolean,
) {
  useGSAP(
    () => {
      if (!enabled) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        if (role === "user") {
          gsap.from(root.current, {
            x: 60,
            y: 12,
            scale: 0.85,
            opacity: 0,
            transformOrigin: "100% 100%",
            duration: 0.7,
            ease: "back.out(1.5)",
          });
          return;
        }
        gsap
          .timeline({ defaults: { ease: EXPO } })
          .from("[data-t='core']", {
            scale: 0,
            rotate: -120,
            duration: 0.8,
            ease: "back.out(2)",
          })
          .from(root.current, { "--rail": 0, duration: 1 }, 0)
          .from("[data-t='words']", { opacity: 0, x: -10, duration: 0.6 }, 0.1);
      });
      return () => mm.revert();
    },
    { scope: root },
  );
}

/** Answer cards dealing in, then every measured number rolling up. */
export function useCardsEnter(
  root: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  useGSAP(
    () => {
      if (!enabled) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cards = gsap.utils.toArray<HTMLElement>(
          ":scope > *",
          root.current,
        );
        const tl = gsap.timeline({ defaults: { ease: EXPO } });
        tl.from(cards, {
          y: 36,
          rotateX: -14,
          opacity: 0,
          clipPath: "inset(0% 0% 100% 0% round 24px)",
          transformPerspective: 900,
          transformOrigin: "50% 0%",
          duration: 1,
          stagger: 0.14,
          clearProps: "clipPath,transform",
        });
        const restores = gsap.utils
          .toArray<HTMLElement>("[data-count]", root.current)
          .map((el, i) => countUp(el, tl, 0.35 + i * 0.08));
        return () => restores.forEach((restore) => restore());
      });
      return () => mm.revert();
    },
    { scope: root },
  );
}

/** Suggested next questions popping in as a row. */
export function usePopIn(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-pop]", {
          scale: 0.7,
          y: 10,
          opacity: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: "back.out(1.8)",
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
}
