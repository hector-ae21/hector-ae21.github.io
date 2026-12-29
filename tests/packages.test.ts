import { describe, expect, it } from "vitest";
import { resolvePackages } from "../src/build/packages";
import { discovered, withPublished } from "../src/catalogue/derive";
import type { NpmPackage } from "../src/types/remote";
import { fakeItem } from "./support/fake-catalogue";

const manifests: Record<string, object> = {
  tool: {
    description: "A tool.",
    license: "MIT",
    keywords: ["prisma"],
    engines: { node: ">=20" },
    peerDependencies: { b: "^2", a: "^1", c: "^3" },
    peerDependenciesMeta: { c: { optional: true } },
    repository: { url: "git+https://github.com/owner/tool.git" },
  },
  old: { deprecated: "Use tool.", repository: "http://example.com/old" },
  "@didactika/moodle-client": {},
};

const registry: typeof fetch = async (input) => {
  const url = String(input);
  if (url.includes("/-/v1/search")) {
    return Response.json({
      objects: Object.keys(manifests).map((name) => ({ package: { name } })),
    });
  }
  const name = decodeURIComponent(url.split("/").at(-1)!);
  return Response.json({ "dist-tags": { latest: "1.0.0" }, versions: { "1.0.0": manifests[name] } });
};

const found = async (): Promise<Record<string, NpmPackage>> =>
  (await resolvePackages("someone", [], {}, registry))!;

describe("resolvePackages", () => {
  it("reads license, requirements and repository, without the ignored packages", async () => {
    const packages = await found();

    expect(Object.keys(packages).sort()).toEqual(["old", "tool"]);
    expect(packages["tool"]).toMatchObject({
      license: "MIT",
      requires: ["Node.js >=20", "a ^1", "b ^2"],
      repository: "https://github.com/owner/tool",
    });
    expect(packages["old"]).not.toHaveProperty("repository");
  });

  it.each([
    ["the network fails", () => Promise.reject(new TypeError("offline"))],
    ["the answer is malformed", async () => Response.json({ objects: "no" })],
    ["nothing is listed", async () => Response.json({ objects: [] })],
  ])("finds nothing when %s", async (_, request) => {
    await expect(resolvePackages("someone", [], {}, request)).resolves.toBeUndefined();
  });

  it("keeps what is known of a package that cannot be read", async () => {
    const known = { name: "tool", description: "Known.", requires: [], keywords: [] };
    const request: typeof fetch = async (input) =>
      String(input).includes("search")
        ? Response.json({ objects: [{ package: { name: "tool" } }] })
        : new Response("", { status: 500 });

    await expect(resolvePackages("someone", [], { tool: known }, request)).resolves.toEqual({
      tool: known,
    });
  });
});

describe("discovered", () => {
  it("adds what no file describes and leaves deprecated packages out", async () => {
    const [item, ...rest] = discovered(await found(), [], new Set(["owner/tool"]));

    expect(rest).toEqual([]);
    expect(item).toMatchObject({
      slug: "tool",
      kind: "library",
      topics: ["data"],
      sentence: { en: "A tool.", es: "A tool." },
      install: [{ via: "npm", commands: ["npm install tool"] }],
      code: "https://github.com/owner/tool",
    });
  });

  it("links a repository only when it is known to be public", async () => {
    expect(discovered(await found(), [], new Set())[0]).not.toHaveProperty("code");
  });

  it("adds nothing for a package a file describes", async () => {
    const file = { ...fakeItem(1), slug: "mine", version: { npm: "tool" } };

    expect(discovered(await found(), [file], new Set())).toEqual([]);
  });
});

describe("withPublished", () => {
  const { license: _license, requires: _requires, ...rest } = fakeItem(1);
  const item = {
    ...rest,
    slug: "tool",
    version: { npm: "tool" },
    code: "https://github.com/owner/tool",
    listings: {},
  };

  it("fills license, requirements and listings", async () => {
    const full = withPublished(item, (await found())["tool"], true);

    expect(full).toMatchObject({
      license: "MIT",
      listings: {
        npm: "https://www.npmjs.com/package/tool",
        githubReleases: "https://github.com/owner/tool/releases",
      },
    });
  });

  it("keeps what the file says, and lists no releases where there is none", async () => {
    const full = withPublished({ ...item, license: null }, (await found())["tool"], false);

    expect(full.license).toBeNull();
    expect(full.listings).not.toHaveProperty("githubReleases");
  });
});
