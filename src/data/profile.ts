import { resolveProfile } from "../build/profile";
import { remembered } from "../build/remembered";
import type { Profile } from "../types/remote";
import { fallbackContacts } from "./contacts";

const fallback: Profile = { contacts: fallbackContacts, about: null };

/** Contacts and about paragraphs of the GitHub profile, read once per build. */
export const { contacts, about: aboutPoints } = await remembered(
  "profile",
  () => resolveProfile(fallback, fetch, process.env["GITHUB_TOKEN"]),
  fallback,
);
