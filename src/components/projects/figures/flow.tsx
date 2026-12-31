import {
  ArrowRight,
  Bot,
  Check,
  CircleCheck,
  Clock,
  Database,
} from "lucide-react";
import { Fragment } from "react";
import type { FlowIcon } from "@/types";
import { plainChip, warnChip, type Of } from "./shared";

const ICONS: Record<FlowIcon, typeof Check> = {
  record: Database,
  agent: Bot,
  clock: Clock,
  check: CircleCheck,
};

export function Flow({ inputs, steps, exits }: Of<"flow">) {
  return (
    <div className="flex flex-col items-center">
      {inputs && (
        <>
          <ul className="grid w-full grid-cols-3 gap-2">
            {inputs.map((input) => (
              <li key={input} className={`${plainChip} text-center`}>
                {input}
              </li>
            ))}
          </ul>
          {/* The sources join into the first step. */}
          <svg
            viewBox="0 0 300 24"
            preserveAspectRatio="none"
            className="h-6 w-full fill-none stroke-muted-foreground"
            aria-hidden="true"
          >
            <path
              d="M50 0C50 16 68 8 68 24M150 0C150 14 68 10 68 24M250 0C250 18 68 6 68 24"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </>
      )}
      <ol className="flex w-full items-stretch gap-1.5">
        {steps.map((step, i) => {
          const Icon = ICONS[step.icon];
          return (
            <Fragment key={step.title}>
              {i > 0 && (
                <li className="flex items-center" aria-hidden="true">
                  <ArrowRight className="size-5 text-primary-ink" />
                </li>
              )}
              <li className="flex flex-1 flex-col items-center rounded-md border border-border bg-card p-2 text-center">
                <span className="rounded-full bg-primary-ink/10 p-2 text-primary-ink">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="mt-1 text-sm font-semibold text-foreground">
                  {step.title}
                </span>
                <span className="text-xs leading-snug text-muted-foreground">
                  {step.note}
                </span>
              </li>
            </Fragment>
          );
        })}
      </ol>
      {exits && (
        <>
          <span
            className="h-4 border-l border-dashed border-muted-foreground"
            aria-hidden="true"
          />
          <ul className="flex gap-2 border-t border-dashed border-muted-foreground px-3 pt-2">
            {exits.map((exit) => (
              <li key={exit} className={warnChip}>
                {exit}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
