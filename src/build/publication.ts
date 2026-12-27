import type { Confirmable } from "../types/content";

/**
 * Throws when a production build would publish a fact that has not been confirmed. Every other
 * mode renders everything so that it can be reviewed.
 */
export function assertPublishable(mode: string, rendered: Record<string, Confirmable>): void {
  if (mode !== "production") return;
  const pending = Object.entries(rendered)
    .filter(([, entry]) => !entry.confirmed)
    .map(([name]) => name);
  if (pending.length > 0) {
    throw new Error(
      `Unconfirmed entries cannot be published: ${pending.join(", ")}. ` +
        "Confirm or remove them, or run `npm run build:preview`.",
    );
  }
}
