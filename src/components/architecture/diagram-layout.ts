import type { DesignLang } from "@/lib/designs";

export type Text = Record<DesignLang, string>;
export type NodeKind = "plain" | "code" | "ai" | "person" | "stop" | "question";

export interface DiagramNode {
  x: number;
  y: number;
  w?: number;
  h?: number;
  kind: NodeKind;
  title: Text;
  sub?: Text;
}

export interface DiagramEdge {
  d: string;
  /** Rejected or rolled back: dashed red. */
  fail?: boolean;
  /** A rule between two parts, not a connection. */
  divider?: boolean;
}

export interface DiagramLabel {
  x: number;
  y: number;
  text: Text;
  anchor?: "start" | "middle" | "end";
  strong?: boolean;
}

export interface DiagramSpec {
  height: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  labels?: DiagramLabel[];
  alt: Text;
  caption: Text;
}

/** Four columns across a 680-unit canvas, about 1:1 in the reading column. */
export const NODE_W = 152;
export const NODE_H = 72;
const STEP = NODE_W + 24;

export const t = (en: string, zh: string): Text => ({ en, zh });

export const node = (
  col: number,
  y: number,
  kind: NodeKind,
  title: Text,
  sub?: Text,
): DiagramNode => ({ x: col * STEP, y, kind, title, sub });

/** Straight arrow from column `col` to the next one, in the row at `y`. */
export const next = (col: number, y: number): DiagramEdge => ({
  d: `M${col * STEP + NODE_W} ${y + NODE_H / 2}H${(col + 1) * STEP - 2}`,
});

/** Straight arrow from the row at `y` to the row at `to`, same column. */
export const down = (
  col: number,
  y: number,
  to: number,
  fail?: boolean,
): DiagramEdge => ({
  d: `M${col * STEP + NODE_W / 2} ${y + NODE_H}V${to - 2}`,
  fail,
});

export interface QuestionRow {
  ask: Text;
  kind: NodeKind;
  answer: Text;
  sub: Text;
}

/** Questions down the left, each with its outcome on the right. */
export function questions(
  rows: QuestionRow[],
  exit: Text,
  carry: Text,
  last: Omit<DiagramNode, "x" | "y">,
): Pick<DiagramSpec, "height" | "nodes" | "edges" | "labels"> {
  const pitch = 98;
  const [left, leftW, right, rightW] = [40, 280, 420, 220];
  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];
  const labels: DiagramLabel[] = [];
  rows.forEach((row, index) => {
    const y = index * pitch;
    const mid = y + NODE_H / 2;
    nodes.push(
      { x: left, y, w: leftW, kind: "question", title: row.ask },
      {
        x: right,
        y,
        w: rightW,
        kind: row.kind,
        title: row.answer,
        sub: row.sub,
      },
    );
    edges.push(
      { d: `M${left + leftW} ${mid}H${right - 2}` },
      { d: `M${left + leftW / 2} ${y + NODE_H}V${y + pitch - 2}` },
    );
    labels.push(
      { x: 370, y: mid - 8, text: exit, anchor: "middle" },
      { x: left + leftW / 2 + 10, y: y + NODE_H + 17, text: carry },
    );
  });
  nodes.push({ ...last, x: left, y: rows.length * pitch, w: leftW });
  return { nodes, edges, labels, height: rows.length * pitch + NODE_H };
}
