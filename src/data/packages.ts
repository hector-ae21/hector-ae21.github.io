import { dictionaries } from "../i18n";
import type { Locale } from "../types/content";
import type {
  DocLabel,
  DocLink,
  Package,
  PackageEntry,
  PackageGroupId,
  PackageId,
} from "../types/package";
import { projects } from "./projects";
import { locales, pages, routes } from "./routes";
import { SITE_URL } from "./site";
import { skills } from "./skills";

export const packageGroups: readonly PackageGroupId[] = ["governance", "events", "data", "skills"];

const PRO_VERSION = "2.2.1";

const npm = (name: string): string => `https://www.npmjs.com/package/${name}`;
const releases = (repo: string): string => `https://github.com/${repo}/releases`;

/** Pages of a documentation site hosted next to this one. */
const hosted =
  (site: string) =>
  (label: DocLabel, path: string): DocLink => {
    const latest = `${SITE_URL}/${site}/latest/`;
    return { label, url: { en: `${latest}${path}`, es: `${latest}es/${path}` } };
  };

/** Pages of a package in the Didactika documentation portal. */
const portal =
  (slug: string) =>
  (label: DocLabel, path: string): DocLink => {
    const address = (lang: Locale): string =>
      `https://docs.didactika.org/${lang}/packages/${slug}/${path}`;
    return { label, url: { en: address("en"), es: address("es") } };
  };

/** A file of a repository, the same in every language. */
const file = (label: DocLabel, repo: string, name: string): DocLink => {
  const url = `https://github.com/${repo}/blob/HEAD/${name}`;
  return { label, url: { en: url, es: url } };
};

const octoform = hosted("octoform-docs");
const kitsuform = hosted("kitsuform-docs");
const httpResponseClient = hosted("http-response-client-docs");
const rupFlow = hosted("ai_rup-flow-docs");
const sharedgraph = hosted("ai_sharedgraph-docs");
const core = portal("resilientmq-core");
const mongoose = portal("resilientmq-mongoose-connector");
const prisma = portal("resilientmq-prisma-connector");
const autoread = portal("prisma-autoread");
const entity = portal("prisma-entity");

const rupFlowAgensi = skills.find((skill) => skill.id === "rupFlow")!.get!.url;
const rupFlowProAgensi = skills.find((skill) => skill.id === "rupFlowPro")!.get!.url;

/** Every package and skill with a page of its own, grouped and in reading order. */
const entries: readonly PackageEntry[] = [
  {
    id: "octoform",
    slug: "octoform",
    group: "governance",
    source: { project: "octoform" },
    version: { npm: "@hector21/octoform" },
    license: "MIT",
    requires: ["Node.js >=22"],
    install: [{ via: "npm", commands: ["npm install --global @hector21/octoform"] }],
    listings: {
      npm: npm("@hector21/octoform"),
      githubReleases: releases("hector-ae21/octoform"),
    },
    docs: [
      octoform("getStarted", "getting-started/"),
      octoform("guides", "guides/"),
      octoform("reference", "reference/"),
      octoform("architecture", "architecture/"),
      octoform("changelog", "releases/changelog/"),
    ],
    related: ["octoformAction", "kitsuform"],
  },
  {
    id: "octoformAction",
    slug: "octoform-action",
    group: "governance",
    source: { project: "octoformAction" },
    version: { release: "hector-ae21/octoform-action" },
    license: "MIT",
    requires: ["Node.js 24 (action runtime)", "npm on the runner"],
    install: [{ via: "GitHub Actions", commands: ["uses: hector-ae21/octoform-action@v1"] }],
    listings: {
      githubReleases: releases("hector-ae21/octoform-action"),
      githubMarketplace: "https://github.com/marketplace/actions/octoform-policy-check",
    },
    docs: [
      file("readme", "hector-ae21/octoform-action", "README.md"),
      octoform("guides", "automation/octoform-action/"),
      file("changelog", "hector-ae21/octoform-action", "CHANGELOG.md"),
    ],
    related: ["octoform"],
  },
  {
    id: "kitsuform",
    slug: "kitsuform",
    group: "governance",
    source: { project: "kitsuform" },
    version: { npm: "@hector21/kitsuform" },
    license: "MIT",
    requires: ["Node.js >=24"],
    install: [{ via: "npm", commands: ["npm install --global @hector21/kitsuform"] }],
    listings: {
      npm: npm("@hector21/kitsuform"),
      githubReleases: releases("hector-ae21/kitsuform"),
    },
    docs: [
      kitsuform("getStarted", "getting-started/"),
      kitsuform("guides", "guides/"),
      kitsuform("reference", "reference/"),
      kitsuform("architecture", "architecture/"),
      file("changelog", "hector-ae21/kitsuform", "CHANGELOG.md"),
    ],
    related: ["octoform"],
  },
  {
    id: "resilientmqCore",
    slug: "resilientmq-core",
    group: "events",
    source: { project: "resilientmqCore" },
    version: { npm: "@resilientmq/core" },
    license: "MIT",
    requires: ["Node.js >=18"],
    install: [{ via: "npm", commands: ["npm install @resilientmq/core"] }],
    listings: {
      npm: npm("@resilientmq/core"),
      githubReleases: releases("resilientmq/core"),
    },
    docs: [
      core("getStarted", "getting-started/installation/"),
      core("firstUse", "getting-started/first-use/"),
      core("troubleshooting", "guides/troubleshooting/"),
      core("reference", "reference/consumer/"),
      core("architecture", "technical/"),
      file("changelog", "resilientmq/core", "CHANGELOG.md"),
    ],
    related: ["mongooseConnector", "prismaConnector"],
  },
  {
    id: "mongooseConnector",
    slug: "resilientmq-mongoose-connector",
    group: "events",
    source: { project: "mongooseConnector" },
    version: { npm: "@resilientmq/mongoose-connector" },
    license: "MIT",
    requires: ["Node.js >=20.19", "@resilientmq/core ^3.0.0", "mongoose >=8 <10"],
    install: [
      {
        via: "npm",
        commands: ["npm install @resilientmq/core@^3 mongoose @resilientmq/mongoose-connector@^3"],
      },
    ],
    listings: {
      npm: npm("@resilientmq/mongoose-connector"),
      githubReleases: releases("resilientmq/mongoose-connector"),
    },
    docs: [
      mongoose("getStarted", "getting-started/installation/"),
      mongoose("firstUse", "getting-started/first-use/"),
      mongoose("troubleshooting", "guides/troubleshooting/"),
      mongoose("reference", "reference/api/"),
      mongoose("architecture", "technical/"),
      file("changelog", "resilientmq/mongoose-connector", "CHANGELOG.md"),
    ],
    related: ["resilientmqCore", "prismaConnector"],
  },
  {
    id: "prismaConnector",
    slug: "resilientmq-prisma-connector",
    group: "events",
    source: { project: "prismaConnector" },
    version: { npm: "@resilientmq/prisma-connector" },
    license: "MIT",
    requires: [
      "Node.js >=20.19",
      "@resilientmq/core ^3.0.0",
      "@prisma/client >=6.19 <8 | @prisma/orm-postgres >=8 <9",
    ],
    install: [
      {
        via: "npm",
        commands: [
          "npm install @resilientmq/core @resilientmq/prisma-connector @prisma/client@7",
          "npm install -D prisma@7",
          "node node_modules/@resilientmq/prisma-connector/dist/cli.js init",
        ],
      },
    ],
    listings: {
      npm: npm("@resilientmq/prisma-connector"),
      githubReleases: releases("resilientmq/prisma-connector"),
    },
    docs: [
      prisma("getStarted", "getting-started/installation/"),
      prisma("firstUse", "getting-started/first-use/"),
      prisma("troubleshooting", "guides/troubleshooting/"),
      prisma("reference", "reference/api/"),
      prisma("architecture", "technical/"),
      file("changelog", "resilientmq/prisma-connector", "CHANGELOG.md"),
    ],
    related: ["resilientmqCore", "mongooseConnector"],
  },
  {
    id: "httpResponseClient",
    slug: "http-response-client",
    group: "data",
    source: { project: "httpResponseClient" },
    version: { npm: "http-response-client" },
    license: "MIT",
    requires: ["Node.js >=20"],
    install: [{ via: "npm", commands: ["npm install http-response-client"] }],
    listings: {
      npm: npm("http-response-client"),
      githubReleases: releases("hector-ae21/http-response-client"),
    },
    docs: [
      httpResponseClient("getStarted", "getting-started/"),
      httpResponseClient("guides", "guides/"),
      httpResponseClient("frameworks", "frameworks/"),
      httpResponseClient("reference", "reference/"),
      httpResponseClient("architecture", "architecture/"),
      file("changelog", "hector-ae21/http-response-client", "CHANGELOG.md"),
    ],
    related: ["prismaAutoread"],
  },
  {
    id: "prismaAutoread",
    slug: "prisma-autoread",
    group: "data",
    source: { project: "prismaAutoread" },
    version: { npm: "@didactika/prisma-autoread" },
    license: "MIT",
    requires: ["Node.js >=20", "@prisma/client >=5.0.0"],
    install: [
      {
        via: "npm",
        commands: [
          "npm install @didactika/prisma-autoread @prisma/client",
          "npm install express",
          "npx prisma generate",
        ],
      },
    ],
    listings: {
      npm: npm("@didactika/prisma-autoread"),
      githubReleases: releases("didactika/prisma-autoread"),
    },
    docs: [
      autoread("getStarted", "getting-started/installation/"),
      autoread("firstUse", "getting-started/first-use/"),
      autoread("troubleshooting", "guides/troubleshooting/"),
      autoread("reference", "reference/api/"),
      autoread("architecture", "technical/"),
      file("changelog", "didactika/prisma-autoread", "CHANGELOG.md"),
    ],
    related: ["prismaEntity", "httpResponseClient"],
  },
  {
    id: "prismaEntity",
    slug: "prisma-entity",
    group: "data",
    source: { project: "prismaEntity" },
    version: { npm: "@didactika/prisma-entity" },
    license: "MIT",
    requires: ["Node.js >=18.18", "@prisma/client >=6.0.0 <7.0.0"],
    install: [
      { via: "npm", commands: ["npm install @didactika/prisma-entity @prisma/client@6"] },
    ],
    listings: {
      npm: npm("@didactika/prisma-entity"),
      githubReleases: releases("didactika/prisma-entity"),
    },
    docs: [
      entity("getStarted", "getting-started/installation/"),
      entity("firstUse", "getting-started/first-use/"),
      entity("troubleshooting", "guides/troubleshooting/"),
      entity("reference", "reference/api/"),
      entity("architecture", "technical/"),
      file("changelog", "didactika/prisma-entity", "CHANGELOG.md"),
    ],
    related: ["prismaAutoread"],
  },
  {
    id: "rupFlow",
    slug: "rup-flow",
    group: "skills",
    source: { skill: "rupFlow" },
    version: { release: "hector-ae21/ai_rup-flow" },
    license: "MIT",
    requires: ["Node.js >=18"],
    install: [
      {
        via: "Claude Code",
        commands: [
          "/plugin marketplace add hector-ae21/ai_rup-flow",
          "/plugin install rup-flow@rup-flow",
        ],
      },
      { via: "Agent Skills", commands: ["npx skills add hector-ae21/ai_rup-flow"] },
    ],
    listings: {
      githubReleases: releases("hector-ae21/ai_rup-flow"),
      claudePlugin: "https://github.com/hector-ae21/ai_rup-flow",
      agensi: rupFlowAgensi,
    },
    docs: [
      rupFlow("getStarted", "getting-started/"),
      rupFlow("guides", "guides/"),
      rupFlow("reference", "reference/"),
      rupFlow("architecture", "architecture/"),
      rupFlow("changelog", "releases/changelog/"),
    ],
    related: ["rupFlowPro", "sharedgraph"],
  },
  {
    id: "rupFlowPro",
    slug: "rup-flow-pro",
    group: "skills",
    source: { skill: "rupFlowPro" },
    version: { fixed: PRO_VERSION },
    license: null,
    requires: ["Node.js >=18"],
    install: [
      {
        via: "Claude Code",
        commands: [`unzip rup-flow-pro-${PRO_VERSION}.zip -d ~/.claude/skills`],
        note: "agensi",
      },
      {
        via: "Codex, Gemini CLI",
        commands: [`unzip rup-flow-pro-${PRO_VERSION}.zip -d ~/.agents/skills`],
        note: "agensi",
      },
    ],
    listings: { agensi: rupFlowProAgensi },
    docs: [
      rupFlow("overview", "pro/"),
      rupFlow("getPro", "pro/get-pro/"),
      rupFlow("compare", "pro/compare/"),
      rupFlow("documentationSet", "pro/documentation-set/"),
      rupFlow("changelog", "pro/versions/"),
    ],
    related: ["rupFlow"],
  },
  {
    id: "sharedgraph",
    slug: "sharedgraph",
    group: "skills",
    source: { skill: "sharedgraph" },
    version: { npm: "sharedgraph" },
    license: "Apache-2.0",
    requires: ["Node.js >=24", "Git >=2.38"],
    install: [
      { via: "npm", commands: ["npm install --global sharedgraph", "sharedgraph setup"] },
      {
        via: "Claude Code",
        commands: ["/plugin install sharedgraph --marketplace hector-ae21/ai_sharedgraph"],
      },
    ],
    listings: {
      npm: npm("sharedgraph"),
      githubReleases: releases("hector-ae21/ai_sharedgraph"),
      claudePlugin: "https://github.com/hector-ae21/ai_sharedgraph",
    },
    docs: [
      sharedgraph("getStarted", "getting-started/installation/"),
      sharedgraph("firstUse", "getting-started/quick-start/"),
      sharedgraph("codingAgents", "guides/coding-agents/"),
      sharedgraph("reference", "reference/commands/"),
      sharedgraph("architecture", "architecture/"),
      sharedgraph("changelog", "project/changelog/"),
    ],
    related: ["rupFlow"],
  },
];

function describe(entry: PackageEntry): Package {
  const { source } = entry;
  if ("project" in source) {
    const { name, role, code } = projects.find((project) => project.id === source.project)!;
    return { ...entry, name, role, code };
  }
  const { name, code } = skills.find((skill) => skill.id === source.skill)!;
  return { ...entry, name, role: "author", code: code?.available ? code.url : undefined };
}

const published = ({ source }: PackageEntry): boolean =>
  !("skill" in source) || skills.find((skill) => skill.id === source.skill)!.published;

export const packages: readonly Package[] = entries.filter(published).map(describe);

export const findPackage = (id: PackageId): Package => packages.find((item) => item.id === id)!;

/** Address of the page of a package. */
export const packagePath = (id: PackageId, lang: Locale): string =>
  `${routes.packages[lang]}${findPackage(id).slug}/`;

export const packageAddress = (id: PackageId): Record<Locale, string> =>
  Object.fromEntries(locales.map((lang) => [lang, packagePath(id, lang)])) as Record<
    Locale,
    string
  >;

/** Path of the Open Graph image of the page of a package. */
export const packageOgImage = (id: PackageId, lang: Locale): string =>
  `/og-package-${findPackage(id).slug}-${lang}.png`;

/** The sentence that says what a package is for, the same one its project card shows. */
export function packageSentence(item: Package, lang: Locale): string {
  const { sentences, skills: skillSentences } = dictionaries[lang].projects;
  return "project" in item.source
    ? sentences[item.source.project]
    : skillSentences[item.source.skill];
}

/** Version of a package in this build. */
export function packageVersion(
  { version }: Package,
  versions: Readonly<Record<string, string>>,
  releases: Readonly<Record<string, string>>,
): string {
  if ("npm" in version) return versions[version.npm]!;
  if ("release" in version) return releases[version.release]!;
  return version.fixed;
}

/** Every page of the site in every language. */
export const addresses = (): Record<Locale, string>[] => [
  ...pages.map((page) => routes[page]),
  ...packages.map((item) => packageAddress(item.id)),
];
