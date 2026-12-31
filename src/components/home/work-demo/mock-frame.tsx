"use client";

import { useEffect, useRef, useState } from "react";

/** A same-origin mock from `public/demos/work`, as tall as its own content. */
export function MockFrame({ src, title }: { src: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const [height, setHeight] = useState(720);

  const measure = () => {
    const view = frame.current?.contentWindow as
      | (Window & typeof globalThis)
      | null
      | undefined;
    const main = view?.document.querySelector("main");
    if (!view || !main) return;
    observer.current?.disconnect();
    // The frame's own observer: one from this page can miss changes in there.
    observer.current = new view.ResizeObserver(() =>
      setHeight(Math.ceil(main.getBoundingClientRect().height)),
    );
    observer.current.observe(main);
  };

  useEffect(() => {
    // The frame can finish loading before React attaches `onLoad`.
    if (frame.current?.contentDocument?.readyState === "complete") measure();
    return () => observer.current?.disconnect();
  }, []);

  return (
    // The border sits on the wrapper: on the iframe it would take 1px from the
    // mock and give it a scrollbar.
    <div className="border-t border-border">
      <iframe
        ref={frame}
        src={src}
        title={title}
        onLoad={measure}
        scrolling="no"
        style={{ height }}
        className="block w-full [color-scheme:light]"
      />
    </div>
  );
}
