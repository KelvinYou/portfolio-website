import { reconSamples } from "@/constants";

/** Two real lines of the project's eval report: one posts, one is held. */
export function ReconFigure() {
  return (
    <figure className="w-full self-start">
      <ul className="divide-y divide-border rounded-lg border border-border bg-card">
        {reconSamples.map((sample) => (
          <li key={sample.id} className="px-4 py-3">
            <p className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold text-foreground">
                {sample.reference}
              </span>
              <span
                className={
                  sample.posts
                    ? "text-primary-ink"
                    : "font-semibold text-foreground"
                }
              >
                {sample.decision}
              </span>
            </p>
            <dl className="mt-1.5 grid grid-cols-[1fr_auto] gap-x-3 text-xs leading-relaxed text-muted-foreground">
              {sample.lines.map(([label, amount]) => (
                <div key={label} className="contents">
                  <dt>{label}</dt>
                  <dd className="text-right tabular-nums">{amount}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        Golden cases RC-03 and RC-04 from the eval report
      </figcaption>
    </figure>
  );
}
