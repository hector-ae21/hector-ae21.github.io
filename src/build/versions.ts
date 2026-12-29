import type { Release } from "../types/catalogue";

const REGISTRY = "https://registry.npmjs.org";
const GITHUB = "https://api.github.com/repos";
const TIMEOUT_MS = 5000;
const PARALLEL = 8;

type Known = Readonly<Record<string, Release>>;
type Read = (body: Record<string, unknown>) => Release | undefined;

/**
 * Latest release of each key, a few requests at a time. A key whose request fails, times out or
 * answers without a version keeps its known value, and has none when nothing is known.
 */
async function resolveLatest(
  keys: readonly string[],
  known: Known,
  address: (key: string) => string,
  read: Read,
  request: typeof fetch,
  headers: Record<string, string> = {},
): Promise<Record<string, Release>> {
  const queue = [...new Set(keys)];
  const found: Record<string, Release> = {};
  const worker = async (): Promise<void> => {
    for (let key = queue.shift(); key !== undefined; key = queue.shift()) {
      let release: Release | undefined;
      try {
        const response = await request(address(key), {
          headers,
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (response.ok) release = read((await response.json()) as Record<string, unknown>);
      } catch {
        release = undefined;
      }
      release ??= known[key];
      if (release) found[key] = release;
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  return found;
}

const release = (version: unknown, updated: unknown): Release | undefined => {
  if (typeof version !== "string") return undefined;
  /** Moodle releases add the branch they are built for, which is not part of the version. */
  const clean = version.replace(/^v/, "").replace(/-m\d+$/, "");
  return typeof updated === "string" ? { version: clean, updated } : { version: clean };
};

/** Latest published version of each npm package and when it was published. */
export const resolveVersions = (
  names: readonly string[],
  known: Known,
  request: typeof fetch = fetch,
): Promise<Record<string, Release>> =>
  resolveLatest(
    names,
    known,
    (name) => `${REGISTRY}/${name.replace("/", "%2f")}`,
    (body) => {
      const latest = (body["dist-tags"] as { latest?: unknown } | undefined)?.latest;
      const times = body["time"] as Record<string, unknown> | undefined;
      return release(latest, times?.[String(latest)]);
    },
    request,
  );

/** Latest GitHub release of each `owner/repository`. A token raises the rate limit. */
export const resolveReleases = (
  repositories: readonly string[],
  known: Known,
  request: typeof fetch = fetch,
  token: string | undefined = undefined,
): Promise<Record<string, Release>> =>
  resolveLatest(
    repositories,
    known,
    (repository) => `${GITHUB}/${repository}/releases/latest`,
    (body) => release(body["tag_name"], body["published_at"]),
    request,
    token ? { Authorization: `Bearer ${token}` } : {},
  );
