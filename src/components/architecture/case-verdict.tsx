"use client";

import { useState } from "react";
import type { DesignLang } from "@/lib/designs";
import { Choices, Note, Panel, Verdict } from "./controls";

const COPY = {
  en: {
    checks: [
      "Only the requested part changed",
      "Existing content survived",
      "Read the instructions first",
    ],
    states: ["pass", "fail", "not observed"],
    fail: "fail: one check definitely failed.",
    pass: "pass: all three have evidence.",
    inconclusive: "inconclusive: a check without evidence cannot pass.",
    note: "The checks are examples. No evidence means no pass.",
  },
  zh: {
    checks: ["只改了要改的地方", "原有内容还在", "动手前先读了指示"],
    states: ["pass", "fail", "没看到"],
    fail: "fail：有一项确定没过。",
    pass: "pass：三项都有证据。",
    inconclusive: "inconclusive：没有证据的项目不能当通过。",
    note: "题目是示例。看不到过程，就不能算过。",
  },
} as const;

const FAIL = 1;
const UNOBSERVED = 2;

export function CaseVerdict({ lang }: { lang: DesignLang }) {
  const copy = COPY[lang];
  const [states, setStates] = useState([0, 0, UNOBSERVED]);
  const outcome = states.includes(FAIL)
    ? "fail"
    : states.includes(UNOBSERVED)
      ? "inconclusive"
      : "pass";
  const tone = { fail: "bad", inconclusive: "neutral", pass: "good" } as const;
  return (
    <Panel>
      {copy.checks.map((check, index) => (
        <div
          key={check}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 first:pt-0"
        >
          <span>{check}</span>
          <Choices
            label={check}
            options={[...copy.states]}
            value={states[index]}
            onChange={(value) =>
              setStates((all) => all.map((s, i) => (i === index ? value : s)))
            }
          />
        </div>
      ))}
      <Verdict tone={tone[outcome]}>{copy[outcome]}</Verdict>
      <Note>{copy.note}</Note>
    </Panel>
  );
}
