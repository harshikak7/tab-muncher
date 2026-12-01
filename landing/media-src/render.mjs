// Renders step clips for the landing page.
//   npm --prefix landing/media-src run clips -- 1     -> step 1 only
//   npm --prefix landing/media-src run clips          -> every step-N/ folder that has an index.html
//
// Each scene (step-N/index.html) is captured frame by frame in your installed Chrome
// (playwright-core, no browser download), then encoded with ffmpeg-static into
// ../public/media/step-N.webm (VP9), step-N.mp4 (H.264) and step-N-poster.png.
import { chromium } from "playwright-core";
import ffmpegPath from "ffmpeg-static";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "public", "media");
const FRAMES = join(HERE, ".frames");
const W = 720;
const H = 450;
const FPS = 24;
const MAX_BYTES = 400 * 1024;

const all = readdirSync(HERE)
  .map((d) => /^step-(\d+)$/.exec(d)?.[1])
  .filter((n) => n && existsSync(join(HERE, `step-${n}`, "index.html")))
  .sort((a, b) => a - b);
const wanted = process.argv.slice(2).filter(Boolean);
const steps = wanted.length ? wanted : all;
for (const n of steps) if (!all.includes(String(n))) throw new Error(`No scene at media-src/step-${n}/index.html`);

const ffmpeg = (args) => execFileSync(ffmpegPath, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
const kb = (f) => `${(statSync(f).size / 1024).toFixed(0)} KB`;

/** Encode, then step quality down until the file fits the size budget. */
function encode(label, out, attempts) {
  for (const args of attempts) {
    ffmpeg(args);
    if (statSync(out).size <= MAX_BYTES) return;
    console.log(`  ${label} is ${kb(out)}, retrying smaller…`);
  }
  console.warn(`  ! ${label} still over budget at ${kb(out)}`);
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch({ channel: "msedge" }));

try {
  for (const n of steps) {
    const scene = join(HERE, `step-${n}`, "index.html");
    const dir = join(FRAMES, `step-${n}`);
    // Clear old frames file by file (removing the folder fails on Windows if a shell is open in it).
    mkdirSync(dir, { recursive: true });
    for (const f of readdirSync(dir)) if (f.endsWith(".png")) rmSync(join(dir, f));

    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(scene).href + "?render");
    await page.evaluate(() => window.__ready);
    const { duration, poster } = await page.evaluate(() => ({
      duration: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--T")),
      poster: parseFloat(document.querySelector('meta[name="poster"]')?.content ?? "0"),
    }));
    const frames = Math.round(duration * FPS);
    console.log(`step-${n}: ${duration}s, ${frames} frames`);

    const stage = page.locator(".stage");
    for (let f = 0; f < frames; f++) {
      await page.evaluate((t) => window.__seek(t), f / FPS);
      await stage.screenshot({ path: join(dir, `f${String(f).padStart(4, "0")}.png`), animations: "allow" });
    }
    await page.close();

    const input = ["-framerate", String(FPS), "-i", join(dir, "f%04d.png")];
    const mp4 = join(OUT, `step-${n}.mp4`);
    const webm = join(OUT, `step-${n}.webm`);
    const x264 = (crf) => [...input, "-an", "-c:v", "libx264", "-preset", "veryslow", "-tune", "animation", "-crf", String(crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4];
    const vp9 = (crf) => [...input, "-an", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", String(crf), "-deadline", "good", "-cpu-used", "1", "-row-mt", "1", "-pix_fmt", "yuv420p", webm];
    encode("mp4", mp4, [x264(28), x264(32), x264(36)]);
    encode("webm", webm, [vp9(42), vp9(46), vp9(50)]);

    const posterFrame = Math.min(frames - 1, Math.round(poster * FPS));
    const posterOut = join(OUT, `step-${n}-poster.png`);
    copyFileSync(join(dir, `f${String(posterFrame).padStart(4, "0")}.png`), posterOut);

    console.log(`  mp4  ${kb(mp4)}\n  webm ${kb(webm)}\n  poster ${kb(posterOut)} (frame ${posterFrame}, ${poster}s)`);
  }
} finally {
  await browser.close();
}
