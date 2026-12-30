import { ArrowDown, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

/* A general transaction-check flow, never the employer's screens or rules
   (docs/content-guide.md). `mine` marks the steps the role's first bullet
   covers. */
const STEPS = [
  { id: "held", mine: false },
  { id: "checks", mine: false },
  { id: "investigate", mine: true },
  { id: "review", mine: true },
  { id: "closed", mine: false },
] as const;

/** How a flagged payment gets decided: a row when there is room, else a list. */
export function CaseReviewFigure() {
  const t = useTranslations("home.case_flow");

  return (
    <figure className="@container mt-6">
      <div className="rounded-lg border border-border bg-card p-4">
        <ol className="flex flex-col gap-6 @2xl:flex-row">
          {STEPS.map(({ id, mine }, index) => (
            <li
              key={id}
              className={`relative flex-1 rounded-md border px-3 py-2.5 ${
                mine
                  ? "border-primary-ink bg-primary-ink/10"
                  : "border-border bg-background"
              }`}
            >
              {index > 0 && (
                <>
                  <ArrowDown
                    className="absolute -top-5 left-3 size-4 text-subtle @2xl:hidden"
                    aria-hidden="true"
                  />
                  <ArrowRight
                    className="absolute -left-5 top-3 hidden size-4 text-subtle @2xl:block"
                    aria-hidden="true"
                  />
                </>
              )}
              <strong className="block text-sm font-semibold text-foreground">
                {t(`${id}_title`)}
              </strong>
              <span className="mt-0.5 block text-xs leading-normal text-muted-foreground">
                {t(`${id}_note`)}
              </span>
              {mine && <span className="sr-only">{t("mine")}</span>}
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5" aria-hidden="true">
          <span className="size-3 rounded-[3px] border border-primary-ink bg-primary-ink/10" />
          {t("mine")}
        </span>
        <span>{t("caption")}</span>
      </figcaption>
    </figure>
  );
}
