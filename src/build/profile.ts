import { z } from "astro/zod";
import type { Contact } from "../types/content";
import type { Profile } from "../types/remote";
import { readJson } from "./request";
import { httpsUrl } from "./safe-url";

const content = z.object({
  user: z.object({
    login: z.string().regex(/^[\w-]+$/),
    linkedin: z.unknown(),
    npm: z.unknown(),
    kofi: z.unknown(),
    orcid: z.unknown(),
  }),
  about: z.object({ points: z.unknown(), pointsEs: z.unknown() }).partial().optional(),
});

const accounts = z.array(z.object({ provider: z.string(), url: z.string() }));

const paragraphs = z.array(z.string().min(1)).min(1);

/** Addresses that differ only in `www.`, case or a trailing slash are the same one. */
const identity = (url: string): string => {
  const { hostname, pathname } = new URL(url);
  return `${hostname.replace(/^www\./, "")}${pathname.replace(/\/+$/, "")}`.toLowerCase();
};

function aboutOf(found: z.output<typeof content>["about"]): Profile["about"] {
  const en = paragraphs.safeParse(found?.points);
  const es = paragraphs.safeParse(found?.pointsEs);
  return en.success && es.success && en.data.length === es.data.length
    ? { en: en.data, es: es.data }
    : null;
}

/**
 * Contacts of the profile repository merged with the social accounts of the GitHub user. An
 * address that is missing or not `https` keeps the one of `fallback`. Nothing when the profile
 * content cannot be read.
 */
export async function resolveProfile(
  fallback: Profile,
  request: typeof fetch = fetch,
  token: string | undefined = undefined,
): Promise<Profile | undefined> {
  const parsed = content.safeParse(
    await readJson(
      request,
      "https://raw.githubusercontent.com/hector-ae21/hector-ae21/main/profile/data/content.json",
    ),
  );
  if (!parsed.success) return undefined;
  const { user } = parsed.data;

  const remote: Record<string, unknown> = {
    github: `https://github.com/${user.login}`,
    linkedin: user.linkedin,
    orcid: user.orcid,
    npm: user.npm,
    kofi: user.kofi,
  };
  const contacts: Contact[] = fallback.contacts
    .filter(({ id }) => id in remote)
    .map((contact) => ({ ...contact, url: httpsUrl(remote[contact.id]) ?? contact.url }));

  const listed = accounts.safeParse(
    await readJson(
      request,
      `https://api.github.com/users/${user.login}/social_accounts`,
      token ? { Authorization: `Bearer ${token}` } : {},
    ),
  );
  const extras: readonly Contact[] = listed.success
    ? listed.data.flatMap(({ provider, url }) => {
        if (!httpsUrl(url)) return [];
        const host = new URL(url).hostname.replace(/^www\./, "");
        const known = fallback.contacts.find((contact) => contact.id === provider);
        return [known ? { ...known, url } : { id: host, name: host, url, icon: "link" as const }];
      })
    : fallback.contacts.filter(({ id }) => !(id in remote));

  for (const extra of extras) {
    const repeated = contacts.some(
      (contact) => contact.id === extra.id || identity(contact.url) === identity(extra.url),
    );
    if (!repeated) contacts.push(extra);
  }
  return { contacts, about: aboutOf(parsed.data.about) };
}
