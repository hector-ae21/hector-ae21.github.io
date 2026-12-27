import type { FilterId, VisualId } from "./content";
import type { IconName } from "./icons";

export interface CardLink {
  label: string;
  url: string;
  icon: IconName;
}

/** What one project or skill shows. */
export interface Entry {
  id: string;
  name: string;
  /** Role and version. */
  meta: string;
  sentence: string;
  links: readonly CardLink[];
  command: string | undefined;
}

/** One card of the project grid. */
export interface Card extends Entry {
  group: FilterId;
  featured: boolean;
  visual: VisualId | undefined;
  /** Projects listed inside this card. */
  parts: readonly Entry[];
  /** Whether the card holds a bundle: its parts are equals and it says nothing on its own. */
  bundle: boolean;
}
