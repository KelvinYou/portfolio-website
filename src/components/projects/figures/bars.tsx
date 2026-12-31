import { goodChip, type Of } from "./shared";

export function Bars({ bars, badge }: Of<"bars">) {
  return (
    <>
      {badge && (
        <p className="mb-3 text-center">
          <span className={goodChip}>{badge}</span>
        </p>
      )}
      <ul className="grid grid-cols-3 gap-2 text-center">
        {bars.map((bar) => (
          <li key={bar.label} className="text-xs">
            <div className="relative mx-auto max-w-24">
              <svg
                viewBox="0 0 36 36"
                className="-rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="18"
                  cy="18"
                  r="16"
                  className="fill-none stroke-muted"
                  strokeWidth="3.5"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="16"
                  pathLength="1"
                  strokeDasharray={`${bar.share} 1`}
                  className="fill-none stroke-primary-ink"
                  strokeWidth="3.5"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-foreground">
                {bar.value}
              </span>
            </div>
            <p className="mt-2 font-medium text-foreground">{bar.label}</p>
            <p className="text-muted-foreground">
              misses {Math.round((1 - bar.share) * 1000)} in 1,000
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
