"use client";

import { MotionConfig } from "framer-motion";
import { BlogDataProvider } from "@/components/blog/blog-data-provider";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The blog does not animate (docs/design-system.md): galleries and the
  // lightbox take their reduced-motion path for everyone, and `.no-motion`
  // stops CSS animation, baked diagrams included.
  return (
    <MotionConfig reducedMotion="always" transition={{ duration: 0 }}>
      <div className="no-motion">
        <BlogDataProvider>{children}</BlogDataProvider>
      </div>
    </MotionConfig>
  );
}
