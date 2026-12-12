"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { InteractiveMascotProps, MascotPose } from "@/types";

const spring = { stiffness: 140, damping: 24, mass: 0.8 };

export function InteractiveMascot({
  pose,
  poses,
  sizes,
  className,
  eager = false,
}: InteractiveMascotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [loaded, setLoaded] = useState<Partial<Record<MascotPose, boolean>>>(
    {},
  );
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const rotate = useSpring(0, spring);
  // Retain the default image until the requested pose has finished loading.
  const activePose = loaded[pose] ? pose : poses[0];

  useEffect(() => {
    if (reducedMotion) return;
    const section = ref.current?.closest("section");
    if (!section) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const move = (event: PointerEvent) => {
      if (!finePointer.matches || event.pointerType !== "mouse") return;
      const bounds = section.getBoundingClientRect();
      const horizontal = Math.max(
        -0.5,
        Math.min(0.5, (event.clientX - bounds.left) / bounds.width - 0.5),
      );
      const vertical = Math.max(
        -0.5,
        Math.min(0.5, (event.clientY - bounds.top) / bounds.height - 0.5),
      );
      x.set(horizontal * 12);
      y.set(vertical * 8);
      rotate.set(horizontal * 3);
    };
    const reset = () => {
      x.set(0);
      y.set(0);
      rotate.set(0);
    };
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", reset);
    return () => {
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [reducedMotion, x, y, rotate]);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      data-mascot-pose={activePose}
      className={cn("pointer-events-none relative aspect-square", className)}
      // Always bound: branching the style on `reducedMotion` rendered different
      // attributes on the server (false) and in a reduced-motion browser
      // (true). Under reduced motion the effect above never writes, so the
      // springs stay at 0 and the mascot does not move.
      style={{ x, y, rotate }}
    >
      {poses.map((item, index) => (
        <Image
          key={item}
          // Versioned folder: a new art set needs a new URL, or the image
          // optimizer and CDN keep serving the cached previous poses.
          src={`/images/tech-human/v2/${item}.webp`}
          alt=""
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          onLoad={() => setLoaded((current) => ({ ...current, [item]: true }))}
          className={cn(
            "object-contain transition-opacity duration-200 ease-out motion-reduce:transition-none motion-reduce:duration-0",
            item === activePose ? "opacity-100" : "opacity-0",
          )}
          fetchPriority={eager && index === 0 ? "high" : "low"}
        />
      ))}
    </motion.div>
  );
}
