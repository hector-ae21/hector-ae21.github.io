import type { APIRoute } from "astro";
import { encodeEntry } from "../catalogue/entry";
import { entries } from "../data/catalogue";
import { locales } from "../data/routes";
import type { Locale } from "../types/content";

export const getStaticPaths = () => locales.map((lang) => ({ params: { lang } }));

/** Search index of one language, fetched by the catalogue page when it is first needed. */
export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(entries(params["lang"] as Locale).map(encodeEntry)), {
    headers: { "Content-Type": "application/json" },
  });
