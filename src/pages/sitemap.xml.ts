import type { APIRoute } from "astro";
import { locales, pages, routes } from "../data/routes";

export const GET: APIRoute = ({ site }) => {
  const absolute = (path: string): string => new URL(path, site).href;
  const urls = pages
    .flatMap((page) =>
      locales.map((lang) => {
        const alternates = locales
          .map(
            (locale) =>
              `<xhtml:link rel="alternate" hreflang="${locale}" href="${absolute(routes[page][locale])}"/>`,
          )
          .join("");
        return `  <url><loc>${absolute(routes[page][lang])}</loc>${alternates}</url>`;
      }),
    )
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
