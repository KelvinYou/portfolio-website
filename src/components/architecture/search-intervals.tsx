import { ArticleFigure } from "@/components/mdx/article-figure";
import type { DesignLang } from "@/lib/designs";

/** Measured hit@5 with 95% intervals: 10 questions × 3 companies. */
const METHODS = [
  { name: "BM25", low: 0.66, value: 0.83, high: 0.93 },
  { name: "Dense", low: 0.74, value: 0.9, high: 0.97 },
  { name: "Hybrid", low: 0.79, value: 0.93, high: 0.98 },
];

const COPY = {
  en: {
    alt: "hit@5: BM25 0.83, Dense 0.90, Hybrid 0.93, with mostly overlapping intervals",
    caption: "hit@5 (bars are 95% intervals)",
  },
  zh: {
    alt: "hit@5：BM25 0.83，Dense 0.90，Hybrid 0.93，区间大部分重叠",
    caption: "hit@5（线段是 95% 区间）",
  },
} as const;

const x = (value: number) => 90 + (value - 0.6) * 1200;

export function SearchIntervals({ lang }: { lang: DesignLang }) {
  const copy = COPY[lang];
  return (
    <ArticleFigure caption={copy.caption}>
      <svg
        viewBox="0 0 640 180"
        role="img"
        aria-label={copy.alt}
        className="block h-auto w-full fill-foreground text-[24px] sm:text-[15px]"
      >
        {[0.6, 0.7, 0.8, 0.9, 1].map((tick) => (
          <g key={tick}>
            <path d={`M${x(tick)} 8V148`} className="stroke-border" />
            <text
              x={x(tick)}
              y="170"
              textAnchor="middle"
              className="fill-muted-foreground"
            >
              {tick.toFixed(1)}
            </text>
          </g>
        ))}
        {METHODS.map(({ name, low, value, high }, index) => {
          const y = 34 + index * 46;
          return (
            <g key={name}>
              <text x="0" y={y + 5} className="font-semibold">
                {name}
              </text>
              <path
                d={`M${x(low)} ${y}H${x(high)}`}
                className="stroke-primary-ink/40"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx={x(value)} cy={y} r="9" className="fill-primary-ink" />
              <text
                x="640"
                y={y + 5}
                textAnchor="end"
                className="font-semibold"
              >
                {value.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>
    </ArticleFigure>
  );
}
