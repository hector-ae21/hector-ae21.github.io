/** The address when it is a well formed `https` one without credentials, else nothing. */
export function httpsUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || !URL.canParse(value)) return undefined;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password ? value : undefined;
}
