"use client";

import { useState } from "react";
import type { DesignLang } from "@/lib/designs";
import { cn } from "@/lib/utils";
import { Choices, Panel, Verdict } from "./controls";

const COPY = {
  en: {
    label: "Where the run stops",
    steps: ["Read the text", "First gate", "Find objections", "Release gate"],
    stops: (step: string) => `Stops at “${step}”`,
    saved: "saved, reused",
    free: "runs, no model cost",
    paid: "runs, model is paid",
    again: (n: number) => `${n} model step${n > 1 ? "s" : ""} to pay for.`,
    none: "No model cost to pay again.",
  },
  zh: {
    label: "在哪里中断",
    steps: ["读新闻和文件", "先算过不过", "找反证", "放行门"],
    stops: (step: string) => `中断在「${step}」`,
    saved: "已存好，直接用",
    free: "要跑，不用付模型费",
    paid: "要跑，要付模型费",
    again: (n: number) => `要重新付 ${n} 步的模型费。`,
    none: "不用再付模型费。",
  },
} as const;

/** Steps that call a model; the other two are code. */
const PAID = [0, 2];

export function ResumeCost({ lang }: { lang: DesignLang }) {
  const copy = COPY[lang];
  const [stop, setStop] = useState(2);
  const owed = PAID.filter((index) => index >= stop).length;
  return (
    <Panel>
      <Choices
        label={copy.label}
        options={copy.steps.map(copy.stops)}
        value={stop}
        onChange={setStop}
      />
      <ol className="mt-5 grid gap-3 sm:grid-cols-4">
        {copy.steps.map((step, index) => {
          const saved = index < stop;
          const paid = !saved && PAID.includes(index);
          return (
            <li
              key={step}
              className={cn(
                "border-t-[3px] pt-2 text-sm text-muted-foreground",
                saved
                  ? "border-emerald-600 dark:border-emerald-400"
                  : paid
                    ? "border-amber-600 dark:border-amber-400"
                    : "border-border",
              )}
            >
              <b className="block text-[15px] font-semibold text-foreground">
                {step}
              </b>
              {saved ? copy.saved : paid ? copy.paid : copy.free}
            </li>
          );
        })}
      </ol>
      <Verdict tone={owed ? "neutral" : "good"}>
        {owed ? copy.again(owed) : copy.none}
      </Verdict>
    </Panel>
  );
}
