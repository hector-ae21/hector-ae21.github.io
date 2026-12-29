import { describe, expect, it } from "vitest";
import { resolveReleases, resolveVersions } from "../src/build/versions";

const names = ["@scope/name"];
const fallback = { "@scope/name": { version: "1.0.0", updated: "2026-01-01T00:00:00Z" } };

describe("resolveVersions", () => {
  it("reads the latest version and its date from the registry", async () => {
    const requested: string[] = [];
    const request = async (input: RequestInfo | URL): Promise<Response> => {
      requested.push(String(input));
      return Response.json({
        "dist-tags": { latest: "2.0.0" },
        time: { "2.0.0": "2026-02-01T00:00:00Z", modified: "2026-03-01T00:00:00Z" },
      });
    };

    await expect(resolveVersions(names, fallback, request)).resolves.toEqual({
      "@scope/name": { version: "2.0.0", updated: "2026-02-01T00:00:00Z" },
    });
    expect(requested).toEqual(["https://registry.npmjs.org/@scope%2fname"]);
  });

  it.each([
    ["the network fails", () => Promise.reject(new TypeError("offline"))],
    ["the registry answers an error", async () => new Response("", { status: 503 })],
    ["the answer has no version", async () => Response.json({})],
    ["the answer is not JSON", async () => new Response("<html>")],
  ])("keeps the fallback when %s", async (_, request) => {
    await expect(resolveVersions(names, fallback, request)).resolves.toEqual(fallback);
  });

  it("gives no version and no date to what has never been read", async () => {
    const request = async (): Promise<Response> => new Response("", { status: 404 });

    await expect(resolveVersions(["new"], {}, request)).resolves.toEqual({});
  });

  it("asks for a few at a time, and one failure does not touch the rest", async () => {
    let open = 0;
    let most = 0;
    const many = Array.from({ length: 40 }, (_, index) => `p${index}`);
    const request = async (input: RequestInfo | URL): Promise<Response> => {
      most = Math.max(most, (open += 1));
      await new Promise((resolve) => setTimeout(resolve, 1));
      open -= 1;
      if (String(input).endsWith("/p7")) throw new TypeError("offline");
      return Response.json({ "dist-tags": { latest: "3.0.0" } });
    };

    const found = await resolveVersions(many, {}, request);

    expect(most).toBeLessThanOrEqual(8);
    expect(Object.keys(found)).toHaveLength(39);
  });
});

describe("resolveReleases", () => {
  const repositories = ["owner/repository"];
  const known = { "owner/repository": { version: "1.0.0" } };

  it("reads the latest release without its prefix or Moodle branch", async () => {
    const requested: string[] = [];
    const request = async (input: RequestInfo | URL): Promise<Response> => {
      requested.push(String(input));
      return Response.json({ tag_name: "v2.0.0-m503", published_at: "2026-02-01T00:00:00Z" });
    };

    await expect(resolveReleases(repositories, known, request)).resolves.toEqual({
      "owner/repository": { version: "2.0.0", updated: "2026-02-01T00:00:00Z" },
    });
    expect(requested).toEqual(["https://api.github.com/repos/owner/repository/releases/latest"]);
  });

  it("keeps the fallback when the request is refused", async () => {
    const request = async (): Promise<Response> => new Response("", { status: 403 });

    await expect(resolveReleases(repositories, known, request)).resolves.toEqual(known);
  });
});
