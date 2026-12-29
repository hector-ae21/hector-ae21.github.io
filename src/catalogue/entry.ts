import { platforms } from "../data/platforms";
import { kindIds, topicIds } from "../data/vocabulary";
import type { CatalogueEntry, IndexRow, PlatformId } from "../types/catalogue";

export const platformIds = Object.keys(platforms) as PlatformId[];

/** Writes an entry as a row of the search index. */
export const encodeEntry = (entry: CatalogueEntry): IndexRow => [
  entry.name,
  entry.href,
  kindIds.indexOf(entry.kind),
  entry.topics.map((topic) => topicIds.indexOf(topic)),
  entry.platforms.map((platform) => platformIds.indexOf(platform)),
  entry.version,
  entry.updated,
  entry.license,
  entry.sentence,
  entry.alias,
  entry.links ? [entry.links[0], entry.links[1]] : 0,
];

export const decodeEntry = ([
  name,
  href,
  kind,
  topics,
  where,
  version,
  updated,
  license,
  sentence,
  alias,
  links,
]: IndexRow): CatalogueEntry => ({
  name,
  href,
  kind: kindIds[kind]!,
  topics: topics.map((index) => topicIds[index]!),
  platforms: where.map((index) => platformIds[index]!),
  version,
  updated,
  license,
  sentence,
  alias,
  links: links || null,
});
