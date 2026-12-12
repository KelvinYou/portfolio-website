"use client";

import type { gsap } from "@/lib/gsap";

/** `20,000+` → number `20000`, decimals 0, commas yes, suffix `+`. */
const NUMBER = /^(\d[\d,]*(?:\.\d+)?)([^]*)$/;

/**
 * Rolls a measured token up from zero once. Years (`2023`) and single digits
 * are left alone — counting up to a date reads as a glitch, not a result.
 * Returns the restore function so a reverted context leaves the true text.
 */
export function countUp(el: HTMLElement, tl: gsap.core.Timeline, at: number) {
  const original = el.textContent ?? "";
  const match = original.match(NUMBER);
  if (!match) return () => {};

  const [, digits, suffix] = match;
  const target = Number.parseFloat(digits.replace(/,/g, ""));
  const isYear = /^(19|20)\d\d$/.test(digits) && !suffix.trim();
  if (!Number.isFinite(target) || target < 2 || isYear) return () => {};

  const decimals = digits.split(".")[1]?.length ?? 0;
  const grouped = digits.includes(",");
  const format = (v: number) =>
    v.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: grouped,
    }) + suffix;

  // Lock the width so the line doesn't reflow while the digits roll.
  const counter = { v: 0 };
  tl.add(() => {
    el.style.display = "inline-block";
    el.style.minWidth = `${el.getBoundingClientRect().width}px`;
  }, at).fromTo(
    counter,
    { v: 0 },
    {
      v: target,
      duration: 1.4,
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = format(counter.v);
      },
      onComplete: () => {
        el.textContent = original;
        el.style.removeProperty("min-width");
        el.style.removeProperty("display");
      },
    },
    at,
  );

  return () => {
    el.textContent = original;
    el.style.removeProperty("min-width");
    el.style.removeProperty("display");
  };
}
