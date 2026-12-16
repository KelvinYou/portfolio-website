"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface CoverVideoSource {
  webm: string;
  mp4: string;
  poster: string;
}

/**
 * A muted loop that plays only while on screen, and never for readers who
 * asked for less motion — they keep the poster, which is a real frame of the
 * demo. `preload="none"` plus the poster keeps it out of the initial payload.
 */
export function CoverVideo({
  src,
  className,
}: {
  src: CoverVideoSource;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      poster={src.poster}
      aria-hidden="true"
      tabIndex={-1}
      className={cn("size-full object-cover object-top", className)}
    >
      <source src={src.webm} type="video/webm" />
      <source src={src.mp4} type="video/mp4" />
    </video>
  );
}
