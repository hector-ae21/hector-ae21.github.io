import { describe, expect, it } from "vitest";
import { assertCatalogue, catalogueSchema } from "../src/catalogue/schema";
import { fakeItem } from "./support/fake-catalogue";

const library = fakeItem(1);

/** `field: message` of everything the schema rejects. */
function errors(data: unknown): string[] {
  const result = catalogueSchema.safeParse(data);
  return result.success
    ? []
    : result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
}

describe("the schema of a catalogue file", () => {
  it("accepts a complete item", () => {
    expect(errors(library)).toEqual([]);
  });

  it("names an unknown topic and the ones there are", () => {
    expect(errors({ ...library, topics: ["cooking"] })).toEqual([
      expect.stringMatching(/^topics\.0: unknown topic "cooking"; use one of governance, events/),
    ]);
  });

  it("names an unknown kind", () => {
    expect(errors({ ...library, kind: "app" })[0]).toMatch(/^kind: unknown kind "app"/);
  });

  it("says which language is missing", () => {
    expect(errors({ ...library, sentence: { en: "Only English." } })).toEqual([
      "sentence.es: missing the Spanish text",
    ]);
  });

  it("asks a package for what its page shows", () => {
    const { license: _license, install: _install, ...incomplete } = library;

    expect(errors(incomplete)).toEqual([
      "install: a library needs install",
      "license: a library needs a license, or null if it is proprietary",
    ]);
  });

  it("asks a Moodle plugin for its component and a documentation address", () => {
    const { component: _component, ...plugin } = fakeItem(4);

    expect(errors({ ...plugin, docs: [] })).toEqual([
      "component: a Moodle plugin needs its component name",
      "docs: an item without a page needs a documentation address",
    ]);
  });

  it("rejects a field it does not know", () => {
    expect(errors({ ...library, licence: "MIT" })[0]).toContain("licence");
  });
});

describe("the catalogue as a whole", () => {
  const file = (name: string, related: string[] = []) => ({ file: name, data: { related } });

  it("accepts files that point at each other", () => {
    expect(() => assertCatalogue([file("a.yaml", ["b"]), file("b.json", ["a"])])).not.toThrow();
  });

  it("names a related item that does not exist", () => {
    expect(() => assertCatalogue([file("a.yaml", ["gone"])])).toThrow(
      'a.yaml: related "gone" does not exist',
    );
  });

  it("names a repeated slug", () => {
    expect(() => assertCatalogue([file("a.json"), file("a.yaml")])).toThrow(
      'a.yaml: repeated slug "a", already used by a.json',
    );
  });

  it("rejects names that would not work as addresses", () => {
    expect(() => assertCatalogue([file("My_Tool.yaml"), file("topic.yaml")])).toThrow(
      /lowercase words[\s\S]*reserved/,
    );
  });
});
