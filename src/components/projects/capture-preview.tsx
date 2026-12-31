"use client";

import Image from "next/image";
import {
  Play,
  Monitor,
  Smartphone,
  X,
  ZoomIn,
  ZoomOut,
  Expand,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import type { DeviceCoverSource } from "@/components/cinematic/device-cover";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import type { Project } from "@/types";
import styles from "./screening.module.css";

interface CapturePreviewProps {
  source: DeviceCoverSource;
  project: Project;
  art?: string;
  poster?: boolean;
}

export function CapturePreview({
  source,
  project,
  art,
  poster = false,
}: CapturePreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<"desktop" | "mobile" | null>(null);
  const [zoom, setZoom] = useState(false);
  const t = useTranslations("sections");
  const { desktop, mobile } = source;
  const video = "video" in desktop ? desktop.video : null;
  const still = "image" in desktop ? desktop.image : desktop.video.poster;
  const title = project.title;
  const Icon = video ? Play : Expand;

  useGSAP(
    () => {
      if (!view) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-screen]", { scale: 0.94, opacity: 0, duration: 0.48 })
          .from("[data-halo]", { opacity: 0, duration: 0.65 }, 0);
      });
      return () => mm.revert();
    },
    { scope: dialog, dependencies: [view], revertOnUpdate: true },
  );

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={title + " " + t(video ? "watch_demo" : "open_preview")}
        className={
          poster
            ? "group absolute inset-0 flex cursor-pointer items-end max-sm:justify-end p-3 text-sm font-medium focus-visible:outline-offset-[-4px]"
            : "group cursor-pointer rounded-full text-sm font-semibold"
        }
        onClick={() => {
          setView(
            !video && window.matchMedia("(max-width: 760px)").matches
              ? "mobile"
              : "desktop",
          );
          dialog.current?.showModal();
        }}
      >
        {poster && (
          <span data-cover-img="" className="absolute inset-0">
            <picture>
              {!video && <source media="(max-width: 600px)" srcSet={mobile} />}
              <Image
                src={still}
                fill
                alt=""
                sizes="(min-width: 1024px) 820px, 100vw"
                className="object-cover object-top"
              />
            </picture>
          </span>
        )}
        <span
          className={
            poster
              ? "relative flex min-h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 max-sm:px-2.5 text-foreground group-hover:border-primary-ink group-hover:text-primary-ink"
              : "relative flex min-h-12 items-center gap-2.5 rounded-full bg-foreground px-4 max-[360px]:px-3 max-[360px]:text-xs text-background shadow-lg transition-colors group-hover:bg-primary-ink dark:bg-white dark:text-black dark:group-hover:bg-primary md:min-h-13 md:px-6"
          }
        >
          <Icon
            size={poster ? 14 : 17}
            fill={video ? "currentColor" : "none"}
          />
          <span className={poster ? "max-sm:sr-only" : undefined}>
            {t(video ? "watch_demo" : "open_preview")}
          </span>
        </span>
      </button>
      <dialog
        ref={dialog}
        className={styles.theater}
        aria-label={title}
        onClose={() => {
          setView(null);
          setZoom(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {view && (
          <>
            <Image
              fill
              sizes="100vw"
              alt=""
              src={art || still}
              data-halo=""
              className={styles.halo}
            />
            <div className={styles.tools}>
              <strong>{title}</strong>
              <div className={styles.modes}>
                {(["desktop", "mobile"] as const).map((mode) => {
                  const Device = mode === "desktop" ? Monitor : Smartphone;
                  return (
                    <button
                      type="button"
                      key={mode}
                      aria-pressed={mode === view}
                      onClick={() => {
                        setView(mode);
                        setZoom(false);
                      }}
                    >
                      <Device size={16} />
                      {t(`preview_${mode}`)}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                aria-label={t(zoom ? "preview_fit" : "preview_zoom")}
                onClick={() => setZoom(!zoom)}
              >
                {zoom ? <ZoomOut /> : <ZoomIn />}
              </button>
              <button
                type="button"
                aria-label={t("preview_close")}
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <div
              key={view}
              className={styles.stage}
              data-zoom={zoom}
              onClick={(e) => {
                if (e.target === e.currentTarget) dialog.current?.close();
              }}
            >
              {view === "desktop" && video ? (
                <video
                  data-screen=""
                  controls
                  playsInline
                  muted
                  loop
                  autoPlay={
                    !window.matchMedia("(prefers-reduced-motion: reduce)")
                      .matches
                  }
                  poster={video.poster}
                  width={880}
                  height={550}
                >
                  <source src={video.webm} type="video/webm" />
                  <source src={video.mp4} type="video/mp4" />
                </video>
              ) : (
                <Image
                  data-screen=""
                  src={view === "mobile" ? mobile : still}
                  alt={title + " " + t(`preview_${view}`)}
                  width={view === "mobile" ? 390 : 1280}
                  height={view === "mobile" ? 844 : 800}
                  unoptimized
                />
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
