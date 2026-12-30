"use client";

import { useState } from "react";
import type { DesignLang } from "@/lib/designs";
import { Choices, Note, Panel, PanelTitle, Slider, Verdict } from "./controls";
import { wilson } from "./gate-rules";

/** Example numbers only. */
const TASKS = 10_000;
const FIX_COST = 4;
const A = { model: 0.5, fixRate: 0.05 };
const B_MODEL = 0.2;
const EVEN = A.fixRate + (A.model - B_MODEL) / FIX_COST;
const AXIS_MAX = 0.3;
const SAMPLES = [200, 1000];
/** Bar scale: model B at the slider's highest fix rate. */
const BAR_MAX = TASKS * (B_MODEL + 0.25 * FIX_COST);

const usd = (value: number) => `$${Math.round(value).toLocaleString("en-US")}`;
const pct = (value: number) => `${(value * 100).toFixed(1)}%`;

const COPY = {
  en: {
    title: "Break-even point for a cheaper model",
    formula:
      "Highest fix rate I can accept = today’s fix rate + model cost saved per task ÷ cost of one human fix",
    rate: "Model B’s measured fix rate",
    samples: ["Tested on 200 tasks", "Tested on 1,000 tasks"],
    sampleLabel: "Sample size",
    month: (name: string) => `Model ${name} / month`,
    model: "model",
    fixes: "human fixes",
    axis: "B’s fix rate, with its 95% interval",
    even: "Break-even",
    verdict: [
      (band: string) =>
        `Interval ${band}, all below the ${pct(EVEN)} break-even: B is cheaper.`,
      (band: string) =>
        `Interval ${band}, all above the ${pct(EVEN)} break-even: B costs more.`,
      (band: string) =>
        `Interval ${band} crosses the ${pct(EVEN)} break-even: can’t decide yet, test more tasks.`,
    ],
    note: "All numbers in this box are examples: 10,000 tasks a month, $4 per human fix. Model A costs $0.50 a task with 5% needing a fix; model B costs $0.20. It counts fixing cost only. Wrong payments and compliance risk are not in it, so the quality floor comes first.",
  },
  zh: {
    title: "换便宜 model 的打平点",
    formula:
      "最多能接受的人工修正率 = 现在的修正率 + 每个任务省下的 model 费 ÷ 每次人工修正的费用",
    rate: "Model B 测出来的人工修正率",
    samples: ["测了 200 个任务", "测了 1,000 个任务"],
    sampleLabel: "测试数量",
    month: (name: string) => `Model ${name} / 月`,
    model: "model 费",
    fixes: "人工修正费",
    axis: "B 的修正率和 95% 区间",
    even: "打平点",
    verdict: [
      (band: string) =>
        `区间 ${band}，整段低于打平点 ${pct(EVEN)}：换 B 比较省。`,
      (band: string) =>
        `区间 ${band}，整段高过打平点 ${pct(EVEN)}：换 B 反而更贵。`,
      (band: string) =>
        `区间 ${band}，跨过打平点 ${pct(EVEN)}：还不能决定，要测更多任务。`,
    ],
    note: "这一格全部是示例数字：每月 10,000 个任务，每次人工修正 $4。Model A 每个任务 $0.50，5% 要修正；model B 每个任务 $0.20。这里只算修正费，没算付错款和合规风险，所以要先过质量底线。",
  },
} as const;

export function BreakEven({ lang }: { lang: DesignLang }) {
  const copy = COPY[lang];
  const [rate, setRate] = useState(10);
  const [sample, setSample] = useState(0);
  const p = rate / 100;
  const [low, high] = wilson(p, SAMPLES[sample]);
  const result = high < EVEN ? 0 : low > EVEN ? 1 : 2;
  const at = (value: number) => `${(value / AXIS_MAX) * 100}%`;

  return (
    <Panel>
      <PanelTitle>{copy.title}</PanelTitle>
      <p className="mb-4 text-muted-foreground">{copy.formula}</p>
      <Slider
        label={copy.rate}
        display={pct(p)}
        value={rate}
        min={2}
        max={25}
        step={0.5}
        onChange={setRate}
      />
      <Choices
        label={copy.sampleLabel}
        options={[...copy.samples]}
        value={sample}
        onChange={setSample}
      />
      <div className="mt-5 grid gap-4">
        {[
          { name: "A", model: A.model, fixRate: A.fixRate },
          { name: "B", model: B_MODEL, fixRate: p },
        ].map(({ name, model, fixRate }) => {
          const fixes = fixRate * FIX_COST;
          return (
            <div key={name}>
              <div className="flex justify-between gap-3">
                <span>{copy.month(name)}</span>
                <b className="font-semibold tabular-nums">
                  {usd(TASKS * (model + fixes))}
                </b>
              </div>
              <span
                aria-hidden="true"
                className="my-1.5 flex h-4 overflow-hidden rounded-sm bg-foreground/10"
              >
                <span
                  className="bg-primary-ink"
                  style={{ width: `${((TASKS * model) / BAR_MAX) * 100}%` }}
                />
                <span
                  className="bg-amber-500"
                  style={{ width: `${((TASKS * fixes) / BAR_MAX) * 100}%` }}
                />
              </span>
              <span className="text-sm text-muted-foreground">
                {usd(TASKS * model)} {copy.model} + {usd(TASKS * fixes)}{" "}
                {copy.fixes}
              </span>
            </div>
          );
        })}
        <div>
          <div className="flex justify-between gap-3">
            <span>{copy.axis}</span>
            <b className="font-semibold">
              {copy.even} {pct(EVEN)}
            </b>
          </div>
          <span
            aria-hidden="true"
            className="relative mt-2 block h-8 border-b-2 border-border"
          >
            <span
              className="absolute top-2.5 h-3 rounded-full bg-foreground/25"
              style={{ left: at(low), width: at(high - low) }}
            />
            <span
              className="absolute inset-y-0 w-0.5 bg-destructive"
              style={{ left: at(EVEN) }}
            />
            <span
              className="absolute top-2 -ml-2 size-4 rounded-full bg-foreground"
              style={{ left: at(p) }}
            />
          </span>
        </div>
      </div>
      <Verdict tone={(["good", "bad", "neutral"] as const)[result]}>
        {copy.verdict[result](`${pct(low)}–${pct(high)}`)}
      </Verdict>
      <Note>{copy.note}</Note>
    </Panel>
  );
}
