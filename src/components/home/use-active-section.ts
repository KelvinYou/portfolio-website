"use client";

import { useEffect, useState } from "react";

/**
 * The id of the homepage block crossing the upper third of the viewport. At the
 * end of the page it is the last block, which a tall window never scrolls that far.
 */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState(ids[0] ?? "");

  useEffect(() => {
    let crossing = ids[0] ?? "";
    const update = () => {
      const { scrollHeight } = document.documentElement;
      const atEnd =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= scrollHeight - 2;
      // Above the first block (the intro) nothing crosses, so it stays first.
      const first = document.getElementById(ids[0] ?? "");
      const above =
        !!first && first.getBoundingClientRect().top > window.innerHeight * 0.3;
      setActive(
        atEnd ? (ids[ids.length - 1] ?? "") : above ? (ids[0] ?? "") : crossing,
      );
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) crossing = entry.target.id;
        }
        update();
      },
      { rootMargin: "-30% 0px -65% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [ids]);

  return active;
}
