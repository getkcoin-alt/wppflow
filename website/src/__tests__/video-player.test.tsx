// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const track = vi.fn();
vi.mock("@/lib/analytics", () => ({ track: (...a: unknown[]) => track(...a) }));
import { VideoPlayer } from "@/components/VideoPlayer";
import { CHAPTERS, EXPLAINER } from "@/content/video";

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("React", React); // the components rely on the build's automatic JSX runtime; vitest uses the classic one
  track.mockClear();
  // jsdom has no media engine: stand in for the three things the player uses
  Object.defineProperty(HTMLMediaElement.prototype, "play", { configurable: true, value: vi.fn(() => Promise.resolve()) });
  Object.defineProperty(HTMLMediaElement.prototype, "load", { configurable: true, value: vi.fn() });
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const video = () => host.querySelector("video") as HTMLVideoElement;
const set = (el: HTMLVideoElement, key: string, value: number) => Object.defineProperty(el, key, { configurable: true, value });
const fire = (el: Element, type: string) => act(() => void el.dispatchEvent(new Event(type, { bubbles: false })));

describe("the video player", () => {
  it("loads nothing until play, has a fixed shape, captions, and a text fallback", () => {
    act(() => root.render(<VideoPlayer video={EXPLAINER} place="test" />));
    const v = video();
    expect(v.getAttribute("preload")).toBe("none");
    expect(v.getAttribute("poster")).toBe(EXPLAINER.poster);
    expect(v.getAttribute("width")).toBe("1920");
    expect(v.getAttribute("height")).toBe("1080");
    expect(v.querySelector("track")?.getAttribute("src")).toBe(EXPLAINER.captions);
    expect([...v.querySelectorAll("source")].map((s) => s.getAttribute("src"))).toEqual(EXPLAINER.sources.map((s) => s.src));
    expect(v.textContent).toMatch(/download the video/);
    expect((v.parentElement as HTMLElement).style.aspectRatio).toBe("1920 / 1080");
  });

  it("reports play once, then 25, 50 and 75 percent once each, then the end", () => {
    act(() => root.render(<VideoPlayer video={EXPLAINER} place="test" />));
    const v = video();
    set(v, "duration", 100);
    fire(v, "play");
    fire(v, "play");
    for (const t of [10, 26, 30, 51, 76, 80]) {
      set(v, "currentTime", t);
      fire(v, "timeupdate");
    }
    fire(v, "ended");
    fire(v, "ended");
    expect(track.mock.calls).toEqual([
      ["video_play", { video: "explainer", place: "test" }],
      ["video_progress", { video: "explainer", place: "test", percent: 25 }],
      ["video_progress", { video: "explainer", place: "test", percent: 50 }],
      ["video_progress", { video: "explainer", place: "test", percent: 75 }],
      ["video_complete", { video: "explainer", place: "test" }],
    ]);
  });

  it("jumps to a scene and plays when its chapter button is pressed", () => {
    act(() => root.render(<VideoPlayer video={EXPLAINER} chapters={CHAPTERS} place="test" />));
    const v = video();
    set(v, "readyState", 4);
    const buttons = [...host.querySelectorAll("ol[aria-label='Chapters'] button")] as HTMLButtonElement[];
    expect(buttons).toHaveLength(CHAPTERS.length);
    expect(buttons[3].textContent).toContain("1:04");
    act(() => buttons[3].click());
    expect(v.currentTime).toBe(64);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
  });
});
