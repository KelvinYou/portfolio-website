"use client";

import { cn } from "@/lib/utils";

interface UnifiedSectionHeaderProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  /** Chapter number for the eyebrow, e.g. "02". Omit for no eyebrow. */
  index?: string;
  /** Short label beside the index; defaults to the title. */
  eyebrow?: string;
}

/**
 * Cinematic chapter heading: a mono eyebrow with a light rule, then poster-size
 * display type that falls from ink to slate. Reveals on scroll through the
 * page's Atmosphere choreographer.
 */
export function UnifiedSectionHeader({
  title,
  subtitle,
  align = "left",
  index,
  eyebrow,
}: UnifiedSectionHeaderProps) {
  const isCenter = align === "center";

  return (
    <div
      data-reveal="stagger"
      className={cn("mb-16 md:mb-24", isCenter && "text-center")}
    >
      {index && (
        <p className={cn("cine-eyebrow mb-6", isCenter && "justify-center")}>
          <span className="text-primary-ink">{index}</span>
          <span>{eyebrow ?? title}</span>
        </p>
      )}
      <h2
        className="cine-title font-heading text-5xl font-semibold md:text-7xl lg:text-8xl"
        style={{ letterSpacing: "-0.045em", lineHeight: "0.95" }}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={cn(
            "mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl",
            isCenter && "mx-auto",
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
