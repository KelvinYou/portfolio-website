import type { ProjectExample } from "@/types";

const chip = "rounded-full px-2 py-0.5 text-xs font-medium";
export const goodChip = `${chip} bg-primary-ink/10 text-primary-ink`;
export const plainChip = `${chip} bg-muted text-foreground`;
export const warnChip = `${chip} border border-amber-600/40 text-amber-700 dark:text-amber-400`;

export type Of<K> = Extract<ProjectExample, { kind: K }>;
