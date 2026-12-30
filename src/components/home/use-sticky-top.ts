"use client";

import { useEffect, type RefObject } from "react";

/** Height of the fixed navbar (`h-14`). */
const NAVBAR = 56;

/**
 * Sticky sidebar without its own scrollbar. A column that fits pins under the
 * navbar; one taller than the window scrolls with the page until its end shows,
 * then pins there. The element needs `position: sticky`.
 */
export function useStickyTop(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      el.style.top = `${Math.min(NAVBAR, window.innerHeight - el.offsetHeight)}px`;
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [ref]);
}
