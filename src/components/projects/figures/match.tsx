import {
  Check,
  CircleCheck,
  FileText,
  Landmark,
  UserRound,
} from "lucide-react";
import { goodChip, warnChip, type Of } from "./shared";

function Side({
  icon: Icon,
  label,
  amount,
}: {
  icon: typeof Check;
  label: string;
  amount: string;
}) {
  return (
    <div className="rounded-md border border-border bg-card px-2.5 py-1.5">
      <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
        <Icon className="size-3 shrink-0" aria-hidden="true" />
        {label}
      </p>
      <p className="text-base font-semibold tabular-nums text-foreground">
        {amount}
      </p>
    </div>
  );
}

export function Match({ sides, rows }: Of<"match">) {
  return (
    <ul className="space-y-3">
      {rows.map((row) => {
        const Icon = row.gap ? UserRound : Check;
        const line = row.gap
          ? "border-dashed border-amber-600 dark:border-amber-400"
          : "border-primary-ink";
        return (
          <li key={row.title}>
            <p className="mb-1 flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-foreground">{row.title}</span>
              <span
                className={`inline-flex items-center gap-1 ${row.gap ? warnChip : goodChip}`}
              >
                <Icon className="size-3" aria-hidden="true" />
                {row.status}
              </span>
            </p>
            <div className="grid grid-cols-[1fr_3.5rem_1fr] items-center">
              <Side icon={FileText} label={sides[0]} amount={row.ledger} />
              <div className="relative flex items-center justify-center">
                <span className={`absolute inset-x-0 border-t-2 ${line}`} />
                {row.gap ? (
                  <span
                    className={`relative ${warnChip} bg-card px-1 tabular-nums`}
                  >
                    <span className="sr-only">Short by </span>−
                    {row.gap.replace("MYR ", "")}
                  </span>
                ) : (
                  <CircleCheck
                    className="relative size-5 rounded-full bg-card text-primary-ink"
                    aria-hidden="true"
                  />
                )}
              </div>
              <Side icon={Landmark} label={sides[1]} amount={row.bank} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
