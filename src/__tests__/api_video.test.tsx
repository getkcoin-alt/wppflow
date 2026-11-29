/// <reference types="node" />
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, within, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const api = vi.hoisted(() => ({ apiGet: vi.fn() }));
vi.mock("../services/api", async (original) => ({ ...(await original<typeof import("../services/api")>()), ...api }));
import { DeveloperGuide } from "../components/developer/DeveloperGuide";
import { API_VIDEO, CHAPTERS, TRANSCRIPT, clock } from "../components/developer/postman/apiVideo";

beforeEach(() => api.apiGet.mockResolvedValue({ keys: [] }));
afterEach(() => {
  cleanup();
  for (const f of Object.values(api)) f.mockReset();
});

const tab = (t: "sdks" | "keys", props: Partial<React.ComponentProps<typeof DeveloperGuide>> = {}) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <DeveloperGuide canManage activeDevTab={t} onSelectDevTab={() => {}} {...props} />
    </QueryClientProvider>,
  );
const root = join(__dirname, "..", "..");

describe("the API explainer video in the dashboard", () => {
  it("is the first thing on the API docs tab, with a player, a poster, both formats and a sentence about what it shows", () => {
    tab("sdks");
    const card = screen.getByRole("region", { name: "Watch: how the API works" });
    const regions = screen.getAllByRole("region").map((r) => r.getAttribute("aria-labelledby"));
    expect(regions[0]).toBe("api-video-title");
    const v = within(card).getByLabelText(API_VIDEO.title) as HTMLVideoElement;
    expect(v.tagName).toBe("VIDEO");
    expect(v.hasAttribute("controls")).toBe(true);
    expect(v.getAttribute("poster")).toBe("/videos/scriwo-api-explained.jpg");
    expect(v.getAttribute("preload")).toBe("metadata");
    expect([...v.querySelectorAll("source")].map((s) => [s.getAttribute("src"), s.getAttribute("type")])).toEqual([
      ["/videos/scriwo-api-explained.webm", "video/webm"],
      ["/videos/scriwo-api-explained.mp4", "video/mp4"],
    ]);
    expect(within(card).getByText(/make a key, find your number, and send to a person or a group/)).toBeDefined();
  });

  it("has buttons that jump to each part, and the part being played is marked", () => {
    tab("sdks");
    const card = within(screen.getByRole("region", { name: "Watch: how the API works" }));
    const v = card.getByLabelText(API_VIDEO.title) as HTMLVideoElement;
    const play = vi.fn().mockResolvedValue(undefined);
    v.play = play;
    const list = within(card.getByRole("list", { name: "Parts of the video" }));
    expect(list.getAllByRole("button").length).toBe(CHAPTERS.length);
    fireEvent.click(list.getByRole("button", { name: /3 · Send to a person/ }));
    expect(v.currentTime).toBe(56);
    expect(play).toHaveBeenCalled();
    // playing on moves the mark
    Object.defineProperty(v, "currentTime", { value: 80, configurable: true });
    fireEvent.timeUpdate(v);
    expect(list.getByRole("button", { name: /Send to a group/ }).getAttribute("aria-current")).toBe("true");
    expect(list.getByRole("button", { name: /3 · Send to a person/ }).getAttribute("aria-current")).toBeNull();
  });

  it("can be read instead of watched", () => {
    tab("sdks");
    const card = within(screen.getByRole("region", { name: "Watch: how the API works" }));
    const text = card.getByLabelText("What the video says");
    expect(text.querySelectorAll("p").length).toBe(TRANSCRIPT.length);
    expect(text.textContent).toContain("Add a unique key to every message.");
    expect((card.getByText("Read it instead").closest("details") as HTMLDetailsElement).open).toBe(false);
  });

  it("is pointed to from the API keys tab", () => {
    const go = vi.fn();
    tab("keys", { onSelectDevTab: go });
    fireEvent.click(screen.getByRole("button", { name: "Watch the 2-minute video" }));
    expect(go).toHaveBeenCalledWith("sdks");
  });
});

describe("the video and what it says", () => {
  it("the chapters start at 0, rise, and end inside the video", () => {
    expect(CHAPTERS[0].at).toBe(0);
    for (let i = 1; i < CHAPTERS.length; i++) expect(CHAPTERS[i].at).toBeGreaterThan(CHAPTERS[i - 1].at);
    expect(CHAPTERS.at(-1)!.at).toBeLessThan(API_VIDEO.duration - 5);
    expect(clock(0)).toBe("0:00");
    expect(clock(75)).toBe("1:15");
    expect(clock(124)).toBe("2:04");
  });

  it("the files are there, real MP4 and WebM, a size that loads quickly, and the poster is a picture", () => {
    for (const s of API_VIDEO.sources) {
      const file = join(root, "public", s.src);
      expect(existsSync(file), s.src).toBe(true);
      const size = statSync(file).size;
      expect(size).toBeGreaterThan(500_000);
      expect(size).toBeLessThan(8 * 1024 * 1024);
      const head = readFileSync(file).subarray(0, 16);
      if (s.type === "video/mp4") expect(head.subarray(4, 8).toString("latin1")).toBe("ftyp");
      else expect([...head.subarray(0, 4)]).toEqual([0x1a, 0x45, 0xdf, 0xa3]); // the EBML header of WebM
    }
    const poster = readFileSync(join(root, "public", API_VIDEO.poster)).subarray(0, 3);
    expect([...poster]).toEqual([0xff, 0xd8, 0xff]);
  });

  it("the transcript is the narration the video was made from, word for word", () => {
    const narration = JSON.parse(readFileSync(join(root, "tools", "explainer-video", "narration.json"), "utf8"));
    const lines = narration.scenes.flatMap((s: any) => s.sentences.map((x: any) => x.text));
    expect(TRANSCRIPT).toEqual(lines);
  });

  it("says nothing that is not true of the API", () => {
    const all = TRANSCRIPT.join(" ");
    expect(all).toMatch(/up to 60 messages a minute/);
    expect(all).toMatch(/Developers, then API keys/);
    expect(all).toMatch(/Developers, then API docs/);
    expect(all).toMatch(/chat ID/);
    expect(all).toMatch(/same key twice, the message goes only once/);
  });
});
