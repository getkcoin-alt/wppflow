import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { btn } from "../../ui/styles";
import { API_VIDEO, CHAPTERS, TRANSCRIPT, clock } from "./apiVideo";

/** The two-minute explainer: a player, buttons to jump to the part a person needs, and the same words to read. */
export function ApiVideoCard() {
  const video = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(0);
  const chapter = [...CHAPTERS].reverse().find((c) => now >= c.at) || CHAPTERS[0];
  const jump = (at: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = at;
    void v.play().catch(() => {
      /* the browser wants a tap on the player first: the time has moved, and Play starts it */
    });
  };
  return (
    <section className="card p-5 sm:p-7 space-y-4" aria-labelledby="api-video-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 id="api-video-title" className="text-[20px] font-semibold">
            Watch: how the API works
          </h2>
          <p className="text-[14.5px] text-fg-2 mt-1 max-w-2xl">A short video in simple words: make a key, find your number, and send to a person or a group. About {API_VIDEO.minutes}, with captions.</p>
        </div>
      </div>
      <video
        ref={video}
        controls
        playsInline
        preload="metadata"
        poster={API_VIDEO.poster}
        aria-label={API_VIDEO.title}
        className="w-full rounded-2xl bg-black aspect-video"
        onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
      >
        {API_VIDEO.sources.map((s) => (
          <source key={s.src} src={s.src} type={s.type} />
        ))}
        Your browser cannot play this video. The same steps are written below.
      </video>
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-wide text-fg-3 mb-1.5">Jump to</p>
        <ul className="flex flex-wrap gap-2" aria-label="Parts of the video">
          {CHAPTERS.map((c) => (
            <li key={c.at}>
              <button type="button" onClick={() => jump(c.at)} aria-current={c.at === chapter.at ? "true" : undefined} className={`${btn(c.at === chapter.at ? "primary" : "secondary", "sm")}`}>
                {c.at === chapter.at ? <Play className="w-3.5 h-3.5" aria-hidden /> : null}
                {c.title} <span className="opacity-70 font-normal">{clock(c.at)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <details className="rounded-2xl ring-1 ring-line">
        <summary className="cursor-pointer select-none min-h-11 px-4 py-2.5 flex items-center text-[14.5px] font-medium text-fg">Read it instead</summary>
        <div className="px-4 pb-4 space-y-2 text-[14.5px] text-fg-2 leading-relaxed" aria-label="What the video says">
          {TRANSCRIPT.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </details>
    </section>
  );
}
