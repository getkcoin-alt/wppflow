// Draws every frame of the video from scenes.html and build/timeline.json (deterministic: nothing depends on real time).
//   node capture.cjs preview            a still from the end of each scene, in build/preview/
//   node capture.cjs frames [fps]       every frame, in build/frames/
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const fs = require("fs");
const path = require("path");
(async () => {
  const mode = process.argv[2] || "preview";
  const fps = Number(process.argv[3] || 24);
  const tl = JSON.parse(fs.readFileSync(path.join(__dirname, "build/timeline.json"), "utf8"));
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
  await page.goto("file://" + path.join(__dirname, "scenes.html"));
  await page.evaluate((t) => window.setTimeline(t), tl);
  await page.evaluate(() => document.fonts.ready);
  if (mode === "preview") {
    const dir = path.join(__dirname, "build/preview");
    fs.mkdirSync(dir, { recursive: true });
    for (const s of tl.scenes) {
      const last = s.sentences[s.sentences.length - 1];
      for (const [label, t] of [["mid", s.start + (last.end - s.start) * 0.55], ["end", last.end - 0.05]]) {
        await page.evaluate((t) => window.renderAt(t), t);
        await page.screenshot({ path: path.join(dir, `${s.id}_${label}.png`) });
      }
    }
    console.log("previews written");
  } else {
    const dir = path.join(__dirname, "build/frames");
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const n = Math.ceil(tl.total * fps);
    for (let i = 0; i < n; i++) {
      await page.evaluate((t) => window.renderAt(t), i / fps);
      await page.screenshot({ path: path.join(dir, `f${String(i).padStart(5, "0")}.png`) });
      if (i % 240 === 0) console.log(`frame ${i}/${n}`);
    }
    console.log("frames done:", n);
  }
  await browser.close();
})();
