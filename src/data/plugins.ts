import type { Locale } from "../types/content";
import type { Plugin } from "../types/package";

/** Didactika plugins with both a release and a documentation section. */
export const plugins: readonly Plugin[] = [
  { id: "delegateAccount", component: "local_delegateaccount" },
  { id: "serviceManager", component: "local_servicemanager" },
  { id: "autograder", component: "local_autograder" },
  { id: "autograderReport", component: "report_autograder" },
  { id: "extendedNav", component: "local_extendednav" },
  { id: "modOverrides", component: "local_modoverrides" },
  { id: "multiDash", component: "local_multidash" },
  { id: "smartUrl", component: "mod_smarturl" },
  { id: "youtubePlayer", component: "smarturlplayer_youtube" },
  { id: "bunnyPlayer", component: "smarturlplayer_bunny" },
  { id: "courseUrls", component: "smarturlsource_courseurls" },
  { id: "identifiers", component: "smarturlmeta_identifier" },
];

export const pluginDocs = (plugin: Plugin, lang: Locale): string =>
  `https://docs.didactika.org/${lang}/plugins/${plugin.component.replaceAll("_", "-")}/`;

export const pluginReleases = (plugin: Plugin): string =>
  `https://github.com/didactika/moodle-${plugin.component}/releases`;
