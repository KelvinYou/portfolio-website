import { ChevronDown } from "lucide-react";

/** Secondary detail, closed by default: `<Fold title="…">markdown</Fold>`. */
export function Fold({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details className="group/fold my-4 rounded-xl border border-border px-4 sm:px-5">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium text-foreground hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground group-open/fold:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="pb-2 [&>*:first-child]:mt-2">{children}</div>
    </details>
  );
}
