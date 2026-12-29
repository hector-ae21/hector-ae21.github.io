import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildSite, root } from "./support/build";

const catalogue = ".astro/test-catalogue";
const out = ".astro/test-dist";
const read = (path: string): string => readFileSync(join(root, out, path), "utf8");

const added = `name: Added Tool
kind: cli
topics: [governance]
sentence:
  en: A tool added with one file.
  es: Una herramienta que se añade con un fichero.
role: author
version:
  fixed: 1.0.0
license: MIT
requires: [Node.js >=24]
install:
  - via: npm
    commands: [npm install --global added-tool]
listings:
  npm: https://www.npmjs.com/package/added-tool
related: [octoform]
`;

describe("adding one file to the catalogue", () => {
  beforeAll(() => {
    rmSync(join(root, catalogue), { recursive: true, force: true });
    cpSync(join(root, "src/content/catalogue"), join(root, catalogue), { recursive: true });
    writeFileSync(join(root, catalogue, "added-tool.yaml"), added);
    buildSite(catalogue, out);
  }, 180_000);

  afterAll(() => {
    rmSync(join(root, catalogue), { recursive: true, force: true });
    rmSync(join(root, out), { recursive: true, force: true });
  });

  it.each([
    ["en", "packages", "A tool added with one file."],
    ["es", "es/paquetes", "Una herramienta que se añade con un fichero."],
  ])("gives it a page, a card, a place in the index and in the sitemap in %s", (lang, base, sentence) => {
    expect(read(`${base}/added-tool/index.html`)).toContain(sentence);
    expect(read(`catalogue.${lang}.json`)).toContain(sentence);
    expect(read("sitemap.xml")).toContain(`/${base}/added-tool/</loc>`);
  });

  it("uses the general image while its own has not been drawn", () => {
    expect(read("packages/added-tool/index.html")).toMatch(
      /property="og:image" content="[^"]+\/og-packages-en\.png"/,
    );
    expect(existsSync(join(root, "public/og-package-added-tool-en.png"))).toBe(false);
  });

  it("turns a catalogue of more than one page into numbered pages and topic tiles", () => {
    const first = read("packages/index.html");

    expect(first).toContain("1-24 of 25");
    expect(first).toContain('href="/packages/page/2/"');
    expect(first).toContain("data-tiles");
    expect(read("es/paquetes/pagina/2/index.html")).toContain("25-25 de 25");
  });
});
