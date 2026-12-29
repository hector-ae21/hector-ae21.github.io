import { z } from "astro/zod";
import { platforms } from "../data/platforms";
import { kindIds, topicIds } from "../data/vocabulary";
import type { CatalogueFile, DocLabel, PlatformId } from "../types/catalogue";

const platformIds = Object.keys(platforms) as [PlatformId, ...PlatformId[]];

const docLabels: [DocLabel, ...DocLabel[]] = [
  "overview",
  "getStarted",
  "firstUse",
  "guides",
  "codingAgents",
  "frameworks",
  "troubleshooting",
  "reference",
  "architecture",
  "changelog",
  "readme",
  "compare",
  "documentationSet",
  "getPro",
];

/** Slugs that would take the address of a listing page. */
const RESERVED = new Set(["kind", "tipo", "topic", "tema", "page", "pagina"]);

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const oneOf = <Value extends string>(what: string, values: readonly Value[]) =>
  z.enum(values as [Value, ...Value[]], {
    error: (issue) => `unknown ${what} "${String(issue.input)}"; use one of ${values.join(", ")}`,
  });

const text = z.string({ error: "missing text" }).min(1, "empty text");

const localized = z.strictObject(
  {
    en: z.string({ error: "missing the English text" }).min(1, "empty English text"),
    es: z.string({ error: "missing the Spanish text" }).min(1, "empty Spanish text"),
  },
  { error: (issue) => (issue.code === "invalid_type" ? "needs `en` and `es`" : undefined) },
);

const address = z.url({ protocol: /^https$/, error: "needs an https address" });

const perLanguage = z.union([address, z.strictObject({ en: address, es: address })], {
  error: "needs one https address, or one for `en` and one for `es`",
});

const version = z.union(
  [
    z.strictObject({ npm: text }),
    z.strictObject({ release: z.string().regex(/^[\w.-]+\/[\w.-]+$/) }),
    z.strictObject({ fixed: text, date: z.iso.date().optional() }),
  ],
  { error: "needs `npm: package`, `release: owner/repository` or `fixed: version`" },
);

/** One file of `src/content/catalogue`. */
export const catalogueSchema = z
  .strictObject({
    name: z.union([text, localized], { error: "needs a name, or one for `en` and one for `es`" }),
    kind: oneOf("kind", kindIds),
    topics: z.array(oneOf("topic", topicIds)).min(1, "needs at least one topic"),
    sentence: localized,
    description: localized.optional(),
    /** Position among what the home page shows. */
    featured: z.number().int().positive().optional(),
    visual: z.enum(["plan", "retry", "error", "model"]).optional(),
    component: z.string().regex(/^[a-z]+_[a-z0-9_]+$/).optional(),
    role: z.enum(["author", "leadContributor", "contributor", "cofounder"]).optional(),
    version: version.optional(),
    /** SPDX identifier, or `null` for a proprietary license. */
    license: text.nullable().optional(),
    requires: z.array(text).optional(),
    install: z
      .array(
        z.strictObject({
          via: text,
          commands: z.array(text).min(1),
          note: z
            .strictObject({ text: localized, listing: oneOf("platform", platformIds).optional() })
            .optional(),
        }),
      )
      .min(1)
      .optional(),
    /** Command of the home page card, when the first install command is not the one. */
    command: text.optional(),
    listings: z.partialRecord(oneOf("platform", platformIds), address).default({}),
    code: address.optional(),
    /** Root of the documentation site, one per language. */
    site: z.strictObject({ en: address, es: address }).optional(),
    docs: z.array(z.strictObject({ label: z.enum(docLabels), url: perLanguage })).default([]),
    related: z.array(text).default([]),
  })
  .superRefine((data, context) => {
    const missing = (field: string, why: string): void =>
      context.addIssue({ code: "custom", path: [field], message: why });
    /** A package on npm has its listing, license and requirements there. */
    const published = data.version !== undefined && "npm" in data.version;
    if (!published && Object.keys(data.listings).length === 0) {
      missing("listings", "needs at least one platform");
    }
    if (data.kind === "moodle-plugin") {
      if (!data.component) missing("component", "a Moodle plugin needs its component name");
    } else {
      const derived = published ? [] : (["requires"] as const);
      for (const field of ["version", "role", ...derived, "install"] as const) {
        if (data[field] === undefined) missing(field, `a ${data.kind} needs ${field}`);
      }
      if (!published && data.license === undefined) {
        missing("license", `a ${data.kind} needs a license, or null if it is proprietary`);
      }
    }
    if (!data.install && data.docs.length === 0) {
      missing("docs", "an item without a page needs a documentation address");
    }
  });

/**
 * Checks what no single file can know: that names of files are usable and unique as addresses
 * and that every related item exists. Throws one error that lists every problem.
 */
export function assertCatalogue(files: readonly CatalogueFile[]): void {
  const slugOf = (file: string): string => file.replace(/\.(yaml|json)$/, "");
  const found = new Map<string, string>();
  const problems: string[] = [];
  for (const { file } of files) {
    const slug = slugOf(file);
    const other = found.get(slug);
    if (other) problems.push(`${file}: repeated slug "${slug}", already used by ${other}`);
    else found.set(slug, file);
    if (!SLUG.test(slug)) {
      problems.push(`${file}: the file name must be lowercase words joined by hyphens`);
    }
    if (RESERVED.has(slug)) problems.push(`${file}: "${slug}" is reserved for listing pages`);
  }
  for (const { file, data } of files) {
    for (const related of data.related ?? []) {
      if (!found.has(related)) problems.push(`${file}: related "${related}" does not exist`);
    }
  }
  if (problems.length > 0) throw new Error(`Catalogue errors:\n${problems.join("\n")}`);
}
