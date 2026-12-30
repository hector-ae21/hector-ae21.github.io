import type {
  AreaId,
  BundleId,
  FilterId,
  NavId,
  OrganizationId,
  ProjectId,
  ProofId,
  Role,
  SkillId,
  SyllabusEntryId,
} from "./content";
import type { DocLabel, Facet, Sort } from "./catalogue";
import type { PageId } from "./routes";

/** Every visible string of one language. A missing key is a type error. */
export interface Dictionary {
  identity: {
    name: string;
    tagline: string;
  };
  meta: {
    pages: Record<PageId, { title: string; description: string }>;
    ogImageAlt: string;
  };
  header: {
    skipToContent: string;
    navigation: string;
    /** Name of this language, in this language. */
    languageName: string;
    /** Title of the language menu. */
    language: string;
    darkTheme: string;
    menu: string;
  };
  nav: Record<NavId, string>;
  hero: {
    kicker: string;
    /** The headline, one entry per line. */
    title: readonly string[];
    /** Part of the headline drawn in the accent color. */
    accent: string;
    lead: string;
    projects: string;
  };
  home: {
    selected: string;
    allProjects: string;
    securityLink: string;
  };
  terminal: {
    label: string;
    tabs: string;
    output: string;
    caption: string;
    captionLink: string;
  };
  areas: Record<AreaId, { title: string; text: string }>;
  projects: {
    title: string;
    intro: string;
    filter: string;
    all: string;
    filters: Record<FilterId, string>;
    sentences: Record<ProjectId, string>;
    skills: Record<SkillId, string>;
    bundles: Record<BundleId, string>;
    roles: Record<Role, string>;
    documentation: string;
    code: string;
    agensiFree: string;
    agensiPaid: string;
    pluginsName: string;
    copyInstallOf: string;
    copied: string;
    copyFailed: string;
  };
  packages: {
    title: string;
    intro: string;
    all: string;
    details: string;
    whereTitle: string;
    whereIntro: string;
    facts: { version: string; license: string; role: string; requires: string };
    proprietary: string;
    install: string;
    documentation: string;
    docLabels: Record<DocLabel, string>;
    related: string;
    previous: string;
    next: string;
    pager: string;
    pageDescription: string;
    pluginsTitle: string;
    pluginsIntro: string;
    releases: string;
    sitesTitle: string;
    sitesIntro: string;
    /** `{n}` is the number of sites. */
    allSites: string;
    portalName: string;
    portalSentence: string;
    search: string;
    searchPlaceholder: string;
    clearSearch: string;
    filters: string;
    filterNames: Record<Facet, string>;
    showAll: string;
    findValue: string;
    showResults: string;
    sort: string;
    sorts: Record<Sort, string>;
    view: string;
    views: { cards: string; list: string };
    /** `{n}` is the number of results. */
    results: string;
    /** `{from}`, `{to}` and `{total}` are positions in the results. */
    range: string;
    heading: string;
    none: string;
    noneHint: string;
    closest: string;
    clearAll: string;
    remove: string;
    /** `{n}` is the number of the page. */
    page: string;
    browseTopics: string;
    breadcrumb: string;
    /** `{topic}` is the name of the topic. */
    moreIn: string;
    /** `{n}` is the number of items. */
    seeAll: string;
  };
  visuals: {
    plan: {
      label: string;
      steps: readonly { name: string; detail: string }[];
      blocked: string;
    };
    retry: {
      label: string;
      queue: string;
      consumer: string;
      delivered: string;
      publish: { when: string; name: string; detail: string };
      paths: readonly { when: string; name: string; detail: string }[];
    };
    errors: {
      label: string;
      server: string;
      wire: string;
      client: string;
      typed: string;
    };
    model: {
      requirement: string;
      alt: string;
    };
  };
  security: {
    title: string;
    intro: string;
    credentials: string;
    practice: string;
    proofs: Record<ProofId, { title: string; text: string }>;
  };
  aboutIntro: string;
  background: {
    title: string;
    research: string;
    studies: string;
    organizations: string;
    /** Detail of a publication: `{journal}` and `{year}`. */
    publication: string;
    article: string;
    /** Details written by hand, by DOI, which win over the generated one. */
    publications: Readonly<Record<string, string>>;
  };
  entries: Record<SyllabusEntryId, { title: string; detail: string }>;
  organizations: Record<OrganizationId, string>;
  about: {
    title: string;
    portraitAlt: string;
    paragraphs: readonly string[];
  };
  contact: {
    title: string;
    email: string;
    headline: string;
    text: string;
  };
  footer: {
    line: string;
    documentation: string;
    source: string;
    support: string;
  };
  notFound: {
    title: string;
    text: string;
    home: string;
  };
}
