import { describe, expect, it } from "vitest";
import { resolveReleases, resolveVersions } from "../src/build/versions";

const fallback = { "@scope/name": "1.0.0" };

describe("resolveVersions", () => {
  it("reads the latest version from the registry", async () => {
    const requested: string[] = [];
    const request = async (input: RequestInfo | URL): Promise<Response> => {
      requested.push(String(input));
      return Response.json({ version: "2.0.0" });
    };

    await expect(resolveVersions(fallback, request)).resolves.toEqual({ "@scope/name": "2.0.0" });
    expect(requested).toEqual(["https://registry.npmjs.org/@scope%2fname/latest"]);
  });

  it.each([
    ["the network fails", () => Promise.reject(new TypeError("offline"))],
    ["the registry answers an error", async () => new Response("", { status: 503 })],
    ["the answer has no version", async () => Response.json({})],
    ["the answer is not JSON", async () => new Response("<html>")],
  ])("keeps the fallback when %s", async (_, request) => {
    await expect(resolveVersions(fallback, request)).resolves.toEqual(fallback);
  });
});

describe("resolveReleases", () => {
  const known = { "owner/repository": "1.0.0" };

  it("reads the version of the latest release without its prefix", async () => {
    const requested: string[] = [];
    const request = async (input: RequestInfo | URL): Promise<Response> => {
      requested.push(String(input));
      return Response.json({ tag_name: "v2.0.0" });
    };

    await expect(resolveReleases(known, request)).resolves.toEqual({ "owner/repository": "2.0.0" });
    expect(requested).toEqual(["https://api.github.com/repos/owner/repository/releases/latest"]);
  });

  it("keeps the fallback when the request is refused", async () => {
    const request = async (): Promise<Response> => new Response("", { status: 403 });

    await expect(resolveReleases(known, request)).resolves.toEqual(known);
  });
});
