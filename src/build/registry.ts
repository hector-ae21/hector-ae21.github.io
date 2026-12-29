import { mkdir, readFile, writeFile } from "node:fs/promises";
import knownReleases from "../data/releases.json";
import knownVersions from "../data/versions.json";
import { projects } from "../data/projects";
import type { Release } from "../types/catalogue";
import { resolveReleases, resolveVersions } from "./versions";

const CACHE = "node_modules/.cache/site-releases.json";
const FRESH_MS = 60 * 60 * 1000;
const offline = Boolean(process.env["REGISTRY_OFFLINE"]);

type Cache = Record<string, Release & { at: number }>;

const cache: Cache = await readFile(CACHE, "utf8").then(
  (text) => JSON.parse(text) as Cache,
  () => ({}),
);

/**
 * Answers from the cache what was requested within the last hour and requests the rest. What
 * cannot be read keeps the cached value, or else the one committed in `src/data`.
 */
async function latest(
  source: "npm" | "release",
  keys: readonly string[],
): Promise<Record<string, Release>> {
  const committed: Record<string, Release> = source === "npm" ? knownVersions : knownReleases;
  const known: Record<string, Release> = { ...committed };
  const stale: string[] = [];
  const found: Record<string, Release> = {};
  for (const key of new Set(keys)) {
    const cached = cache[`${source}:${key}`];
    if (cached) known[key] = cached;
    if (cached && Date.now() - cached.at < FRESH_MS) found[key] = cached;
    else if (offline) {
      if (known[key]) found[key] = known[key];
    } else stale.push(key);
  }
  if (stale.length === 0) return found;

  const resolved =
    source === "npm"
      ? await resolveVersions(stale, known)
      : await resolveReleases(stale, known, fetch, process.env["GITHUB_TOKEN"]);
  const at = Date.now();
  for (const [key, value] of Object.entries(resolved)) {
        if (value !== known[key]) cache[`${source}:${key}`] = { ...value, at };
  }
  await mkdir("node_modules/.cache", { recursive: true });
  await writeFile(CACHE, JSON.stringify(cache));
  return { ...found, ...resolved };
}

export const latestVersions = (names: readonly string[]): Promise<Record<string, Release>> =>
  latest("npm", names);

export const latestReleases = (repositories: readonly string[]): Promise<Record<string, Release>> =>
  latest("release", repositories);

/** Version of the npm package of each project, requested once and shared by every page. */
export const versions: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(
    await latestVersions(projects.flatMap((project) => (project.npm ? [project.npm] : []))),
  ).map(([name, { version }]) => [name, version]),
);
