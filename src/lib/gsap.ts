"use client";

import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

/**
 * The one place GSAP plugins are registered. Every component imports gsap from
 * here so registration happens once, client-side only.
 *
 * GSAP owns scroll and entrance motion (DrawSVG draws article diagrams); Framer Motion
 * still owns disclosure (menus, sheets, earlier roles). The visibility rule in
 * docs/design-system.md applies to both: content renders visible, and scroll
 * motion only draws decoration over it.
 */
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, useGSAP);

/** Media queries for `gsap.matchMedia()`; the reduced branch skips scroll motion. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const MOTION_REDUCED = "(prefers-reduced-motion: reduce)";

/** Marks a decorative accent line that `useScrollDrawnRules` scrubs in. */
export const DRAWN_RULE_ATTR = "data-drawn-rule";

export { gsap, ScrollTrigger, useGSAP };
