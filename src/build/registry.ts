import fallback from "../data/versions.json";
import { resolveVersions } from "./versions";

/** Versions shown by this build, requested once and shared by every page. */
export const versions = await resolveVersions(fallback);
