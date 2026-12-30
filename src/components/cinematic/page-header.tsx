import { cn } from "@/lib/utils";

interface CinematicPageHeaderProps {
  /** Mono eyebrow, e.g. "Index" or "Archive". */
  eyebrow: string;
  title: string;
  /** Oversized outlined word drifting behind the title. Decorative. */
  watermark?: string;
  /** Mono stats under the intro, e.g. [["9", "projects"]]. */
  stats?: Array<[value: string, label: string]>;
  align?: "left" | "center";
  className?: string;
  children?: React.ReactNode;
}

/** Static poster header for a reading route: title, watermark, intro, stats. */
export function CinematicPageHeader({
  eyebrow,
  title,
  watermark,
  stats,
  align = "left",
  className,
  children,
}: CinematicPageHeaderProps) {
  const center = align === "center";

  return (
    <header
      className={cn(
        "relative mb-16 pt-6 md:mb-24",
        center && "text-center",
        className,
      )}
    >
      {watermark && (
        <span
          aria-hidden="true"
          className={cn(
            "cine-outline pointer-events-none absolute -top-6 select-none whitespace-nowrap font-heading text-[clamp(7rem,24vw,22rem)] font-bold leading-none tracking-[-0.06em]",
            center ? "left-1/2 -translate-x-1/2" : "-right-4 md:-right-16",
          )}
        >
          {watermark}
        </span>
      )}

      <p
        className={cn("cine-eyebrow relative mb-8", center && "justify-center")}
      >
        <span className="relative flex h-2 w-2">
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
        {eyebrow}
      </p>

      <h1 className="relative font-heading text-[clamp(3.25rem,10vw,8.5rem)] font-semibold leading-[0.9] tracking-[-0.055em]">
        <span className="cine-accent-text">{title.slice(0, 1)}</span>
        <span className="cine-title">{title.slice(1)}</span>
      </h1>

      <div
        aria-hidden="true"
        className={cn(
          "relative mt-10 h-px w-full max-w-md bg-gradient-to-r from-primary via-[#7c5cff]/60 to-transparent",
          center && "mx-auto",
        )}
      />

      {children && (
        <div
          className={cn(
            "relative mt-8 max-w-[52ch] text-lg leading-relaxed text-muted-foreground md:text-xl",
            center && "mx-auto",
          )}
        >
          {children}
        </div>
      )}

      {stats && stats.length > 0 && (
        <dl
          className={cn(
            "relative mt-10 flex flex-wrap gap-x-10 gap-y-4",
            center && "justify-center",
          )}
        >
          {stats.map(([value, label]) => (
            <div key={label} className="flex items-baseline gap-2">
              <dt className="sr-only">{label}</dt>
              <dd className="cine-accent-text font-mono text-3xl font-semibold tabular-nums tracking-tight">
                {value}
              </dd>
              <dd
                aria-hidden="true"
                className="font-mono text-xs uppercase tracking-[0.2em] text-subtle"
              >
                {label}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
