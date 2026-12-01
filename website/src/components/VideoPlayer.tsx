"use client";
import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics";
import { clock, mp4Of, type Chapter, type VideoAsset } from "@/content/video";

/**
 * One explainer video. It loads nothing until someone presses play (preload="none"), has a fixed shape so the page never
 * jumps, offers captions, and reports play, 25/50/75 percent and finish so we can see where people stop watching.
 * With `chapters`, a row of buttons jumps to each scene, and an address ending in #t=64 opens the video at 64 seconds.
 */
export function VideoPlayer({ video, chapters, place, className = "" }: { video: VideoAsset; chapters?: Chapter[]; place: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const sent = useRef<Set<string>>(new Set());

  const send = (name: "video_play" | "video_progress" | "video_complete", extra: Record<string, string | number> = {}) => {
    track(name, { video: video.id, place, ...extra });
  };

  const seek = (seconds: number, play: boolean) => {
    const el = ref.current;
    if (!el) return;
    const go = () => {
      el.currentTime = seconds;
      if (play) void el.play().catch(() => {});
    };
    if (el.readyState >= 1) go();
    else {
      el.addEventListener("loadedmetadata", go, { once: true });
      el.load();
    }
  };

  // #t=64 in the address, or a click on a time in the transcript: open the video at that second.
  useEffect(() => {
    if (!chapters) return;
    const fromHash = (play: boolean) => {
      const m = /^#t=(\d{1,4})$/.exec(window.location.hash);
      if (!m || Number(m[1]) >= video.seconds) return;
      seek(Number(m[1]), play);
      if (play) ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    fromHash(false);
    const onHash = () => fromHash(true);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onTime = () => {
    const el = ref.current;
    if (!el || !el.duration) return;
    const pct = (el.currentTime / el.duration) * 100;
    for (const mark of [25, 50, 75]) {
      const key = `p${mark}`;
      if (pct >= mark && !sent.current.has(key)) {
        sent.current.add(key);
        send("video_progress", { percent: mark });
      }
    }
  };

  return (
    <div className={className}>
      <div className="overflow-hidden rounded-3xl bg-[#0a0b0c] shadow-pop hairline" style={{ aspectRatio: `${video.width} / ${video.height}` }}>
        <video
          ref={ref}
          controls
          playsInline
          preload="none"
          poster={video.poster}
          width={video.width}
          height={video.height}
          className="h-full w-full"
          onPlay={() => {
            if (!sent.current.has("play")) {
              sent.current.add("play");
              send("video_play");
            }
          }}
          onTimeUpdate={onTime}
          onEnded={() => {
            if (!sent.current.has("end")) {
              sent.current.add("end");
              send("video_complete");
            }
          }}
          aria-label={video.name}
        >
          {video.sources.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
          <track kind="captions" src={video.captions} srcLang="en" label="English" />
          Your browser cannot play this video. The full text is on this page, and you can <a href={mp4Of(video)}>download the video</a>.
        </video>
      </div>
      {chapters && (
        <ol aria-label="Chapters" className="mt-4 flex flex-wrap gap-2">
          {chapters.map((c) => (
            <li key={c.start}>
              <button
                type="button"
                onClick={() => seek(c.start, true)}
                className="rounded-full bg-surface px-3.5 py-2 text-left text-[13px] text-fg-2 hairline hover:text-fg"
              >
                <span className="mr-2 font-medium text-gold">{clock(c.start)}</span>{c.title}
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
