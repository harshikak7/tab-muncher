// Renders the share image: og/index.html -> ../public/og-image.png (1200x630).
//   npm --prefix landing/media-src run og
// If the PNG is over 300 KB it is re-encoded with a reduced palette.
import { chromium } from "playwright-core";
import ffmpegPath from "ffmpeg-static";
import { execFileSync } from "node:child_process";
import { renameSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "public", "og-image.png");
const MAX_BYTES = 300 * 1024;
const kb = (f) => `${(statSync(f).size / 1024).toFixed(0)} KB`;

const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch({ channel: "msedge" }));
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(join(HERE, "og", "index.html")).href + "?render");
  await page.evaluate(() => window.__ready);
  await page.locator(".stage").screenshot({ path: OUT });
} finally {
  await browser.close();
}

if (statSync(OUT).size > MAX_BYTES) {
  console.log(`og-image.png is ${kb(OUT)}, reducing colours…`);
  const tmp = OUT.replace(/\.png$/, ".tmp.png");
  execFileSync(ffmpegPath, ["-hide_banner", "-loglevel", "error", "-y", "-i", OUT, "-vf", "split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none", tmp]);
  renameSync(tmp, OUT);
}
console.log(`og-image.png ${kb(OUT)} -> ${OUT}`);
