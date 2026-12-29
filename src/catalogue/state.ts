import { platformIds } from "./entry";
import { routes } from "../data/routes";
import { kindIds, kinds, topicIds, topics } from "../data/vocabulary";
import type { CatalogueState, Facet, Listing, Sort } from "../types/catalogue";
import type { Locale } from "../types/content";

export const PAGE_SIZE = 24;

const segments: Record<"kind" | "topic" | "page", Record<Locale, string>> = {
  kind: { en: "kind", es: "tipo" },
  topic: { en: "topic", es: "tema" },
  page: { en: "page", es: "pagina" },
};

const sorts: readonly Sort[] = ["relevance", "updated", "name"];

export const emptyState: CatalogueState = {
  q: "",
  kind: [],
  topic: [],
  platform: [],
  sort: null,
  page: 1,
};

/** Address of the static page of a listing. */
export function listingPath(lang: Locale, { kind, topic, page }: Listing): string {
  let path = routes.packages[lang];
  if (kind) path += `${segments.kind[lang]}/${kinds[kind].path[lang]}/`;
  if (topic) path += `${segments.topic[lang]}/${topics[topic].path[lang]}/`;
  return page > 1 ? `${path}${segments.page[lang]}/${page}/` : path;
}

/** What a static listing path says on its own. */
function fromPath(lang: Locale, path: string): CatalogueState {
  const parts = path.slice(routes.packages[lang].length).split("/");
  let state = emptyState;
  for (let index = 0; index + 1 < parts.length; index += 2) {
    const [segment, value] = [parts[index], parts[index + 1]];
    if (segment === segments.kind[lang]) {
      state = { ...state, kind: kindIds.filter((id) => kinds[id].path[lang] === value) };
    } else if (segment === segments.topic[lang]) {
      state = { ...state, topic: topicIds.filter((id) => topics[id].path[lang] === value) };
    } else if (segment === segments.page[lang]) {
      state = { ...state, page: pageNumber(value) };
    }
  }
  return state;
}

const pageNumber = (value: string | null | undefined): number =>
  /^[1-9]\d*$/.test(value ?? "") ? Number(value) : 1;

/** Reads an address. Parameters win over the path, and unknown values are ignored. */
export function parseState(lang: Locale, path: string, search: string): CatalogueState {
  const base = fromPath(lang, path);
  const params = new URLSearchParams(search);
  const list = <Value extends string>(
    name: Facet,
    known: readonly Value[],
    fallback: readonly Value[],
  ): readonly Value[] => {
    if (!params.has(name)) return fallback;
    const asked = params.getAll(name).flatMap((value) => value.split(","));
    return known.filter((value) => asked.includes(value));
  };
  const sort = params.get("sort") as Sort | null;
  return {
    q: params.get("q")?.trim() ?? "",
    kind: list("kind", kindIds, base.kind),
    topic: list("topic", topicIds, base.topic),
    platform: list("platform", platformIds, base.platform),
    sort: sort && sorts.includes(sort) ? sort : null,
    page: params.has("page") ? pageNumber(params.get("page")) : base.page,
  };
}

/** The address of a state on the main catalogue page. */
export function stateAddress(lang: Locale, state: CatalogueState): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  for (const facet of ["kind", "topic", "platform"] as const) {
    if (state[facet].length > 0) params.set(facet, state[facet].join(","));
  }
  if (state.sort) params.set("sort", state.sort);
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString().replaceAll("%2C", ",");
  return `${routes.packages[lang]}${query ? `?${query}` : ""}`;
}

export const isNarrowed = (state: CatalogueState): boolean =>
  state.q !== "" || state.kind.length + state.topic.length + state.platform.length > 0;

/** Adds the value to its filter, or removes it, and goes back to the first page. */
export function toggle(state: CatalogueState, facet: Facet, value: string): CatalogueState {
  const current: readonly string[] = state[facet];
  const next = current.includes(value)
    ? current.filter((other) => other !== value)
    : [...current, value];
  return { ...state, [facet]: next, page: 1 } as CatalogueState;
}

/** Numbers of the page navigation, with `0` where some are left out. */
export function pageNumbers(current: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const start = Math.min(Math.max(current - 1, 3), total - 4);
  const middle = [start, start + 1, start + 2];
  return [
    1,
    start === 3 ? 2 : 0,
    ...middle,
    start + 2 === total - 2 ? total - 1 : 0,
    total,
  ];
}

/**
 * Indexes of the options of a long filter that are shown: those that hold the query, or the
 * first eight and the selected ones until the rest are asked for.
 */
export function visibleOptions(
  options: readonly { label: string; selected: boolean }[],
  expanded: boolean,
  query: string,
): number[] {
  const wanted = query.trim().toLowerCase();
  return options.flatMap((option, index) => {
    if (wanted) return option.label.toLowerCase().includes(wanted) ? [index] : [];
    return expanded || index < 8 || option.selected ? [index] : [];
  });
}
