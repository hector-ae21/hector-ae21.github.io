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
import type { DocLabel, PackageGroupId, PluginId } from "./package";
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
    groups: Record<PackageGroupId, string>;
    details: string;
    whereTitle: string;
    whereIntro: string;
    packageColumn: string;
    notPublished: string;
    on: string;
    facts: { version: string; license: string; role: string; requires: string };
    proprietary: string;
    install: string;
    agensiNote: string;
    documentation: string;
    docLabels: Record<DocLabel, string>;
    related: string;
    previous: string;
    next: string;
    pager: string;
    pageDescription: string;
    pluginsTitle: string;
    pluginsIntro: string;
    pluginColumn: string;
    docsColumn: string;
    releasesColumn: string;
    releases: string;
    pluginNames: Record<PluginId, string>;
    pluginSentences: Record<PluginId, string>;
    sitesTitle: string;
    sitesIntro: string;
    portalName: string;
    portalSentence: string;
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
    headline: string;
    text: string;
  };
  footer: {
    line: string;
    projects: string;
    documentation: string;
    elsewhere: string;
    source: string;
    support: string;
  };
  notFound: {
    title: string;
    text: string;
    home: string;
  };
}
