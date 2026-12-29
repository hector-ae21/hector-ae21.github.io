import type { Contact, Locale } from "./content";

/** What the GitHub profile says about Hector. */
export interface Profile {
  contacts: readonly Contact[];
  /** Paragraphs of the about page, `null` while the profile does not carry both languages. */
  about: Record<Locale, readonly string[]> | null;
}

/** A work listed on ORCID. */
export interface Publication {
  title: string;
  journal?: string;
  year?: string;
  doi?: string;
  /** Public `https` address, the DOI one when there is a DOI. */
  url?: string;
}

/** What the npm registry says about the latest version of a package. */
export interface NpmPackage {
  name: string;
  description: string;
  license?: string;
  /** Node.js engine and required peer dependencies, such as `Node.js >=20`. */
  requires: readonly string[];
  keywords: readonly string[];
  /** `https` address of the source repository. */
  repository?: string;
  deprecated?: boolean;
}
