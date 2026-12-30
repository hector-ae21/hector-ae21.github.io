import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { decodeEntry } from "../src/catalogue/entry";
import { CONTACT_EMAIL, SITE_URL } from "../src/data/site";
import type { IndexRow } from "../src/types/catalogue";
import allowlist from "./public-repositories.json";
import { builtAddresses } from "./support/sitemap";

const dist = fileURLToPath(new URL("../dist", import.meta.url));

/** Text of every built file that can carry a link. */
function built(): string[] {
  return readdirSync(dist, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(html|js|json|xml|txt|css)$/.test(file))
    .map((file) => readFileSync(join(dist, file), "utf8"));
}

/** `owner` or `owner/repository` of every GitHub link in `text`. */
function githubTargets(text: string): string[] {
  /** A Marketplace listing is allowed one by one, by its whole path. */
  const links = text.matchAll(
    /github\.com\/(marketplace\/actions\/[\w.-]+|[\w.-]+)(?:\/([\w.-]+))?/g,
  );
  return [...links].map(([, owner, repository]) =>
    repository ? `${owner}/${repository.replace(/\.git$/, "")}` : owner!,
  );
}

function notAllowed(targets: string[]): string[] {
  const allowed = new Set([...allowlist.accounts, ...allowlist.repositories]);
  return targets.filter((target) => !allowed.has(target));
}

/** Every `mailto:` link and email address in `text` other than the published one. */
function foreignAddresses(text: string): string[] {
  const links = text.match(/mailto:[^"'\\\s<>)`]*/g) ?? [];
  const addresses = text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi) ?? [];
  return [
    ...links.filter((link) => link !== `mailto:${CONTACT_EMAIL}`),
    ...addresses.filter((address) => address !== CONTACT_EMAIL),
  ];
}

describe("built site", () => {
  it("links only to public GitHub repositories", () => {
    const targets = built().flatMap(githubTargets);

    expect(targets.length).toBeGreaterThan(0);
    expect(notAllowed(targets)).toEqual([]);
  });

  it("would reject a link to a repository outside the allowlist", () => {
    const targets = githubTargets('<a href="https://github.com/hector-ae21/ai_rup-flow-pro">x</a>');

    expect(notAllowed(targets)).toEqual(["hector-ae21/ai_rup-flow-pro"]);
  });

  it("publishes one email address and no redirects", () => {
    const text = built().join("\n");

    expect(text).toContain(`mailto:${CONTACT_EMAIL}`);
    expect(foreignAddresses(text)).toEqual([]);
    expect(text).not.toMatch(/http-equiv=["']?refresh/i);
  });

  it("would reject any other email address", () => {
    expect(foreignAddresses('<a href="mailto:you@example.com">x</a>')).toEqual([
      "mailto:you@example.com",
      "you@example.com",
    ]);
    expect(foreignAddresses("write to someone@harrechea.dev")).toEqual(["someone@harrechea.dev"]);
  });

  it("writes the name without an accent", () => {
    expect(built().join("\n")).not.toContain("H\u00e9ctor");
  });

  it("loads no scripts, styles or fonts from other origins", () => {
    const text = built().join("\n");

    expect(text).not.toMatch(/<script[^>]+src=["']?https?:/i);
    expect(text).not.toMatch(/<link[^>]+rel=["']?stylesheet[^>]+href=["']?https?:/i);
    expect(text).not.toMatch(/url\(["']?https?:/i);
  });
});

const page = (path: string): string => readFileSync(join(dist, path, "index.html"), "utf8");

describe("every page", () => {
  const all = builtAddresses().flatMap((address) =>
    Object.entries(address).map(([lang, path]) => ({ lang, path, address })),
  );

  it.each(all)("$path has its address, alternates, image and a place in the sitemap", (entry) => {
    const html = page(entry.path);
    const image = /property="og:image" content="([^"]+)"/.exec(html)![1]!;
    const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");

    expect(html).toContain(`<html lang="${entry.lang}"`);
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}${entry.path}">`);
    for (const [lang, path] of Object.entries(entry.address)) {
      expect(html).toContain(`hreflang="${lang}" href="${SITE_URL}${path}"`);
    }
    expect(existsSync(join(dist, new URL(image).pathname))).toBe(true);
    expect(sitemap).toContain(`<loc>${SITE_URL}${entry.path}</loc>`);
  });

  it("lists every built page in the sitemap", () => {
    const listed = new Set(all.map(({ path }) => path));
    const unlisted = readdirSync(dist, { recursive: true, encoding: "utf8" })
      .map((file) => file.replaceAll("\\", "/"))
      .filter((file) => file.endsWith("index.html"))
      .map((file) => `/${file.replace(/index\.html$/, "")}`)
      .filter((path) => !listed.has(path));

    expect(unlisted).toEqual([]);
  });

  it.each(["en", "es"])("has a title and a description of its own in %s", (language) => {
    for (const pattern of [/<title>([^<]*)<\/title>/, /name="description" content="([^"]*)"/]) {
      const found = all
        .filter(({ lang }) => lang === language)
        .map(({ path }) => pattern.exec(page(path))![1]);

      expect(new Set(found).size).toBe(found.length);
    }
  });

  it("points crawlers at the sitemap", () => {
    expect(readFileSync(join(dist, "robots.txt"), "utf8")).toContain(
      `Sitemap: ${SITE_URL}/sitemap.xml`,
    );
  });
});

const slugs = readdirSync(new URL("../src/content/catalogue", import.meta.url)).map((file) =>
  file.replace(/\.\w+$/, ""),
);

describe("the catalogue", () => {
  it.each([
    ["en", "/packages/"],
    ["es", "/es/paquetes/"],
  ])("indexes every file in %s, with a sentence and a place to get it", (lang, base) => {
    const rows = JSON.parse(readFileSync(join(dist, `catalogue.${lang}.json`), "utf8")) as IndexRow[];
    const entries = rows.map(decodeEntry);

    /** Packages published on npm that have no file yet come on top of the files. */
    expect(entries.length).toBeGreaterThanOrEqual(slugs.length);
    expect(new Set(entries.map(({ name }) => name)).size).toBe(entries.length);
    for (const entry of entries) {
      expect(entry.sentence, entry.name).toBeTruthy();
      expect(entry.platforms.length, entry.name).toBeGreaterThan(0);
      if (entry.href.startsWith(base)) expect(existsSync(join(dist, entry.href))).toBe(true);
    }
  });

  it.each(["kind/library", "kind/moodle-plugin", "topic/events"])(
    "has a static page for %s in both languages",
    (listing) => {
      const [segment, value] = listing.split("/");
      const address = builtAddresses().find(({ en }) => en === `/packages/${segment}/${value}/`)!;

      expect(address.es).toMatch(/^\/es\/paquetes\/(tipo|tema)\//);
      expect(page(address.es)).toContain('class="card item"');
    },
  );

  it("leaves the paused client without a page", () => {
    expect(builtAddresses().map(({ en }) => en)).not.toContain("/packages/moodle-client/");
  });
});
