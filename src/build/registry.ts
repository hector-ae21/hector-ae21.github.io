import releaseFallback from "../data/releases.json";
import fallback from "../data/versions.json";
import { resolveReleases, resolveVersions } from "./versions";

/** Versions shown by this build, requested once and shared by every page. */
export const versions = await resolveVersions(fallback);

/** Latest GitHub release of what is not published to npm, by repository. */
export const releases = await resolveReleases(releaseFallback);
