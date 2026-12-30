"use client";

import { useState } from "react";
import type { DesignLang } from "@/lib/designs";
import { Meter, Note, Panel, Slider } from "./controls";

const COPY = {
  en: {
    chance: "Chance that one run passes",
    rows: ["1 run passes", "All 5 pass", "At least 1 of 5"],
    note: "Assumes runs are independent. If users need it right every time, use “all 5 pass”. If a retry is fine, use “at least 1 of 5”.",
  },
  zh: {
    chance: "跑一次会过的机会",
    rows: ["跑 1 次会过", "5 次都过", "5 次至少过一次"],
    note: "假设每次互不影响。用户每次都要对的功能，看“5 次都过”；可以重试的，看“5 次至少过一次”。",
  },
} as const;

const percent = (value: number) =>
  value >= 0.9995
    ? ">99.9%"
    : `${(value * 100).toFixed(value > 0.99 ? 1 : 0)}%`;

export function RepeatRuns({ lang }: { lang: DesignLang }) {
  const copy = COPY[lang];
  const [rate, setRate] = useState(90);
  const p = rate / 100;
  const chances = [p, p ** 5, 1 - (1 - p) ** 5];
  return (
    <Panel>
      <Slider
        label={copy.chance}
        display={`${rate}%`}
        value={rate}
        min={50}
        max={99}
        step={1}
        onChange={setRate}
      />
      <dl className="mt-3 grid gap-3">
        {chances.map((chance, index) => (
          <div
            key={copy.rows[index]}
            className="grid grid-cols-[7.5rem_1fr_3.75rem] items-center gap-3"
          >
            <dt>{copy.rows[index]}</dt>
            <dd className="contents">
              <Meter value={chance} tone={index === 1 ? "good" : "neutral"} />
              <b className="text-right font-semibold tabular-nums">
                {percent(chance)}
              </b>
            </dd>
          </div>
        ))}
      </dl>
      <Note>{copy.note}</Note>
    </Panel>
  );
}
