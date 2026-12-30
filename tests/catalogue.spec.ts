import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const violations = async (page: Page) =>
  (
    await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
  ).violations;

const names = (page: Page) => page.locator(".item-name");
const search = (page: Page) => page.getByRole("searchbox", { name: "Search the catalogue" });
const option = (page: Page, filter: string, value: string) =>
  page.locator(`.facet [data-facet="${filter}"][data-value="${value}"]`);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("search finds by component, forgives a typo and marks the match", async ({ page }) => {
  await page.goto("/packages/");

  await search(page).fill("autogrder");

  await expect(names(page)).toHaveText(["Autograder", "Autograder report"]);
  await expect(page.locator(".item-name mark").first()).toHaveText("Autograder");
  await expect(page).toHaveURL(/\?q=autogrder$/);
  await expect(page.locator("[data-announce]")).toHaveText("2 results");

  await page.getByRole("button", { name: "Clear the search" }).click();
  await expect(names(page)).toHaveCount(24);
});

test("the slash reaches the search, except while typing", async ({ page }) => {
  await page.goto("/packages/");

  await page.keyboard.press("/");
  await expect(search(page)).toBeFocused();
  await expect(search(page)).toHaveValue("");
  await page.keyboard.press("/");
  await expect(search(page)).toHaveValue("/");
});

test("filters narrow with counts, show as chips and can be gone back through", async ({ page }) => {
  await page.goto("/packages/");

  await option(page, "kind", "library").click();
  await expect(page).toHaveURL(/\?kind=library$/);
  await expect(names(page)).toHaveCount(6);
  await expect(option(page, "kind", "cli").locator(".count")).toHaveText("2");
  await expect(option(page, "topic", "assessment")).toHaveAttribute("aria-disabled", "true");

  await option(page, "topic", "events").click();
  await expect(names(page)).toHaveCount(3);
  await expect(page.locator(".chip")).toHaveCount(2);

  await page.goBack();
  await expect(names(page)).toHaveCount(6);
  await page.locator(".chip").click();
  await expect(names(page)).toHaveCount(24);
  await expect(page).toHaveURL(/\/packages\/$/);
});

test("an address with parameters is applied, and unknown values are not", async ({ page }) => {
  await page.goto("/es/paquetes/?kind=skill,nope&sort=name&q=grafo");

  await expect(names(page)).toHaveText(["sharedgraph"]);
  await expect(search(page).or(page.locator(".search input"))).toHaveValue("grafo");
  await expect(option(page, "kind", "skill")).toHaveAttribute("aria-current", "true");
});

test("an empty result offers a way out and the closest names", async ({ page }) => {
  await page.goto("/packages/?q=octofrm&kind=library");

  await expect(page.getByText("Nothing matches")).toBeVisible();
  await expect(page.locator(".closest a").first()).toHaveText("Octoform");
  expect(await violations(page)).toEqual([]);
  await page.locator(".empty").getByRole("link", { name: "Clear all" }).click();
  await expect(names(page)).toHaveCount(24);
});

test("the list view is remembered", async ({ page }) => {
  await page.goto("/packages/");

  await page.getByRole("button", { name: "List", exact: true }).click();
  await page.reload();

  await expect(page.getByRole("button", { name: "List", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".item-platforms").first()).toBeVisible();
  expect(await violations(page)).toEqual([]);
});

test("the order is chosen in a menu that the keyboard drives", async ({ page }) => {
  await page.goto("/packages/");
  const menu = page.locator("[data-sort]");
  const button = menu.locator("summary");
  const order = (name: string) => menu.getByRole("button", { name, exact: true });
  await expect(page.locator("select")).toHaveCount(0);
  await expect(button).toHaveAccessibleName("Order: Recently updated");

  await button.press("Enter");
  await expect(order("Recently updated")).toHaveAttribute("aria-current", "true");
  await expect(order("Most relevant")).toBeHidden();
  /** Only the menu: a link partly under it is not a target while it is open. */
  const scan = await new AxeBuilder({ page }).include("[data-sort]").withTags(["wcag2aa", "wcag22aa"]).analyze();
  expect(scan.violations).toEqual([]);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(order("Name")).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\?sort=name$/);
  await expect(menu).not.toHaveAttribute("open");
  await expect(button).toBeFocused();
  await expect(button).toHaveAccessibleName("Order: Name");

  await button.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open");
  await expect(button).toBeFocused();

  await button.click();
  await page.locator("h1").click();
  await expect(menu).not.toHaveAttribute("open");

  await button.click();
  await page.locator('[data-view-choice="cards"]').focus();
  await expect(menu).not.toHaveAttribute("open");
});

test("a search offers the order by relevance", async ({ page }) => {
  await page.goto("/packages/?q=octoform");
  const menu = page.locator("[data-sort]");

  await expect(menu.locator("summary")).toHaveAccessibleName("Order: Most relevant");
  await menu.locator("summary").click();
  await expect(menu.getByRole("button")).toHaveCount(3);
});

test("filters open as a panel on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/packages/");
  const button = page.getByRole("button", { name: "Filters (0)" });
  await expect(option(page, "kind", "skill")).toBeHidden();

  await button.click();
  expect(await violations(page)).toEqual([]);
  await option(page, "kind", "skill").click();
  await page.keyboard.press("Escape");

  await expect(page.getByRole("button", { name: "Filters (1)" })).toBeFocused();
  await expect(names(page)).toHaveCount(3);
  await expect(option(page, "kind", "skill")).toBeHidden();
});

test("the old anchors still lead somewhere", async ({ page }) => {
  for (const anchor of ["moodle-plugins", "where", "documentation-sites"]) {
    await page.goto(`/packages/#${anchor}`);

    await expect(page.locator(`#${anchor}`)).toBeInViewport();
  }
});

test("the catalogue does not shift while it applies an address", async ({ page }) => {
  await page.goto("/packages/?kind=library");
  await expect(names(page)).toHaveCount(6);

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

  expect(shift).toBeLessThan(0.1);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("filters are links to static pages", async ({ page }) => {
    await page.goto("/packages/");
    await expect(page.locator(".search")).toBeHidden();

    await option(page, "kind", "library").click();
    await expect(page).toHaveURL(/\/packages\/kind\/library\/$/);
    await expect(names(page)).toHaveCount(6);

    await page.locator(".chips").getByRole("link", { name: "Clear all" }).click();
    await expect(names(page)).toHaveCount(24);
  });
});
