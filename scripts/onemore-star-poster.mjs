#!/usr/bin/env node
// Renders scripts/onemore-star-poster.html.
//   node scripts/onemore-star-poster.mjs            → public/onemore-star/{poster.png,poster.webp,og.png}
//   node scripts/onemore-star-poster.mjs <folder>   → also the social sizes into <folder>:
//       xiaohongshu-1242x1656.png, wechat-moments-1080x1080.png, wechat-cover-900x383.png
// Uses the Chrome installed on this machine through Playwright.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { copyFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const src = pathToFileURL("scripts/onemore-star-poster.html").href;
const out = "public/onemore-star";
const social = process.argv[2];
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const shoot = async (format, width, height, path, scale = 1) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.goto(format ? `${src}?f=${format}` : src);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path });
  await page.close();
};
await shoot("", 1242, 1656, `${out}/poster.png`);
await shoot("og", 1200, 630, `${out}/og.png`);
if (social) {
  mkdirSync(social, { recursive: true });
  copyFileSync(`${out}/poster.png`, `${social}/xiaohongshu-1242x1656.png`);
  await shoot("sq", 1080, 1080, `${social}/wechat-moments-1080x1080.png`);
  await shoot("cover", 900, 383, `${social}/wechat-cover-900x383.png`, 2);
}
await browser.close();

await sharp(`${out}/poster.png`).webp({ quality: 88 }).toFile(`${out}/poster.webp`);
console.log(`onemore-star-poster: poster.png, poster.webp and og.png → ${out}${social ? `; social sizes → ${social}` : ""}`);
