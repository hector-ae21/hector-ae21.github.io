import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { type Browser, chromium, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildSite, root } from "./support/build";
import { writeCatalogue } from "./support/fake-catalogue";

const COUNT = 5000;
const catalogue = ".astro/scale-catalogue";
const out = ".astro/scale-dist";
const dist = join(root, out);
const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

/** Run on demand with `npm run test:scale`: it takes minutes and publishes nothing. */
describe.skipIf(process.env["npm_lifecycle_event"] !== "test:scale")(`${COUNT} items`, () => {
  let browser: Browser;
  let page: Page;

  const open = async (path: string): Promise<void> => {
    await page.goto(`http://scale.test${path}`, { waitUntil: "networkidle" });
  };

  beforeAll(async () => {
    writeCatalogue(join(root, catalogue), COUNT);
    const started = Date.now();
    buildSite(catalogue, out);
    console.log(`build: ${((Date.now() - started) / 1000).toFixed(1)} s`);
    browser = await chromium.launch();
    page = await browser.newPage({ reducedMotion: "reduce" });
    await page.route("http://scale.test/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      const file = join(dist, pathname.endsWith("/") ? `${pathname}index.html` : pathname);
      if (!existsSync(file)) return route.fulfill({ status: 404, body: "" });
      return route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? "" });
    });
  }, 1_800_000);

  afterAll(async () => {
    await browser?.close();
  });

  it.each(["en", "es"])("keeps the %s index under 500 KB compressed", (lang) => {
    const index = readFileSync(join(dist, `catalogue.${lang}.json`));
    const size = gzipSync(index).length;
    console.log(
      `index ${lang}: ${(index.length / 1024).toFixed(0)} KB, ${(size / 1024).toFixed(0)} KB gzip`,
    );
    expect(size).toBeLessThan(500 * 1024);
  });

  it("filters and draws after each key in under 50 ms", async () => {
    await open("/packages/");
    await page.locator(".search input").focus();
    await page.waitForLoadState("networkidle");
    await page.locator(".search input").pressSequentially("x");
    await expect.poll(() => page.url()).toContain("q=x");

    const times = await page.evaluate(async () => {
      const input = document.querySelector<HTMLInputElement>(".search input")!;
      const measured: number[] = [];
      for (const query of ["reporting graph", "cache sync", "plugin evaluation", "workre", "qzxvkj wrong"]) {
        for (let length = 1; length <= query.length; length += 1) {
          const started = performance.now();
          input.value = query.slice(0, length);
          input.dispatchEvent(new Event("input"));
              await new Promise((resolve) => {
            const channel = new MessageChannel();
            channel.port1.onmessage = resolve;
            channel.port2.postMessage(null);
          });
          void document.body.offsetHeight;
          measured.push(performance.now() - started);
        }
      }
      return measured;
    });
    const sorted = [...times].sort((a, b) => a - b);
    console.log(
      `key press: median ${sorted[sorted.length >> 1]!.toFixed(1)} ms, ` +
        `slowest ${sorted.at(-1)!.toFixed(1)} ms over ${sorted.length}`,
    );
    expect(await page.getByText("Nothing matches").isVisible()).toBe(true);
    expect(sorted.at(-1)).toBeLessThan(50);
  });

  it("numbers its pages, with and without the script", async () => {
    const last = Math.ceil(COUNT / 24);
    await open("/packages/");
    await expect.poll(() => page.locator("[data-range]").textContent()).toBe("1-24 of 5000");
    await page.locator(`.pages a[data-page="${last}"]`).click();
    await expect.poll(() => page.locator("[data-range]").textContent()).toBe("4993-5000 of 5000");
    expect(await page.locator(".item").count()).toBe(8);
    expect(page.url()).toContain(`?page=${last}`);

    expect(existsSync(join(dist, `packages/page/${last}/index.html`))).toBe(true);
    expect(existsSync(join(dist, `packages/page/${last + 1}/index.html`))).toBe(false);
    await open("/es/paquetes/pagina/2/");
    expect(await page.locator("[data-range]").textContent()).toBe("25-48 de 5000");
  });

  it("never scrolls sideways", async () => {
    for (const width of [360, 390, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      for (const path of [
        "/packages/",
        "/packages/?q=report&kind=library",
        "/es/paquetes/tipo/plugin-de-moodle/",
        "/packages/fake-1/",
      ]) {
        await open(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${path} at ${width}px`).toBe(0);
      }
    }
  }, 120_000);
});
