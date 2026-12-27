import { readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const BUDGET = { scripts: 12 * 1024, total: 30 * 1024 };

const read = (path) => readFileSync(join(dist, path), "utf8");

/** The files a script imports statically, itself included. */
function closure(entry, seen = new Set()) {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  for (const [, name] of read(entry).matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g)) {
    closure(posix.join(posix.dirname(entry), name), seen);
  }
  return seen;
}

let failed = false;
const pages = readdirSync(dist, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".html"))
  .map((file) => file.replaceAll("\\", "/"));

for (const page of pages) {
  const html = read(page);
  const files = new Set();
  for (const [, path] of html.matchAll(/(?:src|href)="\/([^"]+\.(?:js|css))"/g)) {
    if (path.endsWith(".js")) for (const file of closure(path)) files.add(file);
    else files.add(path);
  }
  const inline = [...html.matchAll(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/g)];
  const scripts = [
    ...[...files].filter((file) => file.endsWith(".js")).map(read),
    ...inline
      .filter(([, tag, attributes]) => tag === "script" && !attributes.includes("ld+json"))
      .map(([, , , code]) => code),
  ].join("");
  const styles = [
    ...[...files].filter((file) => file.endsWith(".css")).map(read),
    ...inline.filter(([, tag]) => tag === "style").map(([, , , code]) => code),
  ].join("");
  const size = {
    scripts: gzipSync(scripts).length,
    total: gzipSync(scripts).length + gzipSync(styles).length,
  };

  console.log(
    `${page}: JS ${(size.scripts / 1024).toFixed(1)} KB gzip, JS+CSS ${(size.total / 1024).toFixed(1)} KB gzip`,
  );
  if (size.scripts > BUDGET.scripts || size.total > BUDGET.total) failed = true;
}
if (failed) {
  console.error("Bundle budget exceeded.");
  process.exit(1);
}
