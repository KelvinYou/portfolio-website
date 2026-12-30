import { cn } from "@/lib/utils";

// No "use client": server pages read these class strings too.

/** Same edges as the navbar, so every reading page starts under the logo. */
export const READING_CONTAINER = "container mx-auto px-4 sm:px-6 lg:px-8";

/** Side column (year, label, contents) and main column. */
export const READING_GRID = "grid gap-x-14 xl:grid-cols-[13rem_minmax(0,1fr)]";

/** One labelled band of the index: label in the side column, content beside. */
export function ReadingBand({
  label,
  className,
  children,
}: {
  label: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn(READING_GRID, "border-t border-border pt-8", className)}>
      <div className="mb-4 xl:mb-0">{label}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
