import { describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import sitemap from "@/app/sitemap";
import { allRoutes } from "@/lib/routes";
import { PLANS } from "@/content/plans";
import { CHAPTERS, EXPLAINER, SHORT, VIDEOS, VIDEO_ANSWER, VIDEO_FAQS, VIDEO_FACTS, VIDEO_NOTE, VIDEO_STEPS, mp4Of } from "@/content/video";
import { videoObject } from "@/lib/jsonld";

vi.mock("@/lib/catalogue", () => ({ getCatalogue: async () => ({ plans: PLANS, gstRate: 18, live: false, yearlyMonths: 10 }), taxNote: () => "See plan tax information." }));
import { GET as shortFacts } from "@/app/llms.txt/route";
import { GET as fullFacts } from "@/app/llms-full.txt/route";

const file = (publicPath: string) => `public${publicPath}`;
const cues = (vtt: string) =>
  [...vtt.matchAll(/(\d\d):(\d\d):(\d\d\.\d{3}) --> (\d\d):(\d\d):(\d\d\.\d{3})\n([^\n]+)/g)].map((m) => ({
    start: Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]),
    end: Number(m[4]) * 3600 + Number(m[5]) * 60 + Number(m[6]),
    text: m[7],
  }));

describe("explainer videos: files", () => {
  it("every file the pages point at is in the public folder, and none is too heavy to load", () => {
    for (const v of VIDEOS) {
      for (const path of [v.poster, v.posterWebp, v.social, v.captions, ...v.sources.map((s) => s.src)]) expect(existsSync(file(path)), path).toBe(true);
      for (const s of v.sources) expect(statSync(file(s.src)).size, s.src).toBeLessThan(12 * 1024 * 1024);
      expect(statSync(file(v.poster)).size).toBeLessThan(400 * 1024);
      expect(mp4Of(v)).toMatch(/\.mp4$/);
    }
  });

  it("describes each video's shape and length consistently", () => {
    expect(EXPLAINER.width / EXPLAINER.height).toBeCloseTo(16 / 9, 2);
    expect(SHORT.width / SHORT.height).toBeCloseTo(9 / 16, 2);
    for (const v of VIDEOS) {
      const m = /^PT(?:(\d+)M)?(\d+)S$/.exec(v.iso);
      expect(m, v.iso).not.toBeNull();
      expect(Number(m![1] ?? 0) * 60 + Number(m![2])).toBe(v.seconds);
    }
  });

  it("has captions in order that end inside the video", () => {
    for (const v of VIDEOS) {
      const text = readFileSync(file(v.captions), "utf8");
      expect(text.startsWith("WEBVTT")).toBe(true);
      const list = cues(text);
      expect(list.length).toBeGreaterThan(8);
      let last = 0;
      for (const c of list) {
        expect(c.start).toBeGreaterThanOrEqual(last);
        expect(c.end).toBeGreaterThan(c.start);
        last = c.end;
      }
      expect(last).toBeLessThanOrEqual(v.seconds + 1);
    }
  });

  it("splits the main video into scenes that follow each other and fill it", () => {
    expect(CHAPTERS[0].start).toBe(0);
    CHAPTERS.forEach((c, i) => {
      expect(c.end).toBeGreaterThan(c.start);
      if (i > 0) expect(c.start).toBe(CHAPTERS[i - 1].end);
    });
    expect(CHAPTERS[CHAPTERS.length - 1].end).toBe(EXPLAINER.seconds);
  });
});

describe("explainer videos: found by search and answer engines", () => {
  it("is in the sitemap with its video details, and nothing in them breaks the XML", () => {
    expect(allRoutes().map((r) => r.path)).toContain("/video");
    const entry = sitemap().find((e) => e.url === "https://www.scriwo.com/video");
    expect(entry?.videos).toHaveLength(2);
    for (const v of entry!.videos!) {
      expect(v.title.length).toBeLessThanOrEqual(100);
      expect(v.description.length).toBeLessThanOrEqual(2048);
      for (const t of [v.title, v.description, v.content_loc!, v.thumbnail_loc]) expect(t).not.toMatch(/[<>&]/);
      expect(v.content_loc).toMatch(/^https:\/\/www\.scriwo\.com\/video\/.*\.mp4$/);
      expect(v.duration).toBeGreaterThan(0);
    }
  });

  it("gives search engines the fields a video result needs, and a clip for every scene", () => {
    const o = videoObject(EXPLAINER) as Record<string, unknown> & { hasPart: { startOffset: number; endOffset: number; url: string }[] };
    for (const k of ["name", "description", "thumbnailUrl", "uploadDate", "duration", "contentUrl", "inLanguage", "transcript"]) expect(o[k], k).toBeTruthy();
    expect(o.duration).toBe("PT2M26S");
    expect(o.contentUrl).toBe("https://www.scriwo.com/video/scriwo-explainer-1080.mp4");
    expect(o.hasPart).toHaveLength(CHAPTERS.length);
    expect(o.hasPart[3]).toMatchObject({ startOffset: 64, endOffset: 102, url: "https://www.scriwo.com/video#t=64" });
    expect((videoObject(EXPLAINER, { chapters: false }) as Record<string, unknown>).hasPart).toBeUndefined();
    expect((videoObject(SHORT) as Record<string, unknown>).hasPart).toBeUndefined();
  });

  it("is listed for AI assistants with the answer, the steps and the questions", async () => {
    const short = await (await shortFacts()).text();
    const full = await (await fullFacts()).text();
    for (const text of [short, full]) {
      expect(text).toContain("https://www.scriwo.com/video");
      expect(text).toContain(VIDEO_ANSWER);
      expect(text).toContain("https://www.scriwo.com/video/scriwo-explainer-1080.mp4");
    }
    for (const q of VIDEO_FAQS) expect(full).toContain(q.q);
    for (const s of VIDEO_STEPS) expect(full).toContain(s);
  });

  it("has the watch page's own title, address and video tags", async () => {
    const { metadata } = await import("@/app/video/page");
    expect(metadata.alternates?.canonical).toBe("/video");
    expect(String(metadata.title).length).toBeLessThanOrEqual(70);
    expect(String(metadata.description).length).toBeLessThanOrEqual(170);
    const og = metadata.openGraph as { type: string; videos: { url: string; type: string }[]; images: { url: string }[] };
    expect(og.type).toBe("video.other");
    expect(og.videos[0]).toMatchObject({ url: "https://www.scriwo.com/video/scriwo-explainer-1080.mp4", type: "video/mp4" });
    expect(og.images[0].url).toBe("https://www.scriwo.com/video/scriwo-explainer-og.jpg");
  });
});

describe("explainer videos: only what is true", () => {
  const copy = JSON.stringify({ CHAPTERS, VIDEO_ANSWER, VIDEO_FACTS, VIDEO_STEPS, VIDEO_NOTE, VIDEO_FAQS, EXPLAINER, SHORT });
  const captions = VIDEOS.map((v) => readFileSync(file(v.captions), "utf8")).join("\n");

  it("never promises a guarantee, perfect safety, official status or a feature that is not built", () => {
    for (const text of [copy.replace("the official WhatsApp Business API?", ""), captions]) {
      expect(text).not.toMatch(/100\s*%|guarantee|surety|unhackable|official whatsapp|whatsapp business api partner|calendar sync|property finder|bayut/i);
    }
  });

  it("says where AI agent access comes from, whose data the examples are, and that Scriwo is independent", () => {
    expect(VIDEO_NOTE).toMatch(/sample data/);
    expect(VIDEO_NOTE).toMatch(/Business and Enterprise/);
    expect(VIDEO_NOTE).toMatch(/not affiliated with WhatsApp or Meta/);
    expect(VIDEO_NOTE).toMatch(/ChatGPT plan and workspace/);
    expect(copy).toMatch(/14-day free trial/);
  });

  it("does not claim an Arabic or Hindi video that does not exist", () => {
    expect(VIDEO_FAQS.find((f) => /Arabic or Hindi/.test(f.q))?.a).toMatch(/Not yet/);
    expect(EXPLAINER.sources.concat(SHORT.sources).every((s) => !/\.ar\.|\.hi\./.test(s.src))).toBe(true);
  });

  it("keeps the assistant under the owner's control in every description", () => {
    expect(copy).toMatch(/switch (it )?off/);
    expect(copy).toMatch(/Read only/);
    expect(copy).toMatch(/never states a price/);
  });
});
