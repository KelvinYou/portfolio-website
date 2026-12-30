/** The release gate's arithmetic. Weights and thresholds are examples. */

export const SIGNALS = ["buy", "neutral", "sell"] as const;
export type Signal = (typeof SIGNALS)[number];

/** Weight by evidence: complete and fresh, partial or ageing, missing or stale. */
export const EVIDENCE = [1, 0.5, 0] as const;

export const MIN_SOURCES = 2;
export const MIN_NET = 0.5;

export interface SourceState {
  signal: Signal;
  /** Index into `EVIDENCE`. */
  evidence: 0 | 1 | 2;
}

export function evaluateGate(sources: SourceState[]) {
  const total = sources.reduce((sum, s) => sum + EVIDENCE[s.evidence], 0);
  const side = (signal: Signal) => {
    const weights = sources
      .filter((s) => s.signal === signal)
      .map((s) => EVIDENCE[s.evidence])
      .filter((weight) => weight > 0);
    return {
      count: weights.length,
      weight: weights.reduce<number>((sum, weight) => sum + weight, 0),
    };
  };
  const buy = side("buy");
  const sell = side("sell");
  const tied = buy.weight === sell.weight;
  const [lead, other] = buy.weight >= sell.weight ? [buy, sell] : [sell, buy];
  const net = total ? (lead.weight - other.weight) / total : 0;
  const supporters = tied ? 0 : lead.count;
  const signal: Signal = tied ? "neutral" : lead === buy ? "buy" : "sell";
  return {
    signal,
    total,
    support: lead.weight,
    against: other.weight,
    net,
    supporters,
    pass: supporters >= MIN_SOURCES && net >= MIN_NET,
  };
}

/** Wilson 95% interval for a rate `p` measured on `n` tasks. */
export function wilson(p: number, n: number): [number, number] {
  const z = 1.96;
  const d = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [centre - half, centre + half];
}
