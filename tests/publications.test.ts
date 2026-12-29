import { describe, expect, it } from "vitest";
import { resolvePublications } from "../src/build/publications";

const work = (title: string, year: string, doi?: string, url?: string) => ({
  "work-summary": [
    {
      title: { title: { value: title } },
      "journal-title": { value: "Sensors" },
      "publication-date": { year: { value: year } },
      "external-ids": {
        "external-id": doi ? [{ "external-id-type": "doi", "external-id-value": doi }] : [],
      },
      url: url ? { value: url } : null,
    },
  ],
});

const server =
  (...group: unknown[]): typeof fetch =>
  async () =>
    Response.json({ group });

describe("resolvePublications", () => {
  it("lists works newest first, once per DOI", async () => {
    const found = await resolvePublications(
      "id",
      server(
        work("Old", "2024", "10.1000/a"),
        work("New", "2026", "10.1000/b"),
        work("Old again", "2024", "10.1000/A"),
      ),
    );

    expect(found!.map(({ title }) => title)).toEqual(["New", "Old again"]);
    expect(found![0]).toMatchObject({ journal: "Sensors", url: "https://doi.org/10.1000/b" });
  });

  it("gives no link to a work without DOI or safe address", async () => {
    const found = await resolvePublications(
      "id",
      server(work("Bare", "2025", undefined, "http://example.com")),
    );

    expect(found![0]).not.toHaveProperty("url");
  });

  it.each([
    ["the network fails", () => Promise.reject(new TypeError("offline"))],
    ["the answer is malformed", async () => Response.json({ group: [{}] })],
    ["there is no work", async () => Response.json({ group: [] })],
  ])("finds nothing when %s, so that the snapshot is published", async (_, request) => {
    await expect(resolvePublications("id", request)).resolves.toBeUndefined();
  });
});
