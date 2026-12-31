"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { useLocale, useTranslations } from "next-intl";
import { MockFrame } from "./mock-frame";

const DEMOS = ["case", "batch", "e2e"] as const;

// A fill and an underline: an inset ring boxes the tab and is cut off by the
// card's rounded corners.
const focusStyle =
  "focus-visible:outline-none focus-visible:ring-0 focus-visible:bg-muted focus-visible:underline focus-visible:underline-offset-4";

/** The current role's work, to try: working mocks with made-up data. */
export function WorkDemo() {
  const t = useTranslations("home.work");
  const lang = useLocale() === "zh" ? "zh" : "en";

  return (
    <div className="mt-5">
      <Tabs.Root
        defaultValue="case"
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <Tabs.List className="grid grid-cols-3 border-b border-border">
          {DEMOS.map((id) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className={`min-h-12 border-b-2 border-transparent px-2 py-2 text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:border-primary-ink data-[state=active]:text-foreground ${focusStyle}`}
            >
              {t(`${id}_tab`)}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {DEMOS.map((id) => (
          <Tabs.Content key={id} value={id}>
            <div className="p-4">
              <h4 className="text-sm font-semibold text-foreground">
                {t(`${id}_title`)}
                <span className="ml-2 inline-block rounded-full border border-border px-2 py-0.5 align-middle text-xs font-medium text-muted-foreground">
                  {t("badge")}
                </span>
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {t(`${id}_note`)}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t(`${id}_part`)} · {t(`${id}_status`)}
              </p>
            </div>
            <MockFrame
              src={`/demos/work/${id}.html?lang=${lang}`}
              title={t(`${id}_title`)}
            />
          </Tabs.Content>
        ))}
      </Tabs.Root>
      <p className="mt-2 text-xs text-muted-foreground">{t("caption")}</p>
    </div>
  );
}
