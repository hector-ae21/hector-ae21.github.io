const REGISTRY = "https://registry.npmjs.org";
const GITHUB = "https://api.github.com/repos";
const TIMEOUT_MS = 5000;

/**
 * Value of `field` in the JSON answered for each key. A key whose request fails, times out or
 * answers without that field keeps its fallback value.
 */
async function resolveLatest(
  fallback: Readonly<Record<string, string>>,
  address: (key: string) => string,
  field: string,
  request: typeof fetch,
): Promise<Record<string, string>> {
  const entries = await Promise.all(
    Object.entries(fallback).map(async ([key, known]): Promise<[string, string]> => {
      try {
        const response = await request(address(key), { signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (!response.ok) return [key, known];
        const value = ((await response.json()) as Record<string, unknown>)[field];
        return [key, typeof value === "string" ? value.replace(/^v/, "") : known];
      } catch {
        return [key, known];
      }
    }),
  );
  return Object.fromEntries(entries);
}

/** Latest published version of each package according to the npm registry, with fallback. */
export const resolveVersions = (
  fallback: Readonly<Record<string, string>>,
  request: typeof fetch = fetch,
): Promise<Record<string, string>> =>
  resolveLatest(
    fallback,
    (name) => `${REGISTRY}/${name.replace("/", "%2f")}/latest`,
    "version",
    request,
  );

/** Version of the latest GitHub release of each `owner/repository`, with fallback. */
export const resolveReleases = (
  fallback: Readonly<Record<string, string>>,
  request: typeof fetch = fetch,
): Promise<Record<string, string>> =>
  resolveLatest(fallback, (repo) => `${GITHUB}/${repo}/releases/latest`, "tag_name", request);
