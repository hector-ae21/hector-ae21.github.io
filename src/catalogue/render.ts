import { platforms } from "../data/platforms";
import { kinds, topicIds, topics } from "../data/vocabulary";
import type { CatalogueEntry, CatalogueState, RenderContext, Topic } from "../types/catalogue";
import { matches } from "./search";
import { isNarrowed, pageNumbers } from "./state";

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escape = (text: string): string => text.replace(/[&<>"']/g, (char) => entities[char]!);

/** Replaces `{name}` with the value of that name. */
export const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));

/** Escaped text with the parts that answer the query marked. */
export function highlight(text: string, query: string): string {
  if (!query) return escape(text);
  const characters = Array.from(text.normalize("NFC"));
  const piece = (from: number, to?: number): string => escape(characters.slice(from, to).join(""));
  let html = "";
  let done = 0;
  for (const [start, end] of matches(text, query)) {
    html += `${piece(done, start)}<mark>${piece(start, end)}</mark>`;
    done = end;
  }
  return html + piece(done);
}

/** One item, with what both the cards and the list show; the view decides which of it. */
export function renderEntry(
  entry: CatalogueEntry,
  context: RenderContext,
  level: 3 | 4,
  query = "",
  reveal = false,
): string {
  const { lang, strings, icons } = context;
  const version = entry.version ? `v${entry.version}` : "";
  const license = entry.license === "proprietary" ? strings.proprietary : entry.license;
  const where = entry.platforms.map((platform) => platforms[platform]).join(", ");
  const link = (url: string, icon: string, label: string): string =>
    `<li><a class="text-link" href="${escape(url)}">${icon}${escape(label)}` +
    `<span class="visually-hidden"> ${escape(entry.name)}</span></a></li>`;
  return (
    `<li class="card item"${reveal ? " data-reveal" : ""}>` +
    `<h${level} class="item-name"><a href="${escape(entry.href)}">${highlight(entry.name, query)}</a></h${level}>` +
    `<p class="item-sentence small muted">${highlight(entry.sentence, query)}</p>` +
    `<p class="item-kind mono muted">${highlight(kinds[entry.kind].label[lang], query)}</p>` +
    `<p class="item-version mono muted">${escape(version)}</p>` +
    `<p class="item-platforms mono muted">${highlight(where, query)}</p>` +
    `<p class="item-meta mono muted">${escape([version, license].filter(Boolean).join(" · "))}</p>` +
    (entry.links
      ? `<ul class="item-links">${link(entry.links[0], icons.book, strings.docs)}` +
        `${link(entry.links[1], icons.github, strings.releases)}</ul>`
      : "") +
    `</li>`
  );
}

/** Groups by first topic, with Moodle plugins in a group of their own. */
export function renderGroups(
  entries: readonly CatalogueEntry[],
  context: RenderContext,
  reveal = false,
): string {
  const { lang, strings } = context;
  const group = (title: string, items: readonly CatalogueEntry[], extra = ""): string =>
    items.length === 0
      ? ""
      : `<div class="group"${extra ? ' id="moodle-plugins"' : ""}>` +
        `<h3 class="group-head mono muted">${escape(title)}</h3>${extra}` +
        `<ul class="results">${items.map((entry) => renderEntry(entry, context, 4, "", reveal)).join("")}</ul></div>`;
  const plugins = entries.filter((entry) => entry.kind === "moodle-plugin");
  return (
    topicIds
      .map((topic: Topic) =>
        group(
          topics[topic].label[lang],
          entries.filter((entry) => entry.kind !== "moodle-plugin" && entry.topics[0] === topic),
        ),
      )
      .join("") +
    group(strings.plugins, plugins, `<p class="group-intro small muted">${escape(strings.pluginsIntro)}</p>`)
  );
}

export const renderList = (
  entries: readonly CatalogueEntry[],
  context: RenderContext,
  query = "",
  reveal = false,
): string =>
  `<ul class="results">${entries.map((entry) => renderEntry(entry, context, 3, query, reveal)).join("")}</ul>`;

export function renderPager(
  current: number,
  total: number,
  href: (page: number) => string,
  { strings }: RenderContext,
): string {
  if (total < 2) return "";
  const link = (page: number, label: string, name: string, extra = ""): string =>
    `<li><a href="${escape(href(page))}" data-page="${page}" aria-label="${escape(name)}"${extra}>${label}</a></li>`;
  const numbers = pageNumbers(current, total).map((page) =>
    page === 0
      ? `<li class="gap" aria-hidden="true">…</li>`
      : link(
          page,
          String(page),
          fill(strings.page, { page }),
          page === current ? ' aria-current="page"' : "",
        ),
  );
  return (
    `<ul>` +
    (current > 1 ? link(current - 1, "‹", strings.previous) : "") +
    numbers.join("") +
    (current < total ? link(current + 1, "›", strings.next) : "") +
    `</ul>`
  );
}

/** The filters in force as removable chips. */
export function renderChips(
  state: CatalogueState,
  context: RenderContext,
  without: (facet: "q" | "kind" | "topic" | "platform", value: string) => string,
  base: string,
): string {
  const { lang, strings } = context;
  if (!isNarrowed(state)) return "";
  const chips = [
    ...(state.q ? [["q", state.q, `"${state.q}"`] as const] : []),
    ...state.kind.map((id) => ["kind", id, kinds[id].label[lang]] as const),
    ...state.topic.map((id) => ["topic", id, topics[id].label[lang]] as const),
    ...state.platform.map((id) => ["platform", id, platforms[id]] as const),
  ];
  return (
    chips
      .map(
        ([facet, value, label]) =>
          `<li><a class="chip" href="${escape(without(facet, value))}" data-remove="${facet}" data-value="${escape(value)}">` +
          `<span class="visually-hidden">${escape(strings.remove)} </span>${escape(label)}<span aria-hidden="true">×</span></a></li>`,
      )
      .join("") +
    `<li><a class="link small" href="${escape(base)}" data-clear>${escape(strings.clearAll)}</a></li>`
  );
}

export function renderEmpty(
  near: readonly CatalogueEntry[],
  context: RenderContext,
  base: string,
): string {
  const { strings } = context;
  return (
    `<div class="card empty"><p class="empty-title">${escape(strings.none)}</p>` +
    `<p class="small muted">${escape(strings.noneHint)}</p>` +
    `<a class="button" href="${escape(base)}" data-clear>${escape(strings.clearAll)}</a>` +
    (near.length > 0
      ? `<p class="small muted">${escape(strings.closest)}</p><ul class="closest">` +
        near
          .map((entry) => `<li><a class="link" href="${escape(entry.href)}">${escape(entry.name)}</a></li>`)
          .join("") +
        `</ul>`
      : "") +
    `</div>`
  );
}
