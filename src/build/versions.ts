const REGISTRY = "https://registry.npmjs.org";
const TIMEOUT_MS = 5000;

/**
 * Latest published version of each package according to the npm registry. A package whose
 * request fails, times out or answers without a version keeps its fallback value.
 */
export async function resolveVersions(
  fallback: Readonly<Record<string, string>>,
  request: typeof fetch = fetch,
): Promise<Record<string, string>> {
  const entries = await Promise.all(
    Object.entries(fallback).map(async ([name, known]): Promise<[string, string]> => {
      try {
        const response = await request(`${REGISTRY}/${name.replace("/", "%2f")}/latest`, {
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!response.ok) return [name, known];
        const body = (await response.json()) as { version?: unknown };
        return [name, typeof body.version === "string" ? body.version : known];
      } catch {
        return [name, known];
      }
    }),
  );
  return Object.fromEntries(entries);
}
