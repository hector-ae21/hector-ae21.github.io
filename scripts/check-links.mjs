import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CONTACT_EMAIL, SITE_URL as SITE } from "../src/data/site.ts";

const GONE = new Set([404, 410]);

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const pages = readdirSync(dist, { recursive: true, encoding: "utf8" }).filter((file) =>
  file.endsWith(".html"),
);

/** Built file that answers a path of this site, or undefined. */
function resolve(path) {
  const target = join(dist, decodeURIComponent(path));
  const file =
    existsSync(target) && statSync(target).isDirectory() ? join(target, "index.html") : target;
  return existsSync(file) ? file : undefined;
}

const external = new Set();
const broken = [];

for (const page of pages) {
  const html = readFileSync(join(dist, page), "utf8");
  const base = new URL(page.replaceAll("\\", "/").replace(/index\.html$/, ""), `${SITE}/`);

  for (const [, value] of html.matchAll(/\s(?:href|src|srcset)="([^"]+)"/g)) {
    for (const candidate of value.split(",")) {
      const url = new URL(candidate.trim().split(/\s+/)[0], base);
      if (url.href === `mailto:${CONTACT_EMAIL}`) continue;
      const own = url.origin === SITE;

      if (!own) {
        if (url.protocol !== "https:") broken.push(`${page}: ${url.href} is not https`);
        external.add(url.href);
        continue;
      }
      const file = resolve(url.pathname);
      if (!file) {
        broken.push(`${page}: ${url.pathname} is missing`);
      } else if (url.hash && !readFileSync(file, "utf8").includes(`id="${url.hash.slice(1)}"`)) {
        broken.push(`${page}: ${url.pathname}${url.hash} has no target`);
      }
    }
  }
}

/** Only a definite "not there" fails: several hosts refuse automated requests. */
for (const url of external) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    console.log(`${response.status} ${url}`);
    if (GONE.has(response.status)) broken.push(`${url} answered ${response.status}`);
  } catch (error) {
    console.log(`unreachable ${url} (${error.name})`);
  }
}

if (broken.length > 0) {
  console.error(broken.join("\n"));
  process.exit(1);
}
console.log(`${pages.length} pages, ${external.size} external links, none broken.`);
