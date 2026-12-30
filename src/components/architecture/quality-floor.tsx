"use client";

import { useState } from "react";
import type { DesignLang } from "@/lib/designs";
import { cn } from "@/lib/utils";
import { Choices, Meter, Note, Panel, PanelTitle, Verdict } from "./controls";

const FLOORS = [70, 80, 90, 95];
/** Example numbers only, in the order of `COPY.options`. */
const RESULTS = [
  { quality: 96, cost: 100, minutes: 10 },
  { quality: 92, cost: 45, minutes: 6 },
  { quality: 84, cost: 25, minutes: 5 },
  { quality: 72, cost: 12, minutes: 3 },
];

const COPY = {
  en: {
    title: "Pick a quality floor and see which option wins",
    options: [
      "Big model, 2 checks",
      "Big model, 1 check",
      "Small model, 2 checks",
      "Small model, 1 check",
    ],
    head: ["Option", "Pass rate (line = floor)", "Cost", "Min"],
    result: (floor: number, n: number, name: string) =>
      `Floor ${floor}%: ${n} pass. Pick the cheapest, “${name}”.`,
    note: "All numbers in this box are examples. They show how to choose and are not my test results.",
  },
  zh: {
    title: "选一条质量底线，看会挑哪一个",
    options: [
      "大模型，两次检查",
      "大模型，一次检查",
      "小模型，两次检查",
      "小模型，一次检查",
    ],
    head: ["做法", "通过率（竖线是底线）", "费用", "分钟"],
    result: (floor: number, n: number, name: string) =>
      `底线 ${floor}%：${n} 个过线，选最便宜的「${name}」。`,
    note: "这一格全部是示例数字，只用来说明怎样选，不是我的测试结果。",
  },
} as const;

export function QualityFloor({ lang }: { lang: DesignLang }) {
  const copy = COPY[lang];
  const [choice, setChoice] = useState(2);
  const floor = FLOORS[choice];
  const passing = RESULTS.filter(({ quality }) => quality >= floor);
  const winner = passing.reduce((a, b) => (b.cost < a.cost ? b : a));
  return (
    <Panel>
      <PanelTitle>{copy.title}</PanelTitle>
      <Choices
        label={copy.title}
        options={FLOORS.map((value) => `${value}%`)}
        value={choice}
        onChange={setChoice}
      />
      <table className="mt-5 w-full text-left text-sm">
        <thead className="text-muted-foreground">
          <tr>
            {copy.head.map((cell) => (
              <th key={cell} scope="col" className="px-2 pb-2 font-medium">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {RESULTS.map((result, index) => (
            <tr
              key={copy.options[index]}
              className={cn(
                "border-t border-border",
                result === winner && "bg-primary/10 font-semibold",
              )}
            >
              <th scope="row" className="px-2 py-3 font-[inherit]">
                {copy.options[index]}
              </th>
              <td className="w-2/5 px-2 py-3">
                <span className="mb-1.5 block tabular-nums">
                  {result.quality}%
                </span>
                <Meter
                  value={result.quality / 100}
                  mark={floor / 100}
                  tone={result.quality >= floor ? "good" : "bad"}
                />
              </td>
              <td className="px-2 py-3 tabular-nums">{result.cost}</td>
              <td className="px-2 py-3 tabular-nums">{result.minutes}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Verdict tone="good">
        {copy.result(
          floor,
          passing.length,
          copy.options[RESULTS.indexOf(winner)],
        )}
      </Verdict>
      <Note>{copy.note}</Note>
    </Panel>
  );
}
