"use client";

import { MotionConfig } from "framer-motion";

/**
 * Wraps every reading route (`/blog`, posts, `/projects`, `/architecture/*`). Nothing
 * animates; `.reading-page` only marks that scope (docs/design-system.md).
 */
export function ReadingLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="always" transition={{ duration: 0 }}>
      <div className="reading-page no-motion min-h-screen">{children}</div>
    </MotionConfig>
  );
}
