"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Paths } from "@/enums";
import { Link } from "@/i18n/navigation";
import { ActorTag } from "./actor-tag";

/** The hero's diagram: the release gate in three steps, linked to its page. */
export function GateCard() {
  const t = useTranslations("architecture");
  return (
    <Link
      href={`${Paths.Architecture}/llm-release-gate`}
      className="cine-glass group block p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
    >
      <span className="flex items-center justify-between gap-4 font-heading text-base font-semibold text-foreground">
        {t("flow_title")}
        <ArrowRight
          className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </span>
      <span className="mt-5 block text-sm leading-snug text-foreground/90">
        <Step actor="ai" label={t("actor.ai")} text={t("flow.read")} />
        <Connector />
        <Step actor="code" label={t("actor.code")} text={t("flow.gate")} />
        <span className="ml-7 grid gap-2 border-l border-border py-3 pl-6 text-[13px]">
          <span className="rounded-lg border border-primary-ink px-3 py-2">
            {t("pass")}
          </span>
          <span className="rounded-lg border border-dashed border-border px-3 py-2 text-muted-foreground">
            {t("fail")}
          </span>
        </span>
        <Step
          actor="person"
          label={t("actor.person")}
          text={t("flow.decide")}
        />
      </span>
    </Link>
  );
}

function Step({
  actor,
  label,
  text,
}: {
  actor: "ai" | "code" | "person";
  label: string;
  text: string;
}) {
  return (
    <span className="grid grid-cols-[4.5rem_1fr] items-center gap-3">
      <ActorTag actor={actor} label={label} />
      <span>{text}</span>
    </span>
  );
}

function Connector() {
  return <span aria-hidden="true" className="ml-7 block h-4 w-px bg-border" />;
}
