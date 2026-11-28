"use client";

import { useEffect, useState } from "react";

import { usePathname } from "@/i18n/navigation";

/** Marks the hero's action block; observed to decide chrome visibility. */
export const HERO_ACTIONS_ATTR = "data-hero-actions";

/**
 * True while the homepage hero's own actions (assistant input, Resume) are on
 * screen. The header Resume link and the floating assistant launcher hide
 * meanwhile, so the first screen offers each action once; they appear as soon
 * as the hero scrolls away. Always false on other pages, which have no hero.
 *
 * Starts true on the homepage because a load lands at the top, where the hero
 * is visible — so the duplicates never flash in before the observer reports.
 */
export function useHeroActionsInView(): boolean {
  const isHome = usePathname() === "/";
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (!isHome) return;
    const el = document.querySelector(`[${HERO_ACTIONS_ATTR}]`);
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isHome]);

  return isHome && inView;
}
