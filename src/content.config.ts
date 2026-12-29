import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { catalogueSchema } from "./catalogue/schema";
import { CATALOGUE_DIR } from "./catalogue/source";

const catalogue = defineCollection({
  loader: glob({
    base: CATALOGUE_DIR,
    pattern: "*.{yaml,json}",
    generateId: ({ entry }) => entry.replace(/\.(yaml|json)$/, ""),
  }),
  schema: catalogueSchema,
});

export const collections = { catalogue };
