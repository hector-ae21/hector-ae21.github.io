import type { z } from "astro/zod";
import type { catalogueSchema } from "../catalogue/schema";
import type { platforms } from "../data/platforms";
import type { Locale } from "./content";

export type Kind = "cli" | "library" | "action" | "skill" | "moodle-plugin";

export type Topic =
  | "governance"
  | "events"
  | "data"
  | "code"
  | "administration"
  | "assessment"
  | "resources";

export type PlatformId = keyof typeof platforms;

export type Localized = Record<Locale, string>;

/** A value of a controlled vocabulary. */
export interface Term {
  label: Localized;
  /** Segment of the address of its static page. */
  path: Localized;
}

export type DocLabel =
  | "overview"
  | "getStarted"
  | "firstUse"
  | "guides"
  | "codingAgents"
  | "frameworks"
  | "troubleshooting"
  | "reference"
  | "architecture"
  | "changelog"
  | "readme"
  | "compare"
  | "documentationSet"
  | "getPro";

/** Content of one file of the catalogue. */
export type CatalogueData = z.output<typeof catalogueSchema>;

export type CatalogueItem = CatalogueData & {
  /** Name of the file, and last segment of the address of the page. */
  slug: string;
};

/** A file of the catalogue before validation across files. */
export interface CatalogueFile {
  /** File name, extension included. */
  file: string;
  data: { related?: readonly string[] };
}

/** A published version and, when the source says it, the moment it was published. */
export interface Release {
  version: string;
  updated?: string;
}

/** What a list of the catalogue needs to know about one item, in one language. */
export interface CatalogueEntry {
  name: string;
  /** Its page, or its documentation when it has none. */
  href: string;
  kind: Kind;
  topics: readonly Topic[];
  platforms: readonly PlatformId[];
  version: string;
  /** ISO 8601 moment of the last release, empty when the source does not say it. */
  updated: string;
  /** SPDX identifier, `proprietary`, or empty when the file does not state it. */
  license: string;
  sentence: string;
  /** npm package or Moodle component name, when it differs from the name. */
  alias: string;
  /** Documentation and releases, shown in the card of an item without a page. */
  links: readonly [string, string] | null;
}

/** `CatalogueEntry` as the search index file stores it. */
export type IndexRow = [
  name: string,
  href: string,
  kind: number,
  topics: number[],
  platforms: number[],
  version: string,
  updated: string,
  license: string,
  sentence: string,
  alias: string,
  links: [string, string] | 0,
];

export type Sort = "relevance" | "updated" | "name";

export type Facet = "kind" | "topic" | "platform";

/** Everything the address of the catalogue says. */
export interface CatalogueState {
  q: string;
  kind: readonly Kind[];
  topic: readonly Topic[];
  platform: readonly PlatformId[];
  /** `null` leaves the order to the context: relevance while searching, else recency. */
  sort: Sort | null;
  page: number;
}

/** A static page of the catalogue: all of it, one kind or one topic, and its page number. */
export interface Listing {
  kind?: Kind;
  topic?: Topic;
  page: number;
}

export type FacetCounts = Record<Facet, Record<string, number>>;

export interface SearchOutcome {
  results: readonly CatalogueEntry[];
  /** For each facet, the number of results each value would have given the other filters. */
  counts: FacetCounts;
}

/** Sentences of the catalogue that the browser also needs. */
export interface CatalogueStrings {
  all: string;
  results: string;
  range: string;
  none: string;
  noneHint: string;
  closest: string;
  clearAll: string;
  remove: string;
  docs: string;
  releases: string;
  proprietary: string;
  previous: string;
  next: string;
  page: string;
  pager: string;
  filters: string;
  plugins: string;
  pluginsIntro: string;
}

export interface RenderContext {
  lang: Locale;
  strings: CatalogueStrings;
  icons: { book: string; github: string };
}
