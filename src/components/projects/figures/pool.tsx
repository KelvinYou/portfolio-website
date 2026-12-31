import { goodChip, type Of } from "./shared";

/** The constant-product curve x·y = k, with the reserves before and after. */
export function Pool({ tokens, states, result }: Of<"pool">) {
  const reserves = states.map((state) =>
    state.amounts.map((amount) => Number(amount.replace(/,/g, ""))),
  );
  const k = reserves[0][0] * reserves[0][1];
  // Plot window in token units; both reserves of every state sit inside it.
  const px = (x: number) => ((x - 600) / 1100) * 320;
  const py = (y: number) => ((1650 - y) / 1100) * 130;
  const curve = Array.from({ length: 41 }, (_, i) => 610 + i * 27)
    .map((x, i) => `${i ? "L" : "M"}${px(x)} ${py(k / x)}`)
    .join("");
  const points = reserves.map(([x, y]) => [px(x), py(y)]);

  return (
    <>
      <svg viewBox="0 0 320 130" className="w-full" aria-hidden="true">
        <path
          d={curve}
          className="fill-none stroke-primary-ink"
          strokeWidth="2"
        />
        {points.map(([x, y], i) => (
          <g key={states[i].label}>
            <path
              d={`M${x} 130V${y}H0`}
              className="fill-none stroke-muted-foreground"
              strokeDasharray="3 3"
            />
            <circle cx={x} cy={y} r="5" className="fill-primary-ink" />
            <text
              x={x + 8}
              y={y - (i ? 2 : 8)}
              className="fill-foreground text-[11px] font-semibold"
            >
              {states[i].label}
            </text>
          </g>
        ))}
        <text
          x="312"
          y="16"
          textAnchor="end"
          className="fill-muted-foreground text-[11px]"
        >
          x · y = k
        </text>
      </svg>
      <dl className="sr-only">
        {states.map((state) => (
          <div key={state.label}>
            <dt>{state.label}</dt>
            <dd>
              {state.amounts[0]} {tokens[0]}, {state.amounts[1]} {tokens[1]}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-center">
        <span className={goodChip}>{result}</span>
      </p>
    </>
  );
}
