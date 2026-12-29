import { z } from "astro/zod";
import type { NpmPackage } from "../types/remote";
import { readJson } from "./request";
import { httpsUrl } from "./safe-url";

const REGISTRY = "https://registry.npmjs.org";
const PARALLEL = 8;

/**
 * Packages of the maintainer that are never listed: `@didactika/moodle-client` and
 * `moodle-web-service-client` are paused, so they are not offered to anybody.
 */
export const ignored: ReadonlySet<string> = new Set([
  "@didactika/moodle-client",
  "moodle-web-service-client",
]);

const NAME = /^(@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/;

const search = z.object({
  objects: z.array(z.object({ package: z.object({ name: z.string().regex(NAME) }) })).min(1),
});

const manifest = z.object({
  description: z.string().optional(),
  license: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  deprecated: z.union([z.string(), z.boolean()]).optional(),
  engines: z.object({ node: z.string().optional() }).optional(),
  peerDependencies: z.record(z.string(), z.string()).optional(),
  peerDependenciesMeta: z
    .record(z.string(), z.object({ optional: z.boolean().optional() }))
    .optional(),
  repository: z.union([z.string(), z.object({ url: z.string() })]).optional(),
});

const packument = z.object({
  "dist-tags": z.object({ latest: z.string() }),
  versions: z.record(z.string(), z.unknown()),
});

/** `git+https://host/owner/name.git` and its variants as a plain `https` address. */
function repositoryOf(repository: string | { url: string } | undefined): string | undefined {
  const url = typeof repository === "string" ? repository : repository?.url;
  return httpsUrl(
    url
      ?.replace(/^git\+/, "")
      .replace(/^(git|ssh):\/\/(git@)?/, "https://")
      .replace(/\.git$/, ""),
  );
}

async function metadata(name: string, request: typeof fetch): Promise<NpmPackage | undefined> {
  const body = packument.safeParse(
    await readJson(request, `${REGISTRY}/${name.replace("/", "%2f")}`),
  );
  if (!body.success) return undefined;
  const latest = manifest.safeParse(body.data.versions[body.data["dist-tags"].latest]);
  if (!latest.success) return undefined;
  const { description, license, keywords, deprecated, engines, repository } = latest.data;
  const peers = Object.entries(latest.data.peerDependencies ?? {})
    .filter(([peer]) => !latest.data.peerDependenciesMeta?.[peer]?.optional)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([peer, range]) => `${peer} ${range}`);
  const source = repositoryOf(repository);
  return {
    name,
    description: description ?? "",
    ...(license ? { license } : {}),
    requires: [...(engines?.node ? [`Node.js ${engines.node}`] : []), ...peers],
    keywords: keywords ?? [],
    ...(source ? { repository: source } : {}),
    ...(deprecated ? { deprecated: true } : {}),
  };
}

/**
 * Metadata of every package the maintainer publishes and of the `listed` ones, without the ignored
 * ones. A package that cannot be read keeps its `known` metadata. Nothing when the search fails.
 */
export async function resolvePackages(
  maintainer: string,
  listed: readonly string[],
  known: Readonly<Record<string, NpmPackage>>,
  request: typeof fetch = fetch,
): Promise<Record<string, NpmPackage> | undefined> {
  const found = search.safeParse(
    await readJson(request, `${REGISTRY}/-/v1/search?text=maintainer:${maintainer}&size=250`),
  );
  if (!found.success) return undefined;
  const names = [...new Set([...found.data.objects.map((o) => o.package.name), ...listed])].filter(
    (name) => !ignored.has(name),
  );
  const result: Record<string, NpmPackage> = {};
  for (let from = 0; from < names.length; from += PARALLEL) {
    await Promise.all(
      names.slice(from, from + PARALLEL).map(async (name) => {
        const read = (await metadata(name, request)) ?? known[name];
        if (read) result[name] = read;
      }),
    );
  }
  return result;
}
