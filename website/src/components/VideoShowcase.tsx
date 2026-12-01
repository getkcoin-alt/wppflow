import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { Container } from "./ui";
import { JsonLd } from "./JsonLd";
import { VideoPlayer } from "./VideoPlayer";
import { EXPLAINER, VIDEO_NOTE } from "@/content/video";
import { videoObject } from "@/lib/jsonld";

/**
 * The explainer video as a section of another page: a short heading, the player, and a link to the watch page that has
 * the chapters, the transcript and the answers. The video's structured data is added here, so any page that shows the
 * player also tells search engines what it is.
 */
export function VideoShowcase({ place, eyebrow = "Watch", title, body, className = "mt-24" }: { place: string; eyebrow?: string; title: string; body: string; className?: string }) {
  return (
    <Container className={className}>
      <JsonLd data={videoObject(EXPLAINER, { chapters: false })} />
      <section aria-label="Scriwo explainer video" className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div data-reveal>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg leading-relaxed text-fg-2">{body}</p>
          <Link href="/video" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand">
            <Play className="h-4 w-4" aria-hidden="true" /> Chapters, transcript and answers <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="mt-4 text-xs text-fg-3">{VIDEO_NOTE}</p>
        </div>
        <VideoPlayer video={EXPLAINER} place={place} />
      </section>
    </Container>
  );
}
