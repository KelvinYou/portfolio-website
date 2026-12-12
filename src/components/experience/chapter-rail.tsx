"use client";

import { useRef } from "react";
import { MOTION_REDUCED } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { Experience } from "@/types";
import { useYearStack } from "./use-experience-motion";

/** Company without the parenthesised sector: "DTCPay (FinTech)" → "DTCPay". */
const shortName = (company: string) => company.replace(/\s*\(.*\)\s*$/, "");

/**
 * The sticky left column on wide screens: a poster-size start year that rolls
 * to the role at the reading line, and the career as a spine of chapters. The
 * spine's accent (`data-spine`) scrubs down with the scroll; each chapter
 * jumps to its card. Phones skip it — every card states its own years.
 */
export function ChapterRail({
  roles,
  active,
  label,
  now,
}: {
  roles: Experience[];
  active: number;
  label: string;
  now: string;
}) {
  const stackRef = useRef<HTMLDivElement>(null);
  useYearStack(stackRef, active, roles.length);

  const jump = (id: string) => {
    const smooth = !window.matchMedia(MOTION_REDUCED).matches;
    document.getElementById(`role-${id}`)?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
      block: "start",
    });
  };

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-28">
        {/* Each year is one line tall; the stack slides behind a mask. */}
        <div aria-hidden="true" className="relative h-[6rem] overflow-hidden">
          <div ref={stackRef}>
            {roles.map((role) => (
              <p
                key={role.id}
                className="cine-accent-text h-[6rem] font-heading text-[6rem] font-semibold leading-none tracking-[-0.07em] tabular-nums"
              >
                {role.startDate.slice(0, 4)}
              </p>
            ))}
          </div>
        </div>
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">
          {String(active + 1).padStart(2, "0")} —{" "}
          {shortName(roles[active]?.company ?? "")}
        </p>

        <nav aria-label={label} className="mt-10">
          <ol className="relative space-y-1 pl-7">
            <span
              aria-hidden="true"
              className="absolute bottom-4 left-[5px] top-4 w-px bg-border"
            >
              <span
                data-spine=""
                className="absolute inset-0 origin-top bg-gradient-to-b from-primary to-[#7c5cff] shadow-[0_0_12px_var(--glow-a)]"
              />
            </span>
            {roles.map((role, i) => {
              const isActive = i === active;
              return (
                <li key={role.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -left-7 top-[1.05rem] size-[11px] rounded-full border transition-all duration-500",
                      isActive
                        ? "scale-125 border-primary bg-primary shadow-[0_0_18px_var(--glow-a)]"
                        : "border-border bg-background",
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => jump(role.id)}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "flex w-full flex-col items-start rounded-lg py-2.5 text-left transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      // Inactive chapters dim by colour, not opacity:
                      // opacity took the labels under AA contrast.
                      isActive && "translate-x-1",
                    )}
                  >
                    <span
                      className={cn(
                        "font-heading text-base font-semibold tracking-tight",
                        isActive ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {shortName(role.company)}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-subtle">
                      {role.startDate.slice(0, 4)} —{" "}
                      {role.endDate?.slice(0, 4) ?? now}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </aside>
  );
}
