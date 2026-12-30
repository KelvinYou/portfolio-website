"use client";

import { useEffect, useRef, useState } from "react";
import type { DesignLang } from "@/lib/designs";

export type DemoPart = "case" | "flow" | "money" | "mocks" | "blocked";

const TITLE: Record<DemoPart, Record<DesignLang, string>> = {
  case: {
    en: "One case, from requirement to release",
    zh: "一个 case 从需求到发布",
  },
  flow: { en: "Full flow: who does what", zh: "完整流程：每一步谁做" },
  money: { en: "Why money moves only once", zh: "钱为什么只动一次" },
  mocks: {
    en: "What mocks and the real environment prove",
    zh: "Mock 和真实环境各能证明什么",
  },
  blocked: { en: "A report that stays blocked", zh: "一直是 Blocked 的报告" },
};

/**
 * A self-contained demo from `public/demos/e2e`. Same origin, so the frame
 * takes the height of its own content and follows the site's theme. Wider than the text column on large
 * screens, where the demos were drawn to be read.
 */
export function DemoFrame({
  part,
  lang,
}: {
  part: DemoPart;
  lang: DesignLang;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const [height, setHeight] = useState(480);

  const measure = () => {
    const body = frame.current?.contentDocument?.body;
    if (!body?.querySelector("main")) return;
    observer.current?.disconnect();
    observer.current = new ResizeObserver(() => setHeight(body.scrollHeight));
    observer.current.observe(body);
  };

  useEffect(() => {
    // The frame can finish loading before React attaches `onLoad`.
    if (frame.current?.contentDocument?.readyState === "complete") measure();
    return () => observer.current?.disconnect();
  }, []);

  return (
    <iframe
      ref={frame}
      src={`/demos/e2e/index.html?part=${part}&lang=${lang}`}
      title={TITLE[part][lang]}
      onLoad={measure}
      style={{ height }}
      className="my-8 block w-full max-w-none [color-scheme:light] xl:w-[59rem]"
    />
  );
}
