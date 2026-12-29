import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { getCollection } from "astro:content";
import { resolvePackages } from "../build/packages";
import { latestReleases, latestVersions } from "../build/registry";
import { remembered } from "../build/remembered";
import publicRepositories from "../../tests/public-repositories.json";
import { discovered, githubRepository, withPublished } from "../catalogue/derive";
import { platformIds } from "../catalogue/entry";
import { assertCatalogue } from "../catalogue/schema";
import { comparator, createSearch } from "../catalogue/search";
import { CATALOGUE_DIR } from "../catalogue/source";
import { emptyState } from "../catalogue/state";
import { dictionaries } from "../i18n";
import type { Card, CardLink } from "../types/card";
import type {
  CatalogueEntry,
  CatalogueItem,
  FacetCounts,
  Listing,
  Release,
} from "../types/catalogue";
import type { FilterId, Locale } from "../types/content";
import type { NpmPackage } from "../types/remote";
import packageSnapshot from "./packages.json";
import { kindIds, topicIds } from "./vocabulary";
import { locales, ogImage, packagePath } from "./routes";

/** npm account whose packages are listed. */
const MAINTAINER = "hector21";

/** How many items the home page shows at most. */
const FEATURED = 3;

const files: CatalogueItem[] = (await getCollection("catalogue")).map((entry) => ({
  ...entry.data,
  slug: entry.id,
}));
const npmName = ({ version }: CatalogueItem): string[] =>
  version && "npm" in version ? [version.npm] : [];

const known: Record<string, NpmPackage> = packageSnapshot;
const packages = await remembered(
  "packages",
  () => resolvePackages(MAINTAINER, files.flatMap(npmName), known),
  known,
);

const codeOf = (item: CatalogueItem): string | undefined => githubRepository(item.code);
const sources = files.flatMap((item) => (item.version ? [item.version] : []));
const released = await latestReleases([
  ...sources.flatMap((from) => ("release" in from ? [from.release] : [])),
  ...files.flatMap((item) => codeOf(item) ?? []),
]);

const described = files.map((item) =>
  withPublished(item, packages[npmName(item)[0] ?? ""], (codeOf(item) ?? "") in released),
);
/** A catalogue folder of its own, as tests use, holds everything it is about. */
const found = process.env["CATALOGUE_DIR"]
  ? []
  : discovered(packages, described, new Set(publicRepositories.repositories));
const collection: CatalogueItem[] = [...described, ...found];
const bySlug = new Map(collection.map((item) => [item.slug, item]));

assertCatalogue(
  (await readdir(CATALOGUE_DIR))
    .filter((file) => /\.(yaml|json)$/.test(file))
    .map((file) => ({ file, data: bySlug.get(file.replace(/\.\w+$/, "")) ?? {} })),
);

const published = await latestVersions(collection.flatMap(npmName));

export function findItem(slug: string): CatalogueItem {
  return bySlug.get(slug)!;
}

export function releaseOf({ version }: CatalogueItem): Release | undefined {
  if (!version) return undefined;
  if ("npm" in version) return published[version.npm];
  if ("release" in version) return released[version.release];
  return version.date
    ? { version: version.fixed, updated: version.date }
    : { version: version.fixed };
}

export const nameOf = (item: CatalogueItem, lang: Locale): string =>
  typeof item.name === "string" ? item.name : item.name[lang];

export const urlOf = (url: string | Record<Locale, string>, lang: Locale): string =>
  typeof url === "string" ? url : url[lang];

/** An item has a page of its own when there is something to install. */
export const hasPage = (item: CatalogueItem): boolean => Boolean(item.install);

function entryOf(item: CatalogueItem, lang: Locale): CatalogueEntry {
  const release = releaseOf(item);
  const docs = item.docs[0] ? urlOf(item.docs[0].url, lang) : undefined;
  const where = platformIds.filter((platform) => item.listings[platform]);
  const name = nameOf(item, lang);
  const alias = item.component ?? (item.version && "npm" in item.version ? item.version.npm : "");
  return {
    name,
    href: hasPage(item) ? packagePath(item.slug, lang) : (docs ?? item.listings[where[0]!]!),
    kind: item.kind,
    topics: item.topics,
    platforms: where,
    version: release?.version ?? "",
    updated: release?.updated?.slice(0, 16) ?? "",
    license: item.license === null ? "proprietary" : (item.license ?? ""),
    sentence: item.sentence[lang],
    alias: alias === name ? "" : alias,
    links:
      !hasPage(item) && docs && item.listings.githubReleases
        ? [docs, item.listings.githubReleases]
        : null,
  };
}

function prepare(lang: Locale) {
  const order = comparator("updated", lang);
  const all = collection
    .map((item) => ({ item, entry: entryOf(item, lang) }))
    .sort((a, b) => order(a.entry, b.entry));
  const entries = all.map(({ entry }) => entry);
  return {
    entries,
    items: all.map(({ item }) => item),
    byKind: new Map(kindIds.map((id) => [id, entries.filter((entry) => entry.kind === id)])),
    byTopic: new Map(
      topicIds.map((id) => [id, entries.filter((entry) => entry.topics.includes(id))]),
    ),
  };
}

const prepared = Object.fromEntries(locales.map((lang) => [lang, prepare(lang)])) as Record<
  Locale,
  ReturnType<typeof prepare>
>;

/** Every entry of a language, newest first. */
export const entries = (lang: Locale): readonly CatalogueEntry[] => prepared[lang].entries;

/** The entries of one static listing, newest first, before splitting them into pages. */
export function listed(lang: Locale, { kind, topic }: Omit<Listing, "page">) {
  const { entries: all, byKind, byTopic } = prepared[lang];
  return (kind ? byKind.get(kind) : topic ? byTopic.get(topic) : all)!;
}

const searches = new Map<Locale, ReturnType<typeof createSearch>>();
const counted = new Map<string, FacetCounts>();

/**
 * Counts of the filters of a static listing, computed once: every page of a listing shows the
 * same ones and counting reads the whole catalogue.
 */
export function listingCounts(lang: Locale, { kind, topic }: Omit<Listing, "page">): FacetCounts {
  const key = `${lang} ${kind ?? ""} ${topic ?? ""}`;
  let counts = counted.get(key);
  if (!counts) {
    let search = searches.get(lang);
    if (!search) searches.set(lang, (search = createSearch(prepared[lang].entries, lang)));
    counts = search({ ...emptyState, kind: kind ? [kind] : [], topic: topic ? [topic] : [] }).counts;
    counted.set(key, counts);
  }
  return counts;
}

/** Items with a page of their own, by first topic and name: the order of previous and next. */
export const pageItems = [...collection]
  .filter(hasPage)
  .sort(
    (a, b) =>
      topicIds.indexOf(a.topics[0]!) - topicIds.indexOf(b.topics[0]!) ||
      nameOf(a, "en").localeCompare(nameOf(b, "en")),
  );

/** Path of the Open Graph image drawn for an item, whether or not it exists yet. */
export const itemCard = (slug: string, lang: Locale): string => `/og-package-${slug}-${lang}.png`;

/** The image of an item, or the one of the catalogue while its own has not been drawn. */
export const itemImage = (slug: string, lang: Locale): string =>
  existsSync(`public${itemCard(slug, lang)}`) ? itemCard(slug, lang) : ogImage("packages", lang);

/** Documentation sites of the items, newest first, each address once. */
export function documentationSites(lang: Locale): { name: string; url: string }[] {
  const seen = new Set<string>();
  return prepared[lang].items.flatMap((item) => {
    const url = item.site?.[lang];
    if (!url || seen.has(url)) return [];
    seen.add(url);
    return [{ name: nameOf(item, lang), url }];
  });
}

/** Cards of the items marked `featured`, in that order. */
export function featuredCards(lang: Locale): Card[] {
  const text = dictionaries[lang].projects;
  return collection
    .filter((item) => item.featured)
    .sort((a, b) => a.featured! - b.featured!)
    .slice(0, FEATURED)
    .map((item) => {
      const npm = item.version && "npm" in item.version ? item.version.npm : undefined;
      const version = npm ? releaseOf(item)?.version : undefined;
      const links: CardLink[] = [];
      if (hasPage(item)) {
        links.push({
          label: dictionaries[lang].packages.details,
          url: packagePath(item.slug, lang),
          icon: "arrowRight",
        });
      }
      if (item.listings.agensi) {
        links.push({
          label: item.license === null ? text.agensiPaid : text.agensiFree,
          url: item.listings.agensi,
          icon: "package",
        });
      }
      if (item.site) links.push({ label: text.documentation, url: item.site[lang], icon: "book" });
      if (item.code) links.push({ label: text.code, url: item.code, icon: "github" });
      if (item.listings.npm) links.push({ label: "npm", url: item.listings.npm, icon: "npm" });
      return {
        id: item.slug,
        name: nameOf(item, lang),
        meta: [item.role && text.roles[item.role], version && `v${version}`]
          .filter(Boolean)
          .join(" · "),
        sentence: item.sentence[lang],
        links,
        command: item.command ?? item.install?.[0]?.commands[0],
        group: (item.kind === "skill" ? "skills" : item.topics[0]) as FilterId,
        visual: item.visual,
        parts: [],
        bundle: false,
      };
    });
}
