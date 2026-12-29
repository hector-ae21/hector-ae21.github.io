const TIMEOUT_MS = 8000;

/** Body of a JSON answer, or nothing when the request fails, times out or is not JSON. */
export async function readJson(
  request: typeof fetch,
  url: string,
  headers: Record<string, string> = {},
): Promise<unknown> {
  try {
    const response = await request(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok ? await response.json() : undefined;
  } catch {
    return undefined;
  }
}
