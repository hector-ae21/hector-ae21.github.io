import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Locale } from "../../src/types/content";

/** Every page of the built site in both languages, as its sitemap lists them. */
export function builtAddresses(): Record<Locale, string>[] {
  const sitemap = readFileSync(
    fileURLToPath(new URL("../../dist/sitemap.xml", import.meta.url)),
    "utf8",
  );
  const found = new Map<string, Record<Locale, string>>();
  for (const [, url] of sitemap.matchAll(/<url>(.*?)<\/url>/g)) {
    const address = Object.fromEntries(
      [...url!.matchAll(/hreflang="(\w+)" href="([^"]+)"/g)].map(([, lang, href]) => [
        lang,
        new URL(href!).pathname,
      ]),
    ) as Record<Locale, string>;
    found.set(address.en, address);
  }
  return [...found.values()];
}
