import type { Locale } from "../types/content";

/** Public address of the site, without a trailing slash. */
export const SITE_URL = "https://harrechea.dev";

/** The one email address the site publishes. */
export const CONTACT_EMAIL = "me@harrechea.dev";

/** Documentation portal of the projects, in each language. */
export const DOCS_URL: Record<Locale, string> = {
  en: "https://docs.harrechea.dev/",
  es: "https://docs.harrechea.dev/es/",
};
