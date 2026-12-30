import { cn } from "@/lib/utils";
import type { GateActor } from "@/types";

/** Who acts in a step. Code carries the accent: it is what decides. */
export function ActorTag({
  actor,
  label,
}: {
  actor: GateActor;
  label: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-14 justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        actor === "code"
          ? "border-primary-ink text-primary-ink"
          : "border-border text-muted-foreground",
      )}
    >
      {label}
    </span>
  );
}
