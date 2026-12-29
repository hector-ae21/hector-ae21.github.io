import type { Listing } from "./catalogue";
import type { Locale } from "./content";

/** A page of the site, which exists once in every language. */
export type PageId = "home" | "projects" | "packages" | "security" | "about";

/** One address of the site in every language, and what it shows. */
export interface SitePage {
  page: PageId;
  address: Record<Locale, string>;
  /** Slug of the item of the catalogue the page is about. */
  item?: string;
  /** Part of the catalogue the page lists. */
  listing?: Listing;
}
