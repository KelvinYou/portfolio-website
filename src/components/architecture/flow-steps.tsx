"use client";

import { useState } from "react";
import type { DesignLang } from "@/lib/designs";
import { cn } from "@/lib/utils";
import { ActorTag } from "./actor-tag";
import { Choices, Panel, PanelTitle } from "./controls";
import { DECIDE_STEP, FLOW } from "./flow-data";

const COPY = {
  en: {
    pick: "Pick a mistake to see where it is stopped",
    all: "Show all",
    stops: "Stops:",
    here: "Stopped here.",
    actor: { ai: "AI", code: "Code", person: "Person" },
  },
  zh: {
    pick: "选一种错，看它在哪里被挡下",
    all: "看全部",
    stops: "挡下：",
    here: "在这里挡下。",
    actor: { ai: "AI", code: "Code", person: "人" },
  },
} as const;

const GATES = FLOW.flatMap((step, index) =>
  step.stops ? [{ index, ...step.stops }] : [],
);

/** The whole pipeline as a list; picking a mistake keeps only its path. */
export function FlowSteps({ lang }: { lang: DesignLang }) {
  const copy = COPY[lang];
  const [picked, setPicked] = useState(-1);
  const gate = GATES[picked];
  const reached = (index: number) =>
    !gate || index <= gate.index || (gate.ends && index === DECIDE_STEP);

  return (
    <Panel>
      <PanelTitle>{copy.pick}</PanelTitle>
      <Choices
        label={copy.pick}
        options={[copy.all, ...GATES.map(({ title }) => title[lang])]}
        value={picked + 1}
        onChange={(index) => setPicked(index - 1)}
      />
      <p role="status" className="mt-4 font-medium empty:hidden">
        {gate?.effect[lang]}
      </p>
      <ol className="mt-5">
        {FLOW.map((step, index) => {
          const stopped = gate?.index === index;
          return (
            <li key={step.title.en} hidden={!reached(index)}>
              {step.stage && (
                <p className="mb-2 mt-6 text-sm font-semibold text-muted-foreground">
                  {step.stage[lang]}
                </p>
              )}
              <div
                className={cn(
                  "mt-2 rounded-lg border bg-background px-4 py-3",
                  stopped ? "border-destructive" : "border-border",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <b className="font-semibold">{step.title[lang]}</b>
                  <ActorTag actor={step.actor} label={copy.actor[step.actor]} />
                </div>
                <p className="mt-1 text-muted-foreground">
                  {step.detail[lang]}
                </p>
                {step.stops && (
                  <p className="mt-1.5 text-sm font-medium text-foreground">
                    {copy.stops} {step.stops.title[lang]}
                    {stopped && ` · ${copy.here}`}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
