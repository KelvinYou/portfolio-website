"use client";

interface UnifiedSectionHeaderProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}

export function UnifiedSectionHeader({
  title,
  subtitle,
  align = "left",
}: UnifiedSectionHeaderProps) {
  const isCenter = align === "center";

  return (
    <div className={`mb-16 md:mb-20 ${isCenter ? "text-center" : ""}`}>
      <h2
        className="font-heading text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-foreground"
        style={{ letterSpacing: "-0.03em", lineHeight: "1.05" }}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground ${isCenter ? "mx-auto" : ""}`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
