import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Download } from "lucide-react";
import { Container, Crumbs, CtaBand, FaqList, PageHero, SectionTitle } from "@/components/ui";
import { JsonLd } from "@/components/JsonLd";
import { VideoPlayer } from "@/components/VideoPlayer";
import { CHAPTERS, EXPLAINER, SHORT, VIDEO_ANSWER, VIDEO_FACTS, VIDEO_FAQS, VIDEO_NOTE, VIDEO_STEPS, clock, mp4Of } from "@/content/video";
import { faqPage, howTo, speakable, videoObject } from "@/lib/jsonld";
import { absolute } from "@/lib/site";
import { trackAttrs } from "@/lib/analytics";
import { TRIAL_LABEL, trialUrl } from "@/lib/signup";

const TITLE = "Scriwo in 2½ Minutes: Run Your WhatsApp Inbox With an AI Assistant";
const DESCRIPTION =
  "Watch how Scriwo gives a team one shared WhatsApp inbox, how Riwo qualifies each enquiry, and how Claude or ChatGPT can run it in three steps. For property agencies.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/video" },
  openGraph: {
    type: "video.other",
    url: absolute("/video"),
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: absolute(EXPLAINER.social), width: 1200, height: 630, alt: "Scriwo's AI assistant and the shared WhatsApp inbox side by side" }],
    videos: [{ url: absolute(mp4Of(EXPLAINER)), secureUrl: absolute(mp4Of(EXPLAINER)), type: "video/mp4", width: 1920, height: 1080 }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [absolute(EXPLAINER.social)] },
};

export default function VideoPage() {
  return (
    <>
      <JsonLd
        data={[
          videoObject(EXPLAINER),
          videoObject(SHORT),
          faqPage(VIDEO_FAQS),
          howTo("How to run your WhatsApp inbox from an AI assistant with Scriwo", VIDEO_STEPS),
          speakable("/video", ["[data-speakable]"]),
        ]}
      />
      <Crumbs items={[{ name: "Home", path: "/" }, { name: "Watch Scriwo in action", path: "/video" }]} />
      <PageHero eyebrow="Watch · 2½ minutes" title="One shared WhatsApp inbox, run by your AI assistant" intro={VIDEO_ANSWER}>
        <a href={trialUrl()} {...trackAttrs("trial_click", { place: "video-hero" })} className="btn-primary">
          {TRIAL_LABEL} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <Link href="/homes#whatsapp-mcp" className="btn-ghost">For property agencies</Link>
      </PageHero>

      <Container>
        <VideoPlayer video={EXPLAINER} chapters={CHAPTERS} place="video-page" className="mx-auto max-w-4xl" />
        <p className="mx-auto mt-4 max-w-4xl text-sm text-fg-3">{VIDEO_NOTE}</p>
        <p className="mx-auto mt-3 flex max-w-4xl flex-wrap gap-x-6 gap-y-2 text-sm">
          <a href={EXPLAINER.captions} className="inline-flex items-center gap-1.5 font-medium text-brand" download><Download className="h-4 w-4" aria-hidden="true" />Captions (WebVTT)</a>
          <a href="#transcript" className="font-medium text-brand">Read the transcript</a>
        </p>
      </Container>

      <Container className="mt-20 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
        <section>
          <SectionTitle eyebrow="Connect it" title="Run your inbox by asking, in three steps" />
          <ol className="mt-8 space-y-5">
            {VIDEO_STEPS.map((t, i) => (
              <li key={t} data-reveal className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface font-serif text-lg text-gold hairline">{i + 1}</span>
                <p className="pt-1.5 text-fg-2">{t}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-fg-3">An owner or administrator sets it up once. AI agent access (MCP) is included in the Business and Enterprise plans.</p>
        </section>
        <section className="card self-start p-8">
          <p className="eyebrow">In short</p>
          <h2 className="mt-3 text-2xl">What the video shows</h2>
          <ul className="mt-6 space-y-3 text-sm text-fg-2">
            {VIDEO_FACTS.map((t) => (
              <li key={t} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{t}</li>
            ))}
          </ul>
        </section>
      </Container>

      <Container className="mt-24">
        <section id="transcript">
          <SectionTitle eyebrow="Transcript" title="What is said, scene by scene" intro="The same words as the captions, grouped by scene. Select a time to jump to that part of the video." />
          <ol className="mt-10 grid gap-5 md:grid-cols-2">
            {CHAPTERS.map((c) => (
              <li key={c.start} className="card p-6">
                <h3 className="text-lg">
                  <a href={`#t=${c.start}`} className="mr-2 font-medium text-gold" aria-label={`Jump to ${clock(c.start)}`}>{clock(c.start)}</a>
                  {c.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-2">{c.summary}</p>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      <Container className="mt-24 grid items-center gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <SectionTitle eyebrow="On your phone" title="The 45-second version" intro="The same story, cut for a phone screen: 47 enquiries at midnight, Riwo qualifying them, and an assistant that replies and assigns in seconds." />
          <p className="mt-4 text-sm text-fg-3">Share it with a colleague or post it as is. <a href={SHORT.captions} className="font-medium text-brand" download>Captions (WebVTT)</a></p>
        </div>
        <VideoPlayer video={SHORT} place="video-page-short" className="mx-auto w-full max-w-[320px]" />
      </Container>

      <Container className="mt-24 grid gap-5 md:grid-cols-3">
        <Link href="/homes" className="card lift block p-6">
          <h3 className="text-lg">Scriwo Homes for property agencies</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-2">Qualified enquiries, a property pipeline, listing matches and viewings, and the same AI assistant access.</p>
        </Link>
        <Link href="/riwo" className="card lift block p-6">
          <h3 className="text-lg">Meet Riwo, the AI assistant</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-2">What Riwo asks, what it keeps, and what it will never do.</p>
        </Link>
        <Link href="/developers" className="card lift block p-6">
          <h3 className="text-lg">Developers and AI agents</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-2">API keys, signed webhooks, and the MCP setup for your assistant.</p>
        </Link>
      </Container>

      <Container className="mt-24">
        <SectionTitle eyebrow="Questions" title="About running WhatsApp from an AI assistant" />
        <div className="mt-8"><FaqList faqs={VIDEO_FAQS} /></div>
      </Container>

      <CtaBand title="Try it with your own team" body="Start a 14-day free trial of the Growth plan, no card needed. AI agent access (MCP) is part of the Business and Enterprise plans." />
    </>
  );
}
