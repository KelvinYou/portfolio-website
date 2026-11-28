import { cn } from "@/lib/utils";
import type React from "react";

/**
 * The one frame every in-article visual sits in — raster images and mermaid
 * diagrams alike — so a post doesn't switch visual language between a bright
 * illustration and a dark diagram. Same border, radius, padding and surface;
 * an optional caption sits below the frame.
 *
 * No hooks, no `"use client"`: it renders on the server for MDX images and is
 * importable from the client mermaid component.
 */
export interface ArticleFigureProps
  extends Omit<React.ComponentPropsWithoutRef<"figure">, "children"> {
  children: React.ReactNode;
  caption?: React.ReactNode;
  /** Classes for the inner frame, e.g. layout for the visual it holds. */
  frameClassName?: string;
}

export function ArticleFigure({
  children,
  caption,
  className,
  frameClassName,
  ...props
}: ArticleFigureProps) {
  return (
    <figure className={cn("group/figure my-8", className)} {...props}>
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-border bg-muted/30 p-3 sm:p-4",
          frameClassName,
        )}
      >
        {children}
      </div>
      {caption ? (
        <figcaption className="mt-3 text-center text-sm leading-relaxed text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * Raster artwork is drawn for white pages; on the dark theme a cream
 * illustration is the brightest thing on screen. Dim it slightly in dark mode
 * and lift the dim on hover. Light theme is untouched.
 */
export const FIGURE_MEDIA_CLASS =
  "h-auto w-full rounded-md transition-[filter] duration-300 motion-reduce:transition-none dark:brightness-[0.82] dark:group-hover/figure:brightness-100";
