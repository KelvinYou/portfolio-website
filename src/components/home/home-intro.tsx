"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

const PROOF = ["batch", "build", "retrieval"] as const;

export function HomeIntro() {
  const t = useTranslations("home.intro");
  const [active, setActive] = useState<(typeof PROOF)[number] | null>(null);
  const panel = useId();

  return (
    <div className="row-start-2 mt-7 min-w-0 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:mb-12 lg:pt-12">
      <p className="text-balance font-heading text-[1.7rem] font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-4xl xl:text-[2.75rem]">
        {t("claim")}
      </p>
      <div className="mt-5 grid sm:mt-8 sm:grid-cols-3 sm:gap-x-5">
        {PROOF.map((id) => {
          const open = active === id;
          const Icon = open ? Minus : Plus;
          return (
            <button
              key={id}
              type="button"
              aria-expanded={open}
              aria-controls={panel}
              onClick={() => setActive(open ? null : id)}
              className="group grid min-h-12 cursor-pointer grid-cols-[5.5rem_1fr_auto] items-center gap-x-2 border-t border-border py-2 text-left hover:border-primary-ink focus-visible:outline-primary-ink sm:grid-cols-[1fr_auto] sm:border-t-2 sm:border-primary-ink sm:pt-3"
            >
              <span className="whitespace-nowrap font-heading text-xl font-semibold group-hover:text-primary-ink group-aria-expanded:text-primary-ink sm:text-2xl">
                {t(`${id}_value`)}
              </span>
              <span className="text-sm text-muted-foreground sm:col-span-2 sm:row-start-2">
                {t(`${id}_label`)}
              </span>
              <Icon aria-hidden="true" className="size-4 text-primary-ink" />
            </button>
          );
        })}
      </div>
      <p
        id={panel}
        aria-live="polite"
        hidden={!active}
        className="mt-3 border-l-2 border-primary-ink pl-4 text-sm leading-relaxed"
      >
        {active && t(`${active}_detail`)}
      </p>
    </div>
  );
}
