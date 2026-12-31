import {
  ArrowDown,
  Bot,
  Check,
  CircleCheck,
  Clock,
  Database,
  UserRound,
} from "lucide-react";
import type { FlowIcon, ProjectExample } from "@/types";

const ICONS: Record<FlowIcon, typeof Check> = {
  record: Database,
  agent: Bot,
  clock: Clock,
  check: CircleCheck,
};

type Of<K> = Extract<ProjectExample, { kind: K }>;

const chip = "rounded-full px-2 py-0.5 text-xs font-medium";
const goodChip = `${chip} bg-primary-ink/10 text-primary-ink`;
const plainChip = `${chip} bg-muted text-foreground`;

function Records({ rows }: Of<"records">) {
  return (
    <ul className="space-y-2">
      {rows.map((row) => {
        const Icon = row.good ? Check : UserRound;
        return (
          <li
            key={row.title}
            className="rounded-md border border-border bg-card p-3"
          >
            <p className="flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold text-foreground">{row.title}</span>
              <span
                className={`inline-flex items-center gap-1 ${row.good ? goodChip : plainChip}`}
              >
                <Icon className="size-3" aria-hidden="true" />
                {row.status}
              </span>
            </p>
            <dl className="mt-1.5 grid grid-cols-[1fr_auto] gap-x-3 text-xs leading-relaxed text-muted-foreground">
              {row.lines.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt>{label}</dt>
                  <dd className="text-right tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        );
      })}
    </ul>
  );
}

function Bars({ bars, badge }: Of<"bars">) {
  return (
    <>
      {badge && (
        <p className="mb-3">
          <span className={goodChip}>{badge}</span>
        </p>
      )}
      <ul className="space-y-3">
        {bars.map((bar) => (
          <li key={bar.label} className="text-xs">
            <p className="flex justify-between gap-3">
              <span className="text-muted-foreground">{bar.label}</span>
              <span className="font-semibold tabular-nums text-foreground">
                {bar.value}
              </span>
            </p>
            <div
              className="mt-1 h-2.5 rounded-full bg-muted"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-primary-ink"
                style={{ width: `${bar.share * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Flow({ steps, exits }: Of<"flow">) {
  return (
    <>
      <ol className="flex flex-col items-stretch">
        {steps.map((step, i) => {
          const Icon = ICONS[step.icon];
          return (
            <li key={step.title}>
              {i > 0 && (
                <ArrowDown
                  className="mx-auto my-1.5 size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <div className="flex items-center gap-3 rounded-md border border-border bg-card p-3">
                <span className="rounded-full bg-primary-ink/10 p-2 text-primary-ink">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <p className="text-xs text-muted-foreground">
                  <span className="block text-sm font-semibold text-foreground">
                    {step.title}
                  </span>
                  {step.note}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      {exits && (
        <p className="mt-2 flex flex-wrap justify-center gap-1.5">
          {exits.map((exit) => (
            <span key={exit} className={plainChip}>
              {exit}
            </span>
          ))}
        </p>
      )}
    </>
  );
}

function Pool({ tokens, states, result }: Of<"pool">) {
  return (
    <>
      <ul className="space-y-3">
        {states.map((state) => (
          <li key={state.label} className="text-xs">
            <p className="mb-1 text-muted-foreground">{state.label}</p>
            <div className="flex h-8 gap-0.5 overflow-hidden rounded-md font-semibold tabular-nums">
              <span
                className="flex items-center bg-primary-ink px-2 text-background"
                style={{ width: `${state.left * 100}%` }}
              >
                {state.amounts[0]} {tokens[0]}
              </span>
              <span className="flex flex-1 items-center justify-end bg-card px-2 text-foreground">
                {state.amounts[1]} {tokens[1]}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-center">
        <span className={goodChip}>{result}</span>
      </p>
    </>
  );
}

function Pipeline({ steps }: Of<"pipeline">) {
  return (
    <ol className="space-y-1.5">
      {steps.map((step, i) => (
        <li
          key={step}
          className="flex items-center gap-2.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
        >
          <span className="flex size-5 items-center justify-center rounded-full bg-primary-ink/10 tabular-nums text-primary-ink">
            {i + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}

function Body(example: ProjectExample) {
  switch (example.kind) {
    case "records":
      return <Records {...example} />;
    case "bars":
      return <Bars {...example} />;
    case "flow":
      return <Flow {...example} />;
    case "pipeline":
      return <Pipeline {...example} />;
    case "pool":
      return <Pool {...example} />;
  }
}

/** A picture of real records, for a project that has no screen to show. */
export function ExampleFigure(example: ProjectExample) {
  return (
    <figure className="w-full self-start">
      <div className="rounded-lg border border-border bg-muted/40 p-3">
        <Body {...example} />
      </div>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        {example.caption}
      </figcaption>
    </figure>
  );
}
