import { mkdir, readFile, writeFile } from "node:fs/promises";

const FOLDER = "node_modules/.cache";
const FRESH_MS = 60 * 60 * 1000;

/**
 * Value of a remote source: the cached one within the last hour, else a new one. When it cannot be
 * read, or `REGISTRY_OFFLINE` is set, the cached value is kept, or else the committed `fallback`.
 */
export async function remembered<Value>(
  key: string,
  load: () => Promise<Value | undefined>,
  fallback: Value,
): Promise<Value> {
  const file = `${FOLDER}/site-${key}.json`;
  const cached = await readFile(file, "utf8").then(
    (text) => JSON.parse(text) as { at: number; value: Value },
    () => undefined,
  );
  if (cached && Date.now() - cached.at < FRESH_MS) return cached.value;
  const found = process.env["REGISTRY_OFFLINE"] ? undefined : await load();
  if (found === undefined) return cached?.value ?? fallback;
  await mkdir(FOLDER, { recursive: true });
  await writeFile(file, JSON.stringify({ at: Date.now(), value: found }));
  return found;
}
