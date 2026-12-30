"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/** The frame around something the reader can operate. */
export function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-8 rounded-xl border border-border bg-muted/30 p-4 text-[15px] leading-relaxed sm:p-5">
      {children}
    </div>
  );
}

export function PanelTitle({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 font-semibold text-foreground">{children}</p>;
}

export function Note({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 text-sm text-muted-foreground">{children}</p>;
}

export interface ChoicesProps {
  label: string;
  options: string[];
  /** Index of the pressed option; -1 for none. */
  value: number;
  onChange: (index: number) => void;
}

export function Choices({ label, options, value, onChange }: ChoicesProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option, index) => (
        <button
          key={option}
          type="button"
          aria-pressed={index === value}
          onClick={() => onChange(index)}
          className={cn(
            "min-h-11 rounded-lg border px-3.5 py-1.5 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            index === value
              ? "border-primary-ink font-semibold text-primary-ink"
              : "border-border text-foreground hover:border-primary-ink",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export interface SliderProps {
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

export function Slider({ label, display, onChange, ...input }: SliderProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex justify-between gap-4">
        <span>{label}</span>
        <b className="font-semibold tabular-nums text-foreground">{display}</b>
      </label>
      <input
        id={id}
        type="range"
        {...input}
        aria-valuetext={display}
        onChange={(event) => onChange(Number(event.target.value))}
        className="block h-11 w-full cursor-pointer accent-primary-ink"
      />
    </div>
  );
}

export type Tone = "good" | "bad" | "neutral";

const TONE: Record<Tone, string> = {
  good: "border-emerald-600 bg-emerald-500/10 dark:border-emerald-400",
  bad: "border-destructive bg-destructive/10",
  neutral: "border-amber-600 bg-amber-500/10 dark:border-amber-400",
};

/** The outcome of a demo, announced when it changes. */
export function Verdict({
  tone,
  children,
}: {
  tone: Tone;
  children: React.ReactNode;
}) {
  return (
    <p
      role="status"
      className={cn(
        "mt-4 rounded-r-lg border-l-[3px] px-4 py-3 font-semibold text-foreground",
        TONE[tone],
      )}
    >
      {children}
    </p>
  );
}

export interface MeterProps {
  /** 0–1. */
  value: number;
  tone?: Tone;
  /** 0–1: where the line to reach sits. */
  mark?: number;
}

const FILL: Record<Tone, string> = {
  good: "bg-emerald-600 dark:bg-emerald-400",
  bad: "bg-destructive",
  neutral: "bg-primary-ink",
};

/** Decorative: the number always stands next to it as text. */
export function Meter({ value, tone = "neutral", mark }: MeterProps) {
  return (
    <span
      aria-hidden="true"
      className="relative block h-3 rounded-sm bg-foreground/10"
    >
      <span
        className={cn("block h-full rounded-sm", FILL[tone])}
        style={{ width: `${value * 100}%` }}
      />
      {mark !== undefined && (
        <span
          className="absolute -inset-y-1.5 w-0.5 bg-foreground"
          style={{ left: `${mark * 100}%` }}
        />
      )}
    </span>
  );
}
