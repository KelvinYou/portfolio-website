"use client";

import { useState } from "react";
import type { DesignLang } from "@/lib/designs";
import { Note, Panel, Slider } from "./controls";

/** Example outcomes: [released %, wrong after release %] per 0.1 of threshold. */
const OUTCOMES = [
  [100, 31],
  [92, 27],
  [83, 23],
  [73, 19],
  [62, 15],
  [51, 11.5],
  [41, 9],
  [31, 7],
  [22, 5.5],
  [14, 4.5],
  [8, 4],
] as const;
const ACCEPTED = 12;
const BEST = OUTCOMES.findIndex(([, wrong]) => wrong <= ACCEPTED);

const COPY = {
  en: {
    chart: "The more it releases, the higher the error rate",
    threshold: "Threshold",
    released: "Released",
    wrong: "Wrong after release",
    verdict: "Verdict",
    loose: "Too loose",
    best: "Choose this",
    strict: "Stricter than needed",
    accepted: "Error rate I accept",
    y: "Error rate after release",
    x: "Release rate",
    note: "Example numbers. Set the error rate you accept first, then take the threshold that releases the most.",
  },
  zh: {
    chart: "放行率越高，错误率越高",
    threshold: "门槛",
    released: "放行",
    wrong: "放行后出错",
    verdict: "判断",
    loose: "太松",
    best: "选这个",
    strict: "过严",
    accepted: "能接受的错误率",
    y: "放行后的错误率",
    x: "放行率",
    note: "示例数字。先定能接受的错误率，再选放行最多的门槛。",
  },
} as const;

const x = (released: number) => 56 + released * 4.8;
const y = (wrong: number) => 250 - wrong * 6.4;

export function ThresholdCurve({ lang }: { lang: DesignLang }) {
  const copy = COPY[lang];
  const [index, setIndex] = useState(4);
  const [released, wrong] = OUTCOMES[index];
  const ok = wrong <= ACCEPTED;
  const verdict = !ok ? copy.loose : index === BEST ? copy.best : copy.strict;
  const facts = [
    [copy.released, `${released}%`],
    [copy.wrong, `${wrong}%`],
    [copy.verdict, verdict],
  ];

  return (
    <Panel>
      <svg
        viewBox="0 0 560 300"
        role="img"
        aria-label={copy.chart}
        className="block h-auto w-full fill-muted-foreground text-[22px] sm:text-[15px]"
      >
        <rect
          x="56"
          y={y(ACCEPTED)}
          width="480"
          height={250 - y(ACCEPTED)}
          className="fill-emerald-500/10"
        />
        <path d="M56 40V250H540" className="fill-none stroke-subtle" />
        {[0, 50, 100].map((v) => (
          <text key={v} x={x(v)} y="270" textAnchor="middle">
            {v}%
          </text>
        ))}
        {[10, 20, 30].map((v) => (
          <text key={v} x="48" y={y(v) + 5} textAnchor="end">
            {v}%
          </text>
        ))}
        <path
          d={`M${OUTCOMES.map(([r, w]) => `${x(r)} ${y(w)}`).join("L")}`}
          className="fill-none stroke-primary-ink"
          strokeWidth="3"
        />
        <path
          d={`M56 ${y(ACCEPTED)}H536`}
          className="stroke-emerald-600 dark:stroke-emerald-400"
          strokeWidth="2"
          strokeDasharray="6 5"
        />
        <text x="64" y={y(ACCEPTED) - 8}>
          {copy.accepted} {ACCEPTED}%
        </text>
        <circle
          cx={x(released)}
          cy={y(wrong)}
          r="9"
          strokeWidth="3"
          className={
            ok
              ? "fill-emerald-600 stroke-background dark:fill-emerald-400"
              : "fill-destructive stroke-background"
          }
        />
        <text x="56" y="26">
          {copy.y}
        </text>
        <text x="536" y="292" textAnchor="end">
          {copy.x}
        </text>
      </svg>
      <div className="mt-4">
        <Slider
          label={copy.threshold}
          display={(index / 10).toFixed(1)}
          value={index}
          min={0}
          max={OUTCOMES.length - 1}
          step={1}
          onChange={setIndex}
        />
      </div>
      <dl className="mt-3 grid gap-x-6 sm:grid-cols-3" aria-live="polite">
        {facts.map(([term, value]) => (
          <div
            key={term}
            className="flex justify-between gap-3 border-t border-border py-2 sm:block"
          >
            <dt className="text-sm text-muted-foreground">{term}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Note>{copy.note}</Note>
    </Panel>
  );
}
