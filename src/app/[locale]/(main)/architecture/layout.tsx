"use client";

import { MotionConfig } from "framer-motion";

/** Reading pages do not animate (docs/design-system.md), same as the blog. */
export default function ArchitectureLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="always" transition={{ duration: 0 }}>
      <div className="no-motion">{children}</div>
    </MotionConfig>
  );
}
