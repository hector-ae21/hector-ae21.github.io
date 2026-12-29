import { describe, expect, it } from "vitest";
import { closest, createSearch, fold, matches } from "../src/catalogue/search";
import { emptyState } from "../src/catalogue/state";
import type { CatalogueEntry, CatalogueState } from "../src/types/catalogue";

const entry = (name: string, extra: Partial<CatalogueEntry> = {}): CatalogueEntry => ({
  name,
  href: `/packages/${name}/`,
  kind: "library",
  topics: ["data"],
  platforms: ["npm"],
  version: "1.0.0",
  updated: "",
  license: "MIT",
  sentence: "Does something.",
  alias: "",
  links: null,
  ...extra,
});

const entries = [
  entry("resilientmq-core", { topics: ["events"], updated: "2026-01-01" }),
  entry("Autocalificador", {
    kind: "moodle-plugin",
    topics: ["assessment"],
    platforms: ["githubReleases"],
    alias: "local_autograder",
    sentence: "Califica actividades sin calificación.",
    updated: "2026-03-01",
  }),
  entry("octoform", {
    kind: "cli",
    topics: ["governance"],
    platforms: ["npm", "githubReleases"],
    sentence: "Describe repositories and review the events of a plan.",
  }),
  entry("events-viewer", { topics: ["data", "events"], updated: "2026-02-01" }),
];

const search = createSearch(entries, "es");
const found = (state: Partial<CatalogueState>): string[] =>
  search({ ...emptyState, ...state }).results.map(({ name }) => name);

describe("search", () => {
  it("ignores case and accents", () => {
    expect(found({ q: "CALIFICACION" })).toEqual(["Autocalificador"]);
    expect(found({ q: "evaluación" })).toEqual(["Autocalificador"]);
  });

  it("needs every word", () => {
    expect(found({ q: "autograder local" })).toEqual(["Autocalificador"]);
    expect(found({ q: "autograder octoform" })).toEqual([]);
  });

  it("looks in the component, the kind, the topic and the platforms", () => {
    expect(found({ q: "local_autograder" })).toEqual(["Autocalificador"]);
    expect(found({ q: "moodle" })).toEqual(["Autocalificador"]);
    expect(found({ q: "gobierno" })).toEqual(["octoform"]);
    expect(found({ q: "releases" })).toEqual(["Autocalificador", "octoform"]);
  });

  it("forgives one typo in words of five letters or more", () => {
    for (const q of ["resiliemtmq", "reslientmq", "resillientmq", "resilietnmq", "reslien"]) {
      expect(found({ q }), q).toEqual(["resilientmq-core"]);
    }
    expect(found({ q: "cora" })).toEqual([]);
    expect(found({ q: "rxsxlientmq" })).toEqual([]);
  });

  it("puts matches in the name first", () => {
    expect(found({ q: "events" })).toEqual(["events-viewer", "octoform", "resilientmq-core"]);
  });

  it("orders by date with what has none last, or by name", () => {
    expect(found({})).toEqual(["Autocalificador", "events-viewer", "resilientmq-core", "octoform"]);
    expect(found({ sort: "name" })).toEqual([
      "Autocalificador",
      "events-viewer",
      "octoform",
      "resilientmq-core",
    ]);
  });

  it("marks what matched, over accents and typos", () => {
    expect(fold("Calificación")).toBe("calificacion");
    expect(matches("Calificación", "cion")).toEqual([[8, 12]]);
    expect(matches("resilientmq-core", "reslientmq")).toEqual([[0, 11]]);
  });

  it("offers the closest names", () => {
    expect(closest(entries, "octofrom").map(({ name }) => name)).toEqual(["octoform"]);
  });
});

describe("filters", () => {
  it("joins values of a filter with or, and filters with and", () => {
    expect(found({ kind: ["cli", "moodle-plugin"] })).toEqual(["Autocalificador", "octoform"]);
    expect(found({ kind: ["cli", "moodle-plugin"], platform: ["npm"] })).toEqual(["octoform"]);
  });

  it("counts what each value would give with the other filters", () => {
    const { counts } = search({ ...emptyState, kind: ["library"], topic: ["events"] });

    expect(counts.kind).toEqual({ library: 2 });
    expect(counts.topic).toEqual({ events: 2, data: 1 });
    expect(counts.platform).toEqual({ npm: 2 });
  });

  it("counts within the search", () => {
    expect(search({ ...emptyState, q: "autocal" }).counts.kind).toEqual({ "moodle-plugin": 1 });
  });
});
