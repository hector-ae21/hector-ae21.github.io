import { describe, expect, it } from "vitest";
import { resolveVersions } from "../src/build/versions";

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
