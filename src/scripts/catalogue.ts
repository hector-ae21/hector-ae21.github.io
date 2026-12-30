import { decodeEntry } from "../catalogue/entry";
import { fill, renderChips, renderEmpty, renderGroups, renderList, renderPager } from "../catalogue/render";
import { closest, createSearch } from "../catalogue/search";
import {
  emptyState,
  isNarrowed,
  PAGE_SIZE,
  parseState,
  stateAddress,
  toggle,
  visibleOptions,
} from "../catalogue/state";
import type {
  CatalogueEntry,
  CatalogueState,
  CatalogueStrings,
  Facet,
  IndexRow,
  RenderContext,
  Sort,
} from "../types/catalogue";
import type { Locale } from "../types/content";

const ANNOUNCE_MS = 400;

function start(root: HTMLElement): void {
  const find = <Found extends Element = HTMLElement>(selector: string): Found | null =>
    root.querySelector<Found & Element>(selector);
  const lang = root.dataset["lang"] as Locale;
  const context: RenderContext = {
    lang,
    strings: JSON.parse(root.dataset["strings"]!) as CatalogueStrings,
    icons: {
      book: find<HTMLTemplateElement>('template[data-icon="book"]')!.innerHTML,
      github: find<HTMLTemplateElement>('template[data-icon="github"]')!.innerHTML,
    },
  };
  const { strings } = context;
  const base = stateAddress(lang, emptyState);
  const input = find<HTMLInputElement>(".search input")!;
  const clear = find<HTMLButtonElement>("[data-clear-search]")!;
  const heading = find("[data-heading]")!;
  const sorting = find<HTMLDetailsElement>("[data-sort]")!;
  const facets = find(".facets");
  const filters = find<HTMLButtonElement>(".filters-toggle");

  const read = (): CatalogueState => parseState(lang, location.pathname, location.search);
  let state = read();
  let entries: readonly CatalogueEntry[] = [];
  let search: ReturnType<typeof createSearch> | undefined;
  let loading: Promise<boolean> | undefined;
  let announcing = 0;

  /** Fetches the index of the language once; `false` when it cannot be read. */
  const load = (): Promise<boolean> =>
    (loading ??= fetch(root.dataset["index"]!)
      .then(async (response) => {
        if (!response.ok) return false;
        entries = ((await response.json()) as IndexRow[]).map(decodeEntry);
        search = createSearch(entries, lang);
        return true;
      })
      .catch(() => false)
      .then((loaded) => {
        if (!loaded) loading = undefined;
        return loaded;
      }));

  function render(announce = true): void {
    const { results, counts } = search!(state);
    const narrowed = isNarrowed(state);
    const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
    const page = Math.min(state.page, pages);
    const from = (page - 1) * PAGE_SIZE;
    const shown = results.slice(from, from + PAGE_SIZE);
    const total = fill(strings.results, { n: results.length });

    heading.textContent = narrowed ? heading.dataset["resultsName"]! : strings.all;
    find("[data-range]")!.textContent =
      results.length === 0
        ? total
        : fill(strings.range, { from: from + 1, to: from + shown.length, total: results.length });
    find("[data-results]")!.innerHTML =
      results.length === 0
        ? renderEmpty(state.q ? closest(entries, state.q) : [], context, base)
        : !narrowed && entries.length <= PAGE_SIZE
          ? renderGroups(shown, context)
          : renderList(shown, context, state.q);
    const pager = find("[data-pages]")!;
    pager.hidden = pages < 2;
    pager.innerHTML = renderPager(
      page,
      pages,
      (number) => stateAddress(lang, { ...state, page: number }),
      context,
    );
    find("[data-chips]")!.innerHTML = renderChips(
      state,
      context,
      (facet, value) =>
        stateAddress(
          lang,
          facet === "q" ? { ...state, q: "", page: 1 } : toggle(state, facet, value),
        ),
      base,
    );

    for (const link of root.querySelectorAll<HTMLAnchorElement>(".facet a")) {
      const facet = link.dataset["facet"] as Facet;
      const value = link.dataset["value"]!;
      const selected = (state[facet] as readonly string[]).includes(value);
      const count = counts[facet][value] ?? 0;
      link.querySelector(".count")!.textContent = String(count);
      link.toggleAttribute("aria-disabled", !selected && count === 0);
      if (link.hasAttribute("aria-disabled")) {
        link.setAttribute("aria-disabled", "true");
        link.removeAttribute("href");
      } else {
        link.href = stateAddress(lang, toggle(state, facet, value));
      }
      if (selected) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    const chosen = state.kind.length + state.topic.length + state.platform.length;
    const label = find("[data-filters-label]");
    if (label) label.textContent = `${strings.filters} (${chosen})`;
    const tiles = find("[data-tiles]");
    if (tiles) tiles.hidden = narrowed;

    if (input.value.trim() !== state.q) input.value = state.q;
    clear.hidden = input.value === "";
    showOrder(state.sort ?? (state.q ? "relevance" : "updated"));
    delete root.dataset["pending"];
    for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-language]")) {
      link.href = stateAddress(link.dataset["language"] as Locale, state);
    }

    window.clearTimeout(announcing);
    if (announce) {
      announcing = window.setTimeout(() => {
        find("[data-announce]")!.textContent = total;
      }, ANNOUNCE_MS);
    }
  }

  /** Moves to a state: into the address, then onto the page once the index is there. */
  async function show(next: CatalogueState, mode: "push" | "replace" = "push"): Promise<void> {
    state = next;
    const address = stateAddress(lang, state);
    if (address !== location.pathname + location.search) {
      history[mode === "push" ? "pushState" : "replaceState"](null, "", address);
    }
    if (await load()) render();
    else location.assign(address);
  }

  const reveal = (): void => {
    heading.focus({ preventScroll: true });
    heading.closest(".found")!.scrollIntoView();
  };

  const openFilters = (open: boolean): void => {
    facets?.toggleAttribute("data-open", open);
    filters?.setAttribute("aria-expanded", String(open));
  };

  input.addEventListener("focus", () => void load());
  input.addEventListener("input", () => {
    const q = input.value.trim();
    clear.hidden = input.value === "";
    if (q === state.q) return;
    const sort = q ? state.sort : state.sort === "relevance" ? null : state.sort;
    void show({ ...state, q, sort, page: 1 }, state.q ? "replace" : "push");
  });
  find("form")!.addEventListener("submit", (event) => event.preventDefault());
  clear.addEventListener("click", () => {
    input.value = "";
    input.focus();
    void show({ ...state, q: "", sort: state.sort === "relevance" ? null : state.sort, page: 1 });
  });

  document.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = (event.target as Element).closest<HTMLElement>(
      "[data-facet], [data-page], [data-clear], [data-remove], [data-view-choice], [data-order], .filters-toggle, .filters-done, .facet-more",
    );
    if (!target) return;
    const data = target.dataset;

    if (target === filters) return openFilters(!facets!.hasAttribute("data-open"));
    if (target.matches(".filters-done")) {
      openFilters(false);
      return reveal();
    }
    if (target.matches(".facet-more")) {
      const expanded = target.getAttribute("aria-expanded") !== "true";
      target.setAttribute("aria-expanded", String(expanded));
      target.hidden = expanded;
      return trim(target.closest<HTMLElement>(".facet")!);
    }
    if (data["viewChoice"]) return chooseView(data["viewChoice"]);
    if (data["order"]) return chooseOrder(data["order"] as Sort);

    event.preventDefault();
    if (data["facet"]) {
      if (target.getAttribute("aria-disabled") === "true") return;
      const facet = data["facet"] as Facet;
      const value = data["value"]!;
      if ("only" in data) {
        void show({ ...emptyState, [facet]: [value] } as CatalogueState).then(reveal);
      } else {
        void show(toggle(state, facet, value));
      }
    } else if (data["page"]) {
      void show({ ...state, page: Number(data["page"]) }).then(reveal);
    } else if (data["remove"]) {
      const facet = data["remove"] as Facet | "q";
      const next =
        facet === "q"
          ? { ...state, q: "", sort: null, page: 1 }
          : toggle(state, facet, data["value"]!);
      void show(next).then(() => heading.focus({ preventScroll: true }));
    } else {
      void show({ ...emptyState, sort: state.sort === "relevance" ? null : state.sort }).then(() =>
        heading.focus({ preventScroll: true }),
      );
    }
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement;
    if (event.key === "Escape" && facets?.hasAttribute("data-open")) {
      openFilters(false);
      filters!.focus();
      return;
    }
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    if (target.isContentEditable || target.matches("input, textarea, select")) return;
    event.preventDefault();
    input.focus();
  });

  function chooseOrder(sort: Sort): void {
    sorting.open = false;
    sorting.querySelector("summary")!.focus();
    if (!sorting.querySelector(`[data-order="${sort}"][aria-current]`)) {
      void show({ ...state, sort, page: 1 });
    }
  }

  /** Marks the order in use, in the button and in its menu, and offers relevance while searching. */
  function showOrder(sort: Sort): void {
    for (const option of sorting.querySelectorAll<HTMLElement>("[data-order]")) {
      if (option.dataset["order"] === "relevance") option.hidden = state.q === "";
      if (option.dataset["order"] === sort) option.setAttribute("aria-current", "true");
      else option.removeAttribute("aria-current");
    }
    for (const label of sorting.querySelectorAll<HTMLElement>("[data-shown]")) {
      label.classList.toggle("chosen", label.dataset["shown"] === sort);
    }
  }

  function chooseView(view: string): void {
    root.dataset["view"] = view;
    for (const button of root.querySelectorAll<HTMLElement>("[data-view-choice]")) {
      button.setAttribute("aria-pressed", String(button.dataset["viewChoice"] === view));
    }
    try {
      localStorage.setItem("packages-view", view);
    } catch {
      /** Without storage the choice lasts as long as the page. */
    }
  }

  /** Hides the options of a long filter that neither the search nor the fold asks for. */
  function trim(facet: HTMLElement): void {
    const options = [...facet.querySelectorAll<HTMLAnchorElement>("li a")];
    const visible = new Set(
      visibleOptions(
        options.map((option) => ({
          label: option.querySelector(".value")!.textContent!,
          selected: option.hasAttribute("aria-current"),
        })),
        facet.querySelector(".facet-more")?.getAttribute("aria-expanded") === "true",
        facet.querySelector<HTMLInputElement>(".facet-find")?.value ?? "",
      ),
    );
    options.forEach((option, index) => {
      option.parentElement!.hidden = !visible.has(index);
    });
  }

  for (const facet of root.querySelectorAll<HTMLElement>(".facet")) {
    facet.querySelector(".facet-find")?.addEventListener("input", () => trim(facet));
    trim(facet);
  }
  chooseView(root.dataset["view"]!);

  window.addEventListener("popstate", async () => {
    const next = read();
    if (stateAddress(lang, next) === stateAddress(lang, state)) return;
    state = next;
    if (await load()) render();
    else location.reload();
  });

  /** An old link to the plugins narrows a catalogue that no longer shows them as a group. */
  const plugins =
    location.hash === "#moodle-plugins" && !find(".group#moodle-plugins") && find("#moodle-plugins");
  if (plugins) state = { ...state, kind: ["moodle-plugin"] };
  input.value = state.q;
  const asked = /[?&](q|kind|topic|platform|sort|page)=/.test(location.search);
  if (asked || plugins || document.activeElement === input) {
    void load().then((loaded) => {
      if (loaded) {
        render(asked);
        if (plugins || location.hash) {
          document.getElementById(location.hash.slice(1))?.scrollIntoView();
          if (plugins) heading.closest(".found")!.scrollIntoView();
        }
      } else delete root.dataset["pending"];
    });
  }
}

const root = document.querySelector<HTMLElement>("[data-catalogue]");
if (root) start(root);
