import { describe, expect, it } from "vitest";
import { resolveProfile } from "../src/build/profile";
import { remembered } from "../src/build/remembered";
import { fallbackContacts } from "../src/data/contacts";

const fallback = { contacts: fallbackContacts, about: null };

const user = {
  login: "hector-ae21",
  linkedin: "https://www.linkedin.com/in/new/",
  npm: "https://www.npmjs.com/~hector21",
  kofi: "https://ko-fi.com/hectorae21",
  orcid: "https://orcid.org/0009-0008-0090-3927",
};

const server =
  (content: unknown, accounts: unknown = []): typeof fetch =>
  async (input) =>
    Response.json(String(input).includes("social_accounts") ? accounts : content);

const addresses = async (request: typeof fetch) =>
  (await resolveProfile(fallback, request))!.contacts.map(({ id, url }) => [id, url]);

describe("resolveProfile", () => {
  it("merges the profile with the social accounts, each address once", async () => {
    const found = await resolveProfile(
      fallback,
      server({ user }, [
        { provider: "linkedin", url: "https://linkedin.com/in/new" },
        { provider: "npm", url: "https://www.npmjs.com/~hector21" },
        { provider: "generic", url: "https://www.example.com/hector" },
      ]),
    );

    expect(found!.contacts.map(({ id }) => id)).toEqual([
      "github",
      "linkedin",
      "orcid",
      "npm",
      "kofi",
      "example.com",
    ]);
    expect(found!.contacts.at(-1)).toMatchObject({ name: "example.com", icon: "link" });
    expect(found!.contacts[1]!.url).toBe(user.linkedin);
    expect(found!.about).toBeNull();
  });

  it("rejects addresses that are not https", async () => {
    const found = await addresses(
      server({ user: { ...user, linkedin: "javascript:alert(1)" } }, [
        { provider: "generic", url: "http://example.com" },
      ]),
    );

    expect(found).toEqual(fallbackContacts.map(({ id, url }) => [id, url]));
  });

  it("takes the about paragraphs only when both languages have the same number", async () => {
    const about = async (points: unknown, pointsEs: unknown) =>
      (await resolveProfile(fallback, server({ user, about: { points, pointsEs } })))!.about;

    expect(await about(["One."], ["Uno."])).toEqual({ en: ["One."], es: ["Uno."] });
    expect(await about(["One.", "Two."], ["Uno."])).toBeNull();
    expect(await about(["One."], undefined)).toBeNull();
  });

  it.each([
    ["the network fails", () => Promise.reject(new TypeError("offline"))],
    ["the answer is an error", async () => new Response("", { status: 503 })],
    ["the answer is malformed", async () => Response.json({ user: { login: 1 } })],
  ])("finds nothing when %s", async (_, request) => {
    await expect(resolveProfile(fallback, request)).resolves.toBeUndefined();
  });
});

describe("remembered", () => {
  it("publishes the committed value when the source cannot be read", async () => {
    const key = `test-${process.pid}-${Date.now()}`;

    await expect(remembered(key, async () => undefined, ["snapshot"])).resolves.toEqual([
      "snapshot",
    ]);
  });
});
