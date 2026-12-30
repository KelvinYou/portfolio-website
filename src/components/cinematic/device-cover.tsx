import Image from "next/image";
import {
  CoverVideo,
  type CoverVideoSource,
} from "@/components/cinematic/cover-video";
import { cn } from "@/lib/utils";

/**
 * Real captures of a shipped product, shown in a laptop with a phone beside
 * it — the desktop and the mobile layout at once. The frames are CSS, so the
 * art stays crisp at any size and the screens are the only raster.
 */
export interface DeviceCoverSource {
  /** 16:10 capture, or a muted loop of one. */
  desktop: { image: string } | { video: CoverVideoSource };
  /** 390×844 capture. */
  mobile: string;
}

export const DEVICE_COVERS: Record<string, DeviceCoverSource> = {
  "multi-agent-stock-analysis": {
    desktop: {
      video: {
        webm: "/images/projects/stock-agents-demo.webm",
        mp4: "/images/projects/stock-agents-demo.mp4",
        poster: "/images/projects/stock-agents-demo-poster.jpg",
      },
    },
    mobile: "/images/projects/stock-mobile.jpg",
  },
  ptib: {
    desktop: { image: "/images/projects/ptib-desktop.jpg" },
    mobile: "/images/projects/ptib-mobile.jpg",
  },
  "personal-website": {
    desktop: { image: "/images/projects/website-home-desktop.jpg" },
    mobile: "/images/projects/website-home-mobile.jpg",
  },
};

export function DeviceCover({
  source,
  lift = false,
  overscan = false,
  className,
}: {
  source: DeviceCoverSource;
  /** Leave the bottom band free for a title laid over the cover. */
  lift?: boolean;
  /** The parent is 120% of the visible frame (parallax); keep the devices in the middle 100%. */
  overscan?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 overflow-hidden bg-gradient-to-br from-sky-200 via-indigo-200 to-fuchsia-200 dark:from-[#0b2236] dark:via-[#1a1744] dark:to-[#33124a]",
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-x-0 [container-type:size] transition-transform duration-[1.4s] ease-out group-hover:scale-[1.03]",
          overscan ? "top-[8.33%]" : "top-0",
          lift ? "bottom-[24%]" : overscan ? "bottom-[8.33%]" : "bottom-0",
        )}
      >
        {/* The laptop is sized by whichever is tighter, the cover's width or
            its height (a 16:9 card is short), and the phone hangs off its
            lower right corner, so the pair scales as one. */}
        <div className="absolute left-1/2 top-1/2 w-[min(76cqw,135cqh)] -translate-x-[54%] -translate-y-1/2">
          <div className="overflow-hidden rounded-t-[0.9rem] border-[5px] border-b-0 border-neutral-900 bg-neutral-900 shadow-[0_30px_60px_-25px_rgba(15,23,42,0.55)]">
            <div className="relative aspect-[16/10] bg-white">
              {"image" in source.desktop ? (
                <Image
                  src={source.desktop.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 45vw, 90vw"
                  className="object-cover object-top"
                />
              ) : (
                <CoverVideo src={source.desktop.video} />
              )}
            </div>
          </div>
          <div className="relative -mx-[5%] h-2 rounded-b-[0.9rem] bg-gradient-to-b from-neutral-300 to-neutral-500 dark:from-neutral-500 dark:to-neutral-700" />

          <div className="absolute -bottom-[5%] -right-[11%] w-[27%] overflow-hidden rounded-[1.1rem] border-[4px] border-neutral-900 bg-neutral-900 shadow-[0_25px_50px_-15px_rgba(15,23,42,0.6)]">
            <div className="relative aspect-[390/844] bg-white">
              <Image
                src={source.mobile}
                alt=""
                fill
                sizes="(min-width: 1024px) 12vw, 25vw"
                className="object-cover object-top"
              />
            </div>
            <div className="absolute left-1/2 top-1 h-[1.5%] w-[28%] -translate-x-1/2 rounded-full bg-neutral-900" />
          </div>
        </div>
      </div>
    </div>
  );
}
