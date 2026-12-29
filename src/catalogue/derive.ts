import type { CatalogueItem, Topic } from "../types/catalogue";
import type { NpmPackage } from "../types/remote";

const NPM_PAGE = "https://www.npmjs.com/package/";

/** Keywords that place a package in a topic; the first topic with one of them wins. */
const topicKeywords: readonly [Topic, readonly string[]][] = [
  ["governance", ["governance", "compliance", "infrastructure-as-code", "rulesets"]],
  ["events", ["rabbitmq", "amqp", "messaging", "event", "events", "queue"]],
  ["assessment", ["grading", "assessment"]],
  ["administration", ["moodle", "administration"]],
  ["data", ["prisma", "database", "orm", "http", "api", "rest", "errors", "validation"]],
];

/** `owner/repository` of a GitHub address. */
export const githubRepository = (url: string | undefined): string | undefined =>
  /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)\/?$/.exec(url ?? "")?.[1];

/**
 * Fills what an item leaves out from what is published: license and requirements from npm, the npm
 * listing from the package it takes its version from, and the releases listing from its repository
 * when it has a release. A value written in the file wins.
 */
export function withPublished(
  item: CatalogueItem,
  published: NpmPackage | undefined,
  hasRelease: boolean,
): CatalogueItem {
  const npm = item.version && "npm" in item.version ? item.version.npm : undefined;
  const license = item.license === undefined ? published?.license : item.license;
  const requires = item.requires ?? (published?.requires.length ? [...published.requires] : undefined);
  return {
    ...item,
    ...(license === undefined ? {} : { license }),
    ...(requires ? { requires } : {}),
    listings: {
      ...(npm ? { npm: `${NPM_PAGE}${npm}` } : {}),
      ...(hasRelease && item.code ? { githubReleases: `${item.code}/releases` } : {}),
      ...item.listings,
    },
  };
}

const slugOf = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Items for the published packages that no file describes. Deprecated packages are left out, and
 * the repository is linked only when it is one of the `public` ones.
 */
export function discovered(
  packages: Readonly<Record<string, NpmPackage>>,
  files: readonly CatalogueItem[],
  publicRepositories: ReadonlySet<string>,
): CatalogueItem[] {
  const described = new Set(
    files.flatMap(({ version }) => (version && "npm" in version ? [version.npm] : [])),
  );
  const slugs = new Set(files.map(({ slug }) => slug));
  return Object.values(packages)
    .filter((found) => !found.deprecated && !described.has(found.name))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((found) => {
      const { name } = found;
      const short = slugOf(name.split("/").at(-1)!);
      const slug = slugs.has(short) ? `npm-${slugOf(name)}` : short;
      slugs.add(slug);
      const keywords = new Set(found.keywords.map((word) => word.toLowerCase()));
      const topic = topicKeywords.find(([, words]) => words.some((word) => keywords.has(word)));
      const repository = githubRepository(found.repository);
      const text = found.description || name;
      return {
        slug,
        name,
        kind: "library",
        topics: [topic?.[0] ?? "code"],
        sentence: { en: text, es: text },
        version: { npm: name },
        install: [{ via: "npm", commands: [`npm install ${name}`] }],
        listings: { npm: `${NPM_PAGE}${name}` },
        ...(repository && publicRepositories.has(repository) ? { code: found.repository! } : {}),
        ...(found.license ? { license: found.license } : {}),
        ...(found.requires.length ? { requires: [...found.requires] } : {}),
        docs: [],
        related: [],
      };
    });
}
