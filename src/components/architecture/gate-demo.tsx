"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import type { DesignLang } from "@/lib/designs";
import { cn } from "@/lib/utils";
import {
  Choices,
  Meter,
  Note,
  Panel,
  PanelTitle,
  Slider,
  Verdict,
} from "./controls";
import {
  EVIDENCE,
  MIN_NET,
  MIN_SOURCES,
  SIGNALS,
  type SourceState,
  evaluateGate,
} from "./gate-rules";

const COPY = {
  en: {
    presets: ["One confident source", "Two sources agree", "Sources disagree"],
    presetLabel: "Examples",
    sources: ["Fundamentals", "News", "Technicals", "Macro"],
    sourceTitle: "Four kinds of source (click to change)",
    evidence: ["Complete, fresh", "Partial or ageing", "Missing or stale"],
    weight: "Weight",
    confidence: "The AI’s own confidence",
    confidenceNote:
      "Move it: the result does not change. It is logged, not used.",
    checks: "Code checks two things",
    minSources: "At least two independent sources",
    behind: (n: number) => `Sources behind the same direction: ${n}`,
    minNet: `Net support at least ${MIN_NET}`,
    noData: "No data",
    pass: (signal: string) =>
      `Can be released: ${signal}. Next, look for counter-evidence and recalculate.`,
    fail: "The user sees: neutral, and why it did not pass.",
    note: "The weights and threshold are examples. Real values are chosen with the method below.",
  },
  zh: {
    presets: ["一个很有信心", "两个来源同意", "意见相反"],
    presetLabel: "例子",
    sources: ["基本面", "新闻", "技术面", "宏观"],
    sourceTitle: "四类来源（点一下可以改）",
    evidence: ["齐全、新", "不齐或偏旧", "没有或过期"],
    weight: "比重",
    confidence: "AI 自己说的信心",
    confidenceNote: "拉拉看：结果不会变。它只留作记录，不参加计算。",
    checks: "Code 查两样",
    minSources: "至少两个独立来源",
    behind: (n: number) => `${n} 个支持同一个方向`,
    minNet: `净支持至少 ${MIN_NET}`,
    noData: "没有资料",
    pass: (signal: string) => `可以放行：${signal}。下一步找反证，再算一次。`,
    fail: "用户看到：neutral，和没过的原因。",
    note: "比重和门槛是示例，真正的数字用下面的方法选。",
  },
} as const;

const s = (
  signal: SourceState["signal"],
  evidence: SourceState["evidence"],
): SourceState => ({ signal, evidence });

const PRESETS: SourceState[][] = [
  [s("neutral", 1), s("neutral", 2), s("buy", 0), s("neutral", 1)],
  [s("buy", 0), s("neutral", 0), s("buy", 0), s("neutral", 1)],
  [s("buy", 0), s("sell", 0), s("buy", 0), s("neutral", 0)],
];

const SIGNAL_TONE = {
  buy: "border-emerald-600 bg-emerald-500/10 dark:border-emerald-400",
  neutral: "border-border",
  sell: "border-destructive bg-destructive/10",
} as const;

const CELL_BUTTON =
  "min-h-11 w-full rounded-lg border border-border bg-background px-2 text-sm text-foreground hover:border-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function GateDemo({ lang }: { lang: DesignLang }) {
  const copy = COPY[lang];
  const [preset, setPreset] = useState(0);
  const [sources, setSources] = useState(PRESETS[0]);
  const [confidence, setConfidence] = useState(0.9);
  const gate = evaluateGate(sources);

  const change = (index: number, next: Partial<SourceState>) => {
    setPreset(-1);
    setSources((all) =>
      all.map((item, i) => (i === index ? { ...item, ...next } : item)),
    );
  };

  return (
    <Panel>
      <Choices
        label={copy.presetLabel}
        options={[...copy.presets]}
        value={preset}
        onChange={(index) => {
          setPreset(index);
          setSources(PRESETS[index]);
        }}
      />
      <div className="mt-6">
        <PanelTitle>{copy.sourceTitle}</PanelTitle>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {sources.map(({ signal, evidence }, index) => (
            <li
              key={copy.sources[index]}
              className={cn(
                "grid gap-2 rounded-xl border p-3",
                SIGNAL_TONE[signal],
              )}
            >
              <b className="font-semibold">{copy.sources[index]}</b>
              <button
                type="button"
                aria-label={`${copy.sources[index]}: ${signal}`}
                className={CELL_BUTTON}
                onClick={() =>
                  change(index, {
                    signal: SIGNALS[(SIGNALS.indexOf(signal) + 1) % 3],
                  })
                }
              >
                {signal}
              </button>
              <button
                type="button"
                aria-label={`${copy.sources[index]}: ${copy.evidence[evidence]}`}
                className={CELL_BUTTON}
                onClick={() =>
                  change(index, {
                    evidence: ((evidence + 1) % 3) as SourceState["evidence"],
                  })
                }
              >
                {copy.evidence[evidence]}
              </button>
              <span className="text-sm text-muted-foreground">
                {copy.weight} {EVIDENCE[evidence]}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6">
        <Slider
          label={copy.confidence}
          display={confidence.toFixed(2)}
          value={confidence}
          min={0}
          max={1}
          step={0.05}
          onChange={setConfidence}
        />
        <p className="text-sm text-muted-foreground">{copy.confidenceNote}</p>
      </div>
      <div className="mt-6">
        <PanelTitle>{copy.checks}</PanelTitle>
        <CheckRow
          ok={gate.supporters >= MIN_SOURCES}
          title={copy.minSources}
          detail={copy.behind(gate.supporters)}
          value={gate.supporters / sources.length}
          mark={MIN_SOURCES / sources.length}
        />
        <CheckRow
          ok={gate.net >= MIN_NET}
          title={copy.minNet}
          detail={
            gate.total
              ? `(${gate.support} − ${gate.against}) ÷ ${gate.total} = ${gate.net.toFixed(2)}`
              : copy.noData
          }
          value={gate.net}
          mark={MIN_NET}
        />
      </div>
      <Verdict tone={gate.pass ? "good" : "bad"}>
        {gate.pass ? copy.pass(gate.signal) : copy.fail}
      </Verdict>
      <Note>{copy.note}</Note>
    </Panel>
  );
}

interface CheckRowProps {
  ok: boolean;
  title: string;
  detail: string;
  value: number;
  mark: number;
}

function CheckRow({ ok, title, detail, value, mark }: CheckRowProps) {
  const Icon = ok ? Check : X;
  return (
    <div className="grid grid-cols-[1.5rem_1fr] items-center gap-x-3 gap-y-3 border-t border-border py-3 sm:grid-cols-[1.5rem_1fr_1fr]">
      <Icon
        aria-hidden="true"
        className={cn(
          "size-5",
          ok ? "text-emerald-600 dark:text-emerald-400" : "text-destructive",
        )}
      />
      <div>
        <b className="block font-semibold">{title}</b>
        <span className="text-sm text-muted-foreground">{detail}</span>
      </div>
      <div className="col-start-2 sm:col-start-3">
        <Meter value={value} mark={mark} tone={ok ? "good" : "bad"} />
      </div>
    </div>
  );
}
