#!/usr/bin/env node
// Renders scripts/recorder-poster.html into public/recorder/: poster.png (1600 × 2000, the download),
// poster.webp (1200 × 1500, shown on the page) and og.png (1200 × 630, the share image for /recorder).
// Uses the Chrome installed on this machine through Playwright; run it after changing the poster.
//   node scripts/recorder-poster.mjs
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { pathToFileURL } from "node:url";

const src = pathToFileURL("scripts/recorder-poster.html").href;
const out = "public/recorder";

const browser = await chromium.launch({ channel: "chrome" });
const shoot = async (url, width, height, path) => {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path });
  await page.close();
};
await shoot(src, 1600, 2000, `${out}/poster.png`);
await shoot(`${src}?og=1`, 1200, 630, `${out}/og.png`);
await browser.close();

await sharp(`${out}/poster.png`).resize({ width: 1200 }).webp({ quality: 86 }).toFile(`${out}/poster.webp`);
console.log(`recorder-poster: poster.png, poster.webp and og.png → ${out}`);
