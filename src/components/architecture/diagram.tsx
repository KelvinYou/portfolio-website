import { ArticleFigure } from "@/components/mdx/article-figure";
import type { DesignLang } from "@/lib/designs";
import { cn } from "@/lib/utils";
import { DIAGRAMS } from "./diagrams";
import { NODE_H, NODE_W, type NodeKind } from "./diagram-layout";

export type DiagramName = keyof typeof DIAGRAMS;

const NODE_CLASS: Record<NodeKind, string> = {
  plain: "fill-background stroke-subtle",
  code: "fill-muted stroke-subtle",
  ai: "fill-primary/15 stroke-primary-ink",
  person: "fill-amber-500/15 stroke-amber-600 dark:stroke-amber-400",
  stop: "fill-destructive/10 stroke-destructive",
  question: "fill-background stroke-subtle",
};

const LEGEND: { kind: NodeKind; en: string; zh: string }[] = [
  { kind: "code", en: "Code", zh: "Code" },
  { kind: "ai", en: "AI", zh: "AI" },
  { kind: "person", en: "Person", zh: "人" },
  { kind: "stop", en: "Stopped", zh: "挡下" },
];

/** Greedy wrap; Chinese breaks anywhere and its glyphs are twice as wide. */
function wrap(text: string, lang: DesignLang, width: number): string[] {
  const max = Math.floor((width - 12) / (lang === "zh" ? 13 : 6.6));
  if (text.length <= max) return [text];
  if (lang === "zh") return [text.slice(0, max), text.slice(max)];
  const lines = [""];
  for (const word of text.split(" ")) {
    const line = `${lines[lines.length - 1]} ${word}`.trim();
    if (line.length <= max) lines[lines.length - 1] = line;
    else lines.push(word);
  }
  return lines;
}

/**
 * A process figure drawn from `diagrams.ts`: theme tokens, selectable text and
 * both languages from one layout, in a few KB of inline SVG.
 */
export function Diagram({
  name,
  lang,
}: {
  name: DiagramName;
  lang: DesignLang;
}) {
  const { height, nodes, edges, labels, alt, caption } = DIAGRAMS[name];
  const kinds = new Set(nodes.map((node) => node.kind));
  const arrow = `arrow-${name}`;
  return (
    <ArticleFigure caption={caption[lang]}>
      {/* Scrolls sideways on phones, so it must take keyboard focus. */}
      <div
        role="group"
        aria-label={caption[lang]}
        tabIndex={0}
        className="overflow-x-auto rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <svg
          viewBox={`-2 -2 684 ${height + 4}`}
          role="img"
          aria-label={alt[lang]}
          className="block h-auto w-full min-w-[34rem] fill-foreground text-[13px]"
        >
          <defs>
            <marker
              id={arrow}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10z" fill="context-stroke" />
            </marker>
          </defs>
          {edges.map(({ d, fail, divider }) => (
            <path
              key={d}
              d={d}
              strokeWidth="1.5"
              strokeDasharray={fail || divider ? "5 5" : undefined}
              markerEnd={divider ? undefined : `url(#${arrow})`}
              className={cn(
                "fill-none",
                fail
                  ? "stroke-destructive"
                  : divider
                    ? "stroke-border"
                    : "stroke-muted-foreground",
              )}
            />
          ))}
          {nodes.map(({ x, y, w = NODE_W, h = NODE_H, kind, title, sub }) => {
            const heading = wrap(title[lang], lang, w * 0.86);
            const lines = sub ? wrap(sub[lang], lang, w) : [];
            const top =
              y + h / 2 - (heading.length * 18 + lines.length * 16) / 2 + 14;
            return (
              <g key={`${x}-${y}`} textAnchor="middle">
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx={kind === "question" ? h / 2 : 10}
                  strokeWidth="1.4"
                  className={NODE_CLASS[kind]}
                />
                {heading.map((line, i) => (
                  <text
                    key={line}
                    x={x + w / 2}
                    y={top + i * 18}
                    className="text-[15px] font-semibold"
                  >
                    {line}
                  </text>
                ))}
                {lines.map((line, i) => (
                  <text
                    key={line}
                    x={x + w / 2}
                    y={top + heading.length * 18 + i * 16}
                    className="fill-muted-foreground"
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
          {labels?.map(({ x, y, text, anchor = "start", strong }) => (
            <text
              key={`${x}-${y}`}
              x={x}
              y={y}
              textAnchor={anchor}
              className={strong ? "font-semibold" : "fill-muted-foreground"}
            >
              {text[lang]}
            </text>
          ))}
        </svg>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
        {LEGEND.filter(({ kind }) => kinds.has(kind)).map((item) => (
          <li key={item.kind} className="flex items-center gap-1.5">
            <svg viewBox="0 0 14 14" className="size-3.5" aria-hidden="true">
              <rect
                x="1"
                y="1"
                width="12"
                height="12"
                rx="3"
                className={NODE_CLASS[item.kind]}
              />
            </svg>
            {item[lang]}
          </li>
        ))}
      </ul>
    </ArticleFigure>
  );
}
