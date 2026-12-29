import { resolvePublications } from "../build/publications";
import { remembered } from "../build/remembered";
import type { Publication } from "../types/remote";
import { contacts } from "./profile";
import snapshot from "./publications.json";

const orcid = /\d{4}-\d{4}-\d{4}-\d{3}[\dX]/.exec(
  contacts.find(({ id }) => id === "orcid")?.url ?? "",
)?.[0];

/** Works listed on ORCID, newest first. */
export const publications: readonly Publication[] = await remembered<Publication[]>(
  "publications",
  async () => (orcid ? resolvePublications(orcid) : undefined),
  snapshot,
);
