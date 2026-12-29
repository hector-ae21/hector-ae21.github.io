import type { platforms } from "../data/platforms";
import type { Locale, ProjectId, Role, SkillId } from "./content";

export type PackageId =
  | "octoform"
  | "octoformAction"
  | "kitsuform"
  | "resilientmqCore"
  | "mongooseConnector"
  | "prismaConnector"
  | "httpResponseClient"
  | "prismaAutoread"
  | "prismaEntity"
  | "rupFlow"
  | "rupFlowPro"
  | "sharedgraph";

export type PackageGroupId = "governance" | "events" | "data" | "skills";

export type PlatformId = keyof typeof platforms;

export type DocLabel =
  | "overview"
  | "getStarted"
  | "firstUse"
  | "guides"
  | "codingAgents"
  | "frameworks"
  | "troubleshooting"
  | "reference"
  | "architecture"
  | "changelog"
  | "readme"
  | "compare"
  | "documentationSet"
  | "getPro";

export interface DocLink {
  label: DocLabel;
  url: Record<Locale, string>;
}

/** One way of installing a package. */
export interface InstallBlock {
  /** Name of the tool or place the commands belong to. */
  via: string;
  commands: readonly string[];
  /** Sentence shown with the commands. */
  note?: "agensi";
}

/** Where the version shown comes from: the npm registry, a GitHub release or a fixed value. */
export type VersionSource = { npm: string } | { release: string } | { fixed: string };

export interface PackageEntry {
  id: PackageId;
  /** Last segment of the address of its page. */
  slug: string;
  group: PackageGroupId;
  /** Project or skill that already describes it. */
  source: { project: ProjectId } | { skill: SkillId };
  version: VersionSource;
  /** SPDX identifier, or `null` for a proprietary license. */
  license: string | null;
  /** Runtime and peer requirements, written as in `package.json`. */
  requires: readonly string[];
  install: readonly InstallBlock[];
  /** Address of the package on every platform where it is published. */
  listings: Partial<Record<PlatformId, string>>;
  docs: readonly DocLink[];
  related: readonly PackageId[];
}

/** A package with what its source says about it. */
export interface Package extends PackageEntry {
  name: string;
  role: Role;
  /** Public source repository, when there is one. */
  code: string | undefined;
}

export type PluginId =
  | "delegateAccount"
  | "serviceManager"
  | "autograder"
  | "autograderReport"
  | "extendedNav"
  | "modOverrides"
  | "multiDash"
  | "smartUrl"
  | "youtubePlayer"
  | "bunnyPlayer"
  | "courseUrls"
  | "identifiers";

export interface Plugin {
  id: PluginId;
  /** Moodle component name, as in its repository `didactika/moodle-<component>`. */
  component: string;
}
