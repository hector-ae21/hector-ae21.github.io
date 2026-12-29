import { describe, expect, it } from "vitest";
import {
  emptyState,
  listingPath,
  pageNumbers,
  parseState,
  stateAddress,
  toggle,
  visibleOptions,
} from "../src/catalogue/state";

describe("the address of the catalogue", () => {
  const state = {
    q: "event queue",
    kind: ["cli", "library"],
    topic: ["events"],
    platform: ["npm"],
    sort: "name",
    page: 3,
  } as const;

  it("says everything and is read back", () => {
    const address = stateAddress("en", state);

    expect(address).toBe(
      "/packages/?q=event+queue&kind=cli,library&topic=events&platform=npm&sort=name&page=3",
    );
    expect(parseState("en", "/packages/", new URL(address, "https://x.test").search)).toEqual(state);
  });

  it("is the plain page when nothing is chosen", () => {
    expect(stateAddress("es", emptyState)).toBe("/es/paquetes/");
  });

  it("ignores unknown values", () => {
    expect(
      parseState("en", "/packages/", "?kind=cli,app&topic=nope&sort=size&page=-1&x=1"),
    ).toEqual({ ...emptyState, kind: ["cli"] });
  });

  it("reads a static page in both languages", () => {
    const spanish = listingPath("es", { topic: "events", page: 2 });

    expect(spanish).toBe("/es/paquetes/tema/eventos/pagina/2/");
    expect(parseState("es", spanish, "")).toEqual({ ...emptyState, topic: ["events"], page: 2 });
    expect(parseState("en", listingPath("en", { kind: "action", page: 1 }), "").kind).toEqual([
      "action",
    ]);
  });

  it("goes back to the first page when a filter changes", () => {
    expect(toggle(state, "kind", "cli")).toEqual({ ...state, kind: ["library"], page: 1 });
  });
});

describe("long lists", () => {
  it("numbers the pages around the current one", () => {
    expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
    expect(pageNumbers(1, 209)).toEqual([1, 2, 3, 4, 5, 0, 209]);
    expect(pageNumbers(100, 209)).toEqual([1, 0, 99, 100, 101, 0, 209]);
    expect(pageNumbers(209, 209)).toEqual([1, 0, 205, 206, 207, 208, 209]);
  });

  it("shows eight options of a filter until asked, and finds the rest", () => {
    const options = Array.from({ length: 25 }, (_, index) => ({
      label: `Value ${index}`,
      selected: index === 20,
    }));

    expect(visibleOptions(options, false, "")).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 20]);
    expect(visibleOptions(options, true, "")).toHaveLength(25);
    expect(visibleOptions(options, false, "value 2")).toEqual([2, 20, 21, 22, 23, 24]);
  });
});
