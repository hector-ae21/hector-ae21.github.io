import { z } from "astro/zod";
import type { Publication } from "../types/remote";
import { readJson } from "./request";
import { httpsUrl } from "./safe-url";

const value = z.object({ value: z.string() }).nullish();

const externalIds = z
  .object({
    "external-id": z.array(
      z.object({ "external-id-type": z.string(), "external-id-value": z.string() }),
    ),
  })
  .nullish();

const summary = z.object({
  title: z.object({ title: z.object({ value: z.string().min(1) }) }),
  "journal-title": value,
  "publication-date": z.object({ year: value }).nullish(),
  "external-ids": externalIds,
  url: value,
});

const works = z.object({
  group: z.array(z.object({ "work-summary": z.array(summary).min(1) })),
});

const DOI = /^10\.\d{4,9}\/\S+$/;

function publicationOf(work: z.output<typeof summary>): Publication {
  const doi = work["external-ids"]?.["external-id"].find(
    (id) => id["external-id-type"] === "doi" && DOI.test(id["external-id-value"]),
  )?.["external-id-value"];
  const journal = work["journal-title"]?.value;
  const year = work["publication-date"]?.year?.value;
  const url = doi ? `https://doi.org/${encodeURI(doi)}` : httpsUrl(work.url?.value);
  return {
    title: work.title.title.value,
    ...(journal ? { journal } : {}),
    ...(year ? { year } : {}),
    ...(doi ? { doi } : {}),
    ...(url ? { url } : {}),
  };
}

/**
 * Public works of an ORCID record, newest first and once per DOI. Nothing when the record cannot
 * be read or lists no work.
 */
export async function resolvePublications(
  orcid: string,
  request: typeof fetch = fetch,
): Promise<Publication[] | undefined> {
  const parsed = works.safeParse(
    await readJson(request, `https://pub.orcid.org/v3.0/${orcid}/works`, {
      Accept: "application/json",
    }),
  );
  if (!parsed.success) return undefined;
  const unique = new Map(
    parsed.data.group.map((group) => {
      const work = publicationOf(group["work-summary"][0]!);
      return [(work.doi ?? work.title).toLowerCase(), work];
    }),
  );
  const found = [...unique.values()].sort((a, b) => (b.year ?? "").localeCompare(a.year ?? ""));
  return found.length > 0 ? found : undefined;
}
