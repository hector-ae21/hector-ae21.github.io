import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { builtAddresses } from "./support/sitemap";

const paths = builtAddresses().flatMap((address) => Object.values(address));
const themes = ["light", "dark"] as const;
const widths = [320, 360, 390, 768, 1024, 1280, 1440, 1920];

/** Picks a language in the menu of the header. */
async function switchTo(page: Page, language: "en" | "es") {
  await page.locator("header [data-dropdown] summary").first().click();
  await page.locator(`header [data-language='${language}']`).first().click();
}

async function violations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return results.violations;
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

for (const path of paths) {
  for (const theme of themes) {
    test(`${path} has no accessibility violations in ${theme}`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
      await page.addInitScript(
        (value) => localStorage.setItem("site-lang", value),
        path.startsWith("/es/") ? "es" : "en",
      );
      await page.goto(path);

      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      expect(await violations(page)).toEqual([]);
    });
  }

  test(`${path} does not scroll sideways`, async ({ page }) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );

      expect(overflow, `${width}px`).toBe(0);
    }
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every page can be read", async ({ page }) => {
    for (const path of paths) {
      await page.goto(path);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("#contact h2")).toBeVisible();
      await expect(page.locator(".pending, .queued")).toHaveCount(0);
    }
  });

  test("a filter can be linked and followed", async ({ page }) => {
    await page.goto("/projects/#events");

    await expect(page.getByRole("heading", { name: "Kitsuform" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "@resilientmq/core" })).toBeVisible();
    await page.getByRole("link", { name: "All", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Kitsuform" })).toBeVisible();
  });
});

test("the filter narrows the projects and restores them", async ({ page }) => {
  await page.goto("/projects/");
  const cards = page.locator("article");
  const all = await cards.count();

  await page.getByRole("link", { name: "APIs and data" }).click();
  await expect(page).toHaveURL(/#data$/);
  await expect(cards.filter({ visible: true })).toHaveCount(3);
  await page.getByRole("link", { name: "All", exact: true }).click();
  await expect(cards.filter({ visible: true })).toHaveCount(all);
});

test("the home page shows three projects and links to the rest", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("article")).toHaveCount(3);
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
});

test("the navigation marks the current page", async ({ page }) => {
  await page.goto("/security/");

  await expect(
    page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Security" }),
  ).toHaveAttribute("aria-current", "page");
});

test("the language switch stays on the same page and keeps the anchor", async ({ page }) => {
  await page.goto("/projects/#moodle");

  await switchTo(page, "es");

  await expect(page).toHaveURL(/\/es\/proyectos\/#moodle$/);
  expect(await page.evaluate(() => localStorage.getItem("site-lang"))).toBe("es");
});

test("the language menu lists every language and closes on Escape and outside", async ({ page }) => {
  await page.goto("/about/");
  const menu = page.locator("header [data-dropdown]").first();
  const toggle = menu.locator("summary");

  await toggle.press("Enter");
  await expect(menu.getByRole("link", { name: "English" })).toHaveAttribute("aria-current", "true");
  await expect(menu.getByRole("link", { name: "Español" })).toHaveAttribute(
    "href",
    "/es/sobre-mi/",
  );
  expect(await violations(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open");
  await expect(toggle).toBeFocused();

  await toggle.click();
  await page.locator("h1").click();
  await expect(menu).not.toHaveAttribute("open");
});

test("the language menu fits a phone and Escape leaves the page menu open", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const pageMenu = page.locator("[data-menu]");
  const menu = pageMenu.locator("[data-dropdown]");

  await pageMenu.locator("> summary").click();
  await menu.locator("summary").click();
  const box = (await menu.locator(".popover").boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);

  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open");
  await expect(pageMenu).toHaveAttribute("open");
});

test("the footer leads to the documentation and the source in each language", async ({ page }) => {
  for (const [path, documentation, url] of [
    ["/", "Documentation", "https://docs.harrechea.dev/"],
    ["/es/", "Documentación", "https://docs.harrechea.dev/es/"],
  ] as const) {
    await page.addInitScript(() => localStorage.clear());
    await page.goto(path);

    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: documentation })).toHaveAttribute("href", url);
    await expect(footer.locator("[data-language], [data-theme-toggle]")).toHaveCount(0);
    await expect(footer.getByRole("link", { name: "Ko-fi" })).toHaveCount(0);
  }
});

test.describe("with a Spanish browser", () => {
  test.use({ locale: "es-ES" });

  test("an English address leads to the Spanish page", async ({ page }) => {
    await page.goto("/projects/?from=a#data");

    await expect(page).toHaveURL(/\/es\/proyectos\/\?from=a#data$/);
  });

  test("the chosen language wins", async ({ page }) => {
    await page.goto("/es/");
    await switchTo(page, "en");
    await expect(page).toHaveURL(/:\d+\/$/);

    await page.goto("/security/");

    await expect(page).toHaveURL(/\/security\/$/);
  });

  test("a browser without storage stays, as a choice could not be kept", async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("Storage is disabled", "SecurityError");
        },
      }),
    );
    await page.goto("/security/");

    await expect(page).toHaveURL(/\/security\/$/);
  });
});

test.describe("with an English browser", () => {
  test.use({ locale: "en-US" });

  test("neither language redirects on its own", async ({ page }) => {
    await page.goto("/about/");
    await expect(page).toHaveURL(/\/about\/$/);
    await page.goto("/es/sobre-mi/");
    await expect(page).toHaveURL(/\/es\/sobre-mi\/$/);
  });

  test("a stored Spanish choice leads to the Spanish page", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("site-lang", "es"));
    await page.goto("/about/");

    await expect(page).toHaveURL(/\/es\/sobre-mi\/$/);
  });
});

test("the terminal shows the configuration, the plan and the apply run", async ({ page }) => {
  await page.goto("/");
  const terminal = page.locator(".window");

  await expect(terminal.getByText("All changes applied.")).toBeVisible();
  await terminal.locator("label", { hasText: "plan" }).click();
  await expect(terminal.getByText("This command only reports.")).toBeVisible();
  await expect(terminal.getByText("All changes applied.")).toBeHidden();
  await terminal.locator("label", { hasText: "octoform.yml" }).click();
  await expect(terminal.getByRole("region", { name: "Contents of octoform.yml" })).toBeVisible();
});

test("the terminal plays by itself until it is touched", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  await expect(page.locator("#tab-config")).toBeChecked();
  await page.locator(".window label", { hasText: "plan" }).click();

  await expect(page.locator(".window .queued")).toHaveCount(0);
  await page.waitForTimeout(2500);
  await expect(page.locator("#tab-plan")).toBeChecked();
});

test("nothing moves when reduced motion is asked for", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator(".pending, .queued, .play")).toHaveCount(0);
  const running = await page.evaluate(
    () => document.getAnimations().filter((item) => item.playState === "running").length,
  );
  expect(running).toBe(0);
  const frame = (): Promise<string> =>
    page.locator("canvas").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const first = await frame();
  await page.waitForTimeout(500);
  expect(await frame()).toBe(first);
});

test("the network moves when motion is welcome", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/security/");
  const frame = (): Promise<string> =>
    page.locator("canvas").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const first = await frame();

  await expect.poll(frame).not.toBe(first);
});

test("the network scrolls with the content, in the same frame", async ({ page }) => {
  await page.goto("/about/");
  await page.evaluate(() => document.fonts.ready);
  /** Pixels of a strip of the drawing, one frame after scrolling to a position. */
  const strip = (scroll: number, top: number): Promise<string> =>
    page.evaluate(
      async ([position, from]) => {
        window.scrollTo({ top: position!, behavior: "instant" });
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const canvas = document.querySelector("canvas")!;
        const image = canvas.getContext("2d")!.getImageData(0, from!, canvas.width, 300);
        return image.data.join();
      },
      [scroll, top],
    );
  const before = await strip(0, 400);

  expect(before).toMatch(/[1-9]/);
  expect(await strip(300, 100)).toBe(before);
});

test("the network is not printed", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ media: "print" });

  await expect(page.locator("canvas")).toBeHidden();
});

test("the layout does not shift while the page loads", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.waitForTimeout(1500);

  const shift = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          resolve(
            list
              .getEntries()
              .reduce((sum, entry) => sum + (entry as unknown as { value: number }).value, 0),
          );
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(0), 300);
      }),
  );

  expect(shift).toBeLessThan(0.01);
});

test("the menu opens on a phone and closes on a link and on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator("[data-menu]");
  const toggle = menu.locator("> summary");

  await expect(toggle).toHaveCSS("outline-style", "none");
  await toggle.click();
  await expect(toggle).toHaveCSS("outline-style", "none");
  expect(await violations(page)).toEqual([]);
  const contact = menu.getByRole("link", { name: "Contact" });
  await expect(contact).toHaveAttribute("href", "mailto:me@harrechea.dev");
  await contact.click();
  await expect(menu).not.toHaveAttribute("open");

  await toggle.click();
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open");
  await expect(toggle).toBeFocused();
});

test("contact is an email, in the header, the section and the footer", async ({ page }) => {
  await page.goto("/");
  const address = "mailto:me@harrechea.dev";

  for (const link of [
    page.locator("header").getByRole("link", { name: "Contact" }),
    page.locator("#contact").getByRole("link", { name: "me@harrechea.dev" }),
    page.locator("footer").getByRole("link", { name: "Email" }),
  ]) {
    await expect(link).toHaveAttribute("href", address);
    await expect(link).not.toHaveAttribute("rel");
  }
});

test("dark is the default and the chosen theme is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Dark theme" }).first().click();
  await page.reload();

  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("an install command is copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/projects/");

  await page.getByRole("button", { name: "Copy install command of Kitsuform", exact: true }).click();

  await expect(page.locator("[data-copy-status]")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "npm i -g @hector21/kitsuform",
  );
});

test("blocks below the fold appear when reached", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const contact = page.locator("#contact [data-reveal]");
  await expect(contact).toHaveClass(/pending/);

  await contact.scrollIntoViewIfNeeded();

  await expect(contact).not.toHaveClass(/pending/);
});

test("a project card leads to the page of its package", async ({ page }) => {
  await page.goto("/projects/");

  await page.getByRole("link", { name: "Details Kitsuform" }).click();

  await expect(page).toHaveURL(/\/packages\/kitsuform\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kitsuform");
  await expect(
    page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Catalogue" }),
  ).toHaveAttribute("aria-current", "true");
});

test("a package page switches language and follows the browser", async ({ page }) => {
  await page.goto("/packages/octoform/");
  await switchTo(page, "es");
  await expect(page).toHaveURL(/\/es\/paquetes\/octoform\/$/);

  await page.goto("/packages/sharedgraph/#install-title");
  await expect(page).toHaveURL(/\/es\/paquetes\/sharedgraph\/#install-title$/);
});

test("a package page leads back through its topic", async ({ page }) => {
  await page.goto("/packages/octoform/");
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });

  await crumbs.getByRole("link", { name: "Governance" }).click();

  await expect(page).toHaveURL(/\/packages\/topic\/governance\/$/);
  await expect(page.getByRole("heading", { level: 3, name: "Kitsuform" })).toBeVisible();
});

test("a platform tile narrows the catalogue to what is published there", async ({ page }) => {
  await page.goto("/packages/");

  await page.locator("#where").getByRole("link", { name: /Agensi/ }).click();

  await expect(page).toHaveURL(/\/packages\/\?platform=agensi$/);
  await expect(page.locator(".item-name")).toHaveText(["rup-flow", "rup-flow Pro"], {
    ignoreCase: true,
  });
});

test("a package page does not shift while it loads", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/packages/octoform/");
  await page.waitForTimeout(1500);

  const shift = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          resolve(
            list
              .getEntries()
              .reduce((sum, entry) => sum + (entry as unknown as { value: number }).value, 0),
          );
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(0), 300);
      }),
  );

  expect(shift).toBeLessThan(0.01);
});
