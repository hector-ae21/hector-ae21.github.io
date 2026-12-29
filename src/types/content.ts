import type { IconName } from "./icons";

/** Languages the site is published in. */
export type Locale = "en" | "es";

/** Problem a group of projects solves. */
export type ProjectGroupId = "governance" | "events" | "data" | "moodle";

export type ProjectId =
  | "octoform"
  | "kitsuform"
  | "octoformAction"
  | "resilientmqCore"
  | "mongooseConnector"
  | "prismaConnector"
  | "httpResponseClient"
  | "prismaAutoread"
  | "prismaEntity"
  | "moodleClient"
  | "moodlePlugins";

export type VisualId = "plan" | "retry" | "error" | "model";

export type BundleId = "resilientmqConnectors";

export type Role = "author" | "leadContributor" | "contributor" | "cofounder";

export interface Project {
  id: ProjectId;
  group: ProjectGroupId;
  name: string;
  role: Role;
  docs?: string;
  code?: string;
  /** npm package name; drives the npm link and the version shown. */
  npm?: string;
  install?: string;
  /** Slug of its item in the catalogue. */
  page?: string;
  /** Drawing that tells what it does; a project with one gets a large card. */
  visual?: VisualId;
  /** Project inside whose card this one is listed. */
  partOf?: ProjectId;
  /** Projects of the same bundle share one card. */
  bundle?: BundleId;
}

export type SkillId = "rupFlow" | "rupFlowPro" | "sharedgraph";

export interface Skill {
  id: SkillId;
  name: string;
  published: boolean;
  /** npm package name; drives the npm link and the version shown. */
  npm?: string;
  get?: { kind: "agensiFree" | "agensiPaid"; url: string };
  docs?: string;
  /** Command that installs the skill. */
  command?: string;
  /** Slug of its item in the catalogue. */
  page?: string;
  visual?: VisualId;
  /** Source repository, linked only while it is `available`. */
  code?: { url: string; available: boolean };
}

export type OrganizationId = "didactika" | "resilientmq";

export interface Organization {
  id: OrganizationId;
  name: string;
  url: string;
}

/** A fact about Hector that may only be published once he has confirmed it. */
export interface Confirmable {
  confirmed: boolean;
}

export type SyllabusUnitId = "studied" | "researched" | "taught";

export type SyllabusEntryId =
  | "degree"
  | "masters"
  | "iso27001"
  | "ismsForum"
  | "phd"
  | "citican"
  | "cyberintelligence";

export interface SyllabusEntry extends Confirmable {
  id: SyllabusEntryId;
  unit: SyllabusUnitId;
  links?: readonly { label: string; url: string }[];
}

export type ContactId = "github" | "linkedin" | "orcid" | "npm" | "kofi";

export interface Contact {
  /** A `ContactId`, or the host of a profile the site has no name for. */
  id: string;
  name: string;
  url: string;
  icon: IconName;
}

export type NavId = "projects" | "packages" | "security" | "about" | "contact";

/** What the project list can be narrowed to. */
export type FilterId = ProjectGroupId | "skills";

export type AreaId = "development" | "security" | "research";

export type ProofId = "plan" | "provenance" | "deadLetter" | "reporting";

export interface Proof {
  id: ProofId;
  /** Public pages that show the behavior described. */
  links: readonly { label: string; url: string }[];
}
