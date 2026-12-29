import type { APIRoute } from "astro";
import { addresses } from "../data/packages";
import { locales } from "../data/routes";

export const GET: APIRoute = ({ site }) => {
  const absolute = (path: string): string => new URL(path, site).href;
  const urls = addresses()
    .flatMap((address) =>
      locales.map((lang) => {
        const alternates = locales
          .map(
            (locale) =>
              `<xhtml:link rel="alternate" hreflang="${locale}" href="${absolute(address[locale])}"/>`,
          )
          .join("");
        return `  <url><loc>${absolute(address[lang])}</loc>${alternates}</url>`;
      }),
    )
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
