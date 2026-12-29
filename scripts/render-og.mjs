import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { SITE_URL } from "../src/data/site.ts";

const root = new URL("../", import.meta.url);
const ORIGIN = "http://site.test";
const TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
};

/** The 1200 by 630 card, drawn with the fonts and the dark colors of the built page. */
function card(host) {
  const read = (selector) => document.querySelector(selector).textContent.trim();
  const name = read(".brand span:last-child");
  const heading = document.querySelector("h1");
  const home = heading.querySelector("em") !== null;
  const title = home
    ? [...heading.children].map((line) => line.firstElementChild.innerHTML.trim()).join(" ")
    : heading.textContent.trim();
  const portrait = document.querySelector(".brand img").src;
  const detail = document.querySelector(".purpose");
  const note = home ? read(".kicker") : (detail ?? document.querySelector(".band p")).textContent.trim();
  const size = home ? 58 : detail && title.length > 14 ? 58 : 84;
  document.body.innerHTML = `
    <style>em { color: var(--accent); font-style: normal; }</style>
    <svg width="1200" height="630" fill="none" style="position:fixed;inset:0">
      <g stroke="var(--muted)" stroke-opacity=".22">
        <path d="M720 90h120l72 72h168M912 162v120l-48 48H768M1080 162l48 48v144M864 330l96 96h144l48-48M768 330v96l-48 48M960 426v96h120M840 90l48-48h96"/>
      </g>
      <g fill="var(--muted)" fill-opacity=".55">
        <circle cx="720" cy="90" r="4"/><circle cx="840" cy="90" r="4"/><circle cx="912" cy="162" r="4"/>
        <circle cx="1080" cy="162" r="4"/><circle cx="768" cy="330" r="4"/><circle cx="1128" cy="354" r="4"/>
        <circle cx="960" cy="426" r="4"/><circle cx="1080" cy="522" r="4"/><circle cx="720" cy="474" r="4"/>
      </g>
      <g fill="var(--accent)"><circle cx="912" cy="246" r="7"/><circle cx="1032" cy="426" r="7"/><circle cx="888" cy="42" r="7"/></g>
      <circle cx="864" cy="330" r="13" stroke="var(--accent)" stroke-width="2"/>
      <rect x="0" y="624" width="1200" height="6" fill="var(--accent)"/>
    </svg>
    <div style="position:relative;display:flex;flex-direction:column;justify-content:space-between;height:630px;padding:72px 80px">
      <div style="display:flex;align-items:center;gap:20px">
        <span style="width:72px;height:72px;overflow:hidden;border-radius:50%;border:1px solid var(--border-hover)">
          <img src="${portrait}" alt="" style="display:block;width:100%;height:100%;transform:scale(1.75);transform-origin:32% 26%">
        </span>
        <span style="font-size:32px;font-weight:600">${name}</span>
      </div>
      <p style="max-width:${home || detail ? 900 : 700}px;margin:0;overflow-wrap:anywhere;font-size:${size}px;font-weight:600;line-height:1.14;letter-spacing:-.03em;text-wrap:balance">${title}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:40px;font-family:var(--mono);font-size:22px;color:var(--muted)">
        <span style="display:flex;align-items:center;gap:14px;max-width:760px"><i style="flex:none;width:12px;height:12px;border-radius:50%;background:var(--accent)"></i>${note}</span>
        <span>${host}</span>
      </div>
    </div>`;
}

const browser = await chromium.launch();
const tab = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  reducedMotion: "reduce",
});
await tab.route(`${ORIGIN}/**`, async (route) => {
  const { pathname } = new URL(route.request().url());
  const path = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
  await route.fulfill({
    body: await readFile(new URL(`dist${path}`, root)),
    contentType: TYPES[extname(path)],
  });
});
/**
 * Every page of the built site that declares an image of its own. Those already drawn are left
 * alone unless `--all` asks for every one again.
 */
const all = process.argv.includes("--all");
const sitemap = await readFile(new URL("dist/sitemap.xml", root), "utf8");
for (const [, location] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const { pathname } = new URL(location);
  const html = await readFile(new URL(`dist${pathname}index.html`, root), "utf8");
  const image = /<meta name="card-image" content="([^"]+)"/.exec(html)?.[1];
  if (!image) continue;
  const target = new URL(`public${image}`, root);
  if (!all && existsSync(target)) continue;
  await tab.goto(`${ORIGIN}${pathname}`, { waitUntil: "networkidle" });
  await tab.evaluate(card, new URL(SITE_URL).host);
  await tab.evaluate(async () => {
    await Promise.all([...document.images].map((item) => item.decode()));
    await document.fonts.ready;
  });
  await tab.screenshot({ path: fileURLToPath(target) });
}
await browser.close();
