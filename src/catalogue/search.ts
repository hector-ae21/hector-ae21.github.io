import { platforms } from "../data/platforms";
import { kinds, topics } from "../data/vocabulary";
import type {
  CatalogueEntry,
  CatalogueState,
  Facet,
  FacetCounts,
  SearchOutcome,
  Sort,
} from "../types/catalogue";
import type { Locale } from "../types/content";

/** Words shorter than this must be written exactly. */
const FUZZY_FROM = 5;
const FACETS: readonly Facet[] = ["kind", "topic", "platform"];

/** Lowercase without accents, one character for each character of `text`. */
export const fold = (text: string): string =>
  Array.from(text.normalize("NFC"), (char) =>
    char < "\u0080" ? char.toLowerCase() : char.normalize("NFD")[0]!.toLowerCase(),
  ).join("");

export const words = (text: string): string[] => fold(text).split(/[^a-z0-9]+/).filter(Boolean);

/** Whether two words differ by at most one insertion, deletion, substitution or swap. */
function oneEdit(a: string, b: string): boolean {
  const extra = a.length - b.length;
  if (extra > 1 || extra < -1) return false;
  let at = 0;
  while (at < a.length && a[at] === b[at]) at += 1;
  if (at === a.length && at === b.length) return true;
  if (extra === 1) return a.slice(at + 1) === b.slice(at);
  if (extra === -1) return a.slice(at) === b.slice(at + 1);
  return (
    a.slice(at + 1) === b.slice(at + 1) ||
    (a[at] === b[at + 1] && a[at + 1] === b[at] && a.slice(at + 2) === b.slice(at + 2))
  );
}

/** Whether `word` is `token`, or the start of it, but for one typo. */
export function near(word: string, token: string): boolean {
  if (word.length < FUZZY_FROM || token.length < word.length - 1) return false;
  return [word.length - 1, word.length, word.length + 1].some((length) =>
    oneEdit(word, token.slice(0, length)),
  );
}

const valuesOf = (entry: CatalogueEntry, facet: Facet): readonly string[] =>
  facet === "kind" ? [entry.kind] : facet === "topic" ? entry.topics : entry.platforms;

const moment = (a: CatalogueEntry, b: CatalogueEntry): number =>
  a.updated === b.updated ? 0 : a.updated > b.updated ? -1 : 1;

/** Order of a list: by name, or newest first with what has no date last. */
export function comparator(
  sort: Exclude<Sort, "relevance">,
  lang: Locale,
): (a: CatalogueEntry, b: CatalogueEntry) => number {
  const { compare } = new Intl.Collator(lang);
  return sort === "name"
    ? (a, b) => compare(a.name, b.name)
    : (a, b) => moment(a, b) || compare(a.name, b.name);
}

/** Searches, filters, counts and orders the entries of one language. */
export function createSearch(entries: readonly CatalogueEntry[], lang: Locale) {
  const vocabulary = new Set<string>();
  const prepared = entries.map((entry) => {
    const name = fold(entry.name);
    const other = fold(
      [
        entry.alias,
        entry.sentence,
        kinds[entry.kind].label[lang],
        ...entry.topics.map((topic) => topics[topic].label[lang]),
        ...entry.platforms.map((platform) => platforms[platform]),
      ].join(" "),
    );
    const nameTokens = words(name);
    const tokens = [...new Set([...nameTokens, ...words(other)])];
    for (const token of tokens) vocabulary.add(token);
    return { entry, name, other, nameTokens, tokens };
  });
  const ordered = {
    updated: [...prepared].sort((a, b) => comparator("updated", lang)(a.entry, b.entry)),
    name: [...prepared].sort((a, b) => comparator("name", lang)(a.entry, b.entry)),
  };

  return function search(state: CatalogueState): SearchOutcome {
    const terms = words(state.q);
    const misspelled = terms.map(
      (term) => new Set([...vocabulary].filter((token) => near(term, token))),
    );
    const counts: FacetCounts = { kind: {}, topic: {}, platform: {} };
    const sort = state.sort ?? (terms.length > 0 ? "relevance" : "updated");
    const matches: { entry: CatalogueEntry; inName: number; score: number }[] = [];

    for (const item of sort === "name" ? ordered.name : ordered.updated) {
      let inName = 0;
      let score = 0;
      const found = terms.every((term, index) => {
        if (item.name.includes(term)) {
          inName += 1;
          score += item.nameTokens.includes(term)
            ? 30
            : item.nameTokens.some((token) => token.startsWith(term))
              ? 25
              : 20;
          if (item.name === terms.join(" ")) score += 100;
          return true;
        }
        if (item.other.includes(term)) {
          score += 3;
          return true;
        }
        if (item.nameTokens.some((token) => misspelled[index]!.has(token))) {
          inName += 1;
          score += 10;
          return true;
        }
        score += 1;
        return item.tokens.some((token) => misspelled[index]!.has(token));
      });
      if (!found) continue;

      const failed = FACETS.filter(
        (facet) =>
          state[facet].length > 0 &&
          !valuesOf(item.entry, facet).some((value) =>
            (state[facet] as readonly string[]).includes(value),
          ),
      );
      for (const facet of FACETS) {
        if (failed.some((other) => other !== facet)) continue;
        for (const value of valuesOf(item.entry, facet)) {
          counts[facet][value] = (counts[facet][value] ?? 0) + 1;
        }
      }
      if (failed.length === 0) matches.push({ entry: item.entry, inName, score });
    }
    /** Length of a matched name: between equals, the shorter one is closer to the query. */
    const length = ({ entry, inName }: (typeof matches)[number]): number =>
      inName > 0 ? entry.name.length : 0;
    if (sort === "relevance") {
      matches.sort((a, b) => b.inName - a.inName || b.score - a.score || length(a) - length(b));
    }
    return { results: matches.map((match) => match.entry), counts };
  };
}

/** Entries whose names look most like the query, for when nothing matches. */
export function closest(
  entries: readonly CatalogueEntry[],
  query: string,
  limit = 3,
): CatalogueEntry[] {
  const pairs = (text: string): Set<string> => {
    const joined = words(text).join("");
    return new Set(Array.from(joined.slice(1), (char, index) => joined[index]! + char));
  };
  const wanted = pairs(query);
  return entries
    .map((entry) => {
      const own = pairs(entry.name);
      const shared = [...wanted].filter((pair) => own.has(pair)).length;
      return { entry, likeness: shared === 0 ? 0 : (2 * shared) / (wanted.size + own.size) };
    })
    .filter(({ likeness }) => likeness > 0.2)
    .sort((a, b) => b.likeness - a.likeness)
    .slice(0, limit)
    .map(({ entry }) => entry);
}

/** Parts of `text` that answer the query, as ordered and separate ranges. */
export function matches(text: string, query: string): [number, number][] {
  const folded = fold(text);
  const ranges: [number, number][] = [];
  for (const term of words(query)) {
    let at = folded.indexOf(term);
    if (at < 0) {
      for (const token of folded.matchAll(/[a-z0-9]+/g)) {
        if (near(term, token[0])) ranges.push([token.index, token.index + token[0].length]);
      }
    }
    for (; at >= 0; at = folded.indexOf(term, at + term.length)) {
      ranges.push([at, at + term.length]);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  return ranges.reduce<[number, number][]>((merged, [start, end]) => {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
    return merged;
  }, []);
}
