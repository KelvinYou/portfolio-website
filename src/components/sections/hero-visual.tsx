import { InteractiveMascot } from "@/components/base/interactive-mascot";
import type { HeroVisualProps } from "@/types";

// Keep the illustration decorative; the evidence stays readable HTML.
const terminalRows = [
  { label: "agents", value: "4 analysts · debate stage · outcome memory" },
  {
    label: "payments",
    value: "cross-currency bulk · FX rate lock · CAS duplicate guard",
  },
  { label: "stack", value: "TypeScript · Kotlin · Python · MCP" },
];

export function HeroVisual({ pose }: HeroVisualProps) {
  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center lg:mx-0 lg:justify-self-end">
      <InteractiveMascot
        pose={pose}
        poses={["work", "point", "think"]}
        sizes="(min-width: 1024px) 440px, (min-width: 640px) 320px, 260px"
        eager
        className="z-10 w-[260px] max-w-full sm:w-[320px] lg:w-[440px]"
      />
      <div className="relative -mt-5 w-full overflow-hidden rounded-2xl border border-border bg-card/90 shadow-lg sm:-mt-7">
        <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-primary"
          />
          <span className="font-mono text-[11px] text-muted-foreground">
            kelvin@portfolio ~ %
          </span>
        </div>
        <div className="p-4 font-mono text-[11px] leading-relaxed sm:text-xs">
          <p className="text-muted-foreground">
            <span className="text-foreground">$</span> kelvin --what-i-ship
          </p>
          <dl className="mt-3 space-y-2.5">
            {terminalRows.map((row) => (
              <div key={row.label} className="flex gap-3">
                <dt className="w-14 shrink-0 text-muted-foreground">
                  {row.label}
                </dt>
                <dd className="min-w-0 text-foreground/85">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
