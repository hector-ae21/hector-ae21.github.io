import { listingPath, PAGE_SIZE } from "../catalogue/state";
import type { Listing } from "../types/catalogue";
import type { Locale } from "../types/content";
import type { SitePage } from "../types/routes";
import { listed, pageItems } from "./catalogue";
import { locales, packagePath, pages, routes } from "./routes";
import { kindIds, topicIds } from "./vocabulary";

const perLanguage = (address: (lang: Locale) => string): Record<Locale, string> =>
  Object.fromEntries(locales.map((lang) => [lang, address(lang)])) as Record<Locale, string>;

/** The pages of one listing, none when nothing is in it. */
function listingPages(listing: Omit<Listing, "page">): SitePage[] {
  const total = Math.ceil(listed("en", listing).length / PAGE_SIZE);
  return Array.from({ length: total }, (_, index) => {
    const own = { ...listing, page: index + 1 };
    return {
      page: "packages" as const,
      listing: own,
      address: perLanguage((lang) => listingPath(lang, own)),
    };
  });
}

/** Every page of the site in every language. */
export const sitePages = (): SitePage[] => [
  ...pages.map((page) => ({ page, address: routes[page] })),
  ...listingPages({}).slice(1),
  ...kindIds.flatMap((kind) => listingPages({ kind })),
  ...topicIds.flatMap((topic) => listingPages({ topic })),
  ...pageItems.map((item) => ({
    page: "packages" as const,
    item: item.slug,
    address: perLanguage((lang) => packagePath(item.slug, lang)),
  })),
];
