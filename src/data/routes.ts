import type { Locale } from "../types/content";
import type { PageId } from "../types/routes";

/** Address of every page in every language. */
export const routes: Record<PageId, Record<Locale, string>> = {
  home: { en: "/", es: "/es/" },
  projects: { en: "/projects/", es: "/es/proyectos/" },
  packages: { en: "/packages/", es: "/es/paquetes/" },
  security: { en: "/security/", es: "/es/seguridad/" },
  about: { en: "/about/", es: "/es/sobre-mi/" },
};

export const pages = Object.keys(routes) as PageId[];

export const locales = Object.keys(routes.home) as Locale[];

/** Path of the Open Graph image of a page. */
export const ogImage = (page: PageId, lang: Locale): string => `/og-${page}-${lang}.png`;

/** Address of the page of an item of the catalogue. */
export const packagePath = (slug: string, lang: Locale): string =>
  `${routes.packages[lang]}${slug}/`;
