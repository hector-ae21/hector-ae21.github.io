import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { addresses, packageSentence, packages } from "../src/data/packages";
import { platforms } from "../src/data/platforms";
import { SITE_URL } from "../src/data/site";
import releases from "../src/data/releases.json";
import versions from "../src/data/versions.json";
import allowlist from "./public-repositories.json";

const dist = fileURLToPath(new URL("../dist", import.meta.url));

/** Text of every built file that can carry a link. */
function built(): string[] {
  return readdirSync(dist, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(html|js|xml|txt|css)$/.test(file))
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

  it("does not render email addresses or redirects", () => {
    const text = built().join("\n");

    expect(text).not.toContain("mailto:");
    expect(text).not.toMatch(/http-equiv=["']?refresh/i);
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
  const all = addresses().flatMap((address) =>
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

describe("packages", () => {
  it.each(packages)("$name has a sentence, a place to get it and a version source", (item) => {
    expect(packageSentence(item, "en")).toBeTruthy();
    expect(Object.keys(item.listings).filter((key) => !(key in platforms))).toEqual([]);
    expect(Object.keys(item.listings).length).toBeGreaterThan(0);
    if ("npm" in item.version) expect(versions).toHaveProperty([item.version.npm]);
    if ("release" in item.version) expect(releases).toHaveProperty([item.version.release]);
  });

  it("leaves the paused client without a page", () => {
    expect(packages.map((item) => item.slug)).not.toContain("moodle-client");
  });
});
