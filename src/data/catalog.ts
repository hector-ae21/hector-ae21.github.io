import { dictionaries } from "../i18n";
import type { Card, CardLink, Entry } from "../types/card";
import type { BundleId, Locale, Project, ProjectId, Skill, SkillId } from "../types/content";
import { projectLinks, skillLinks } from "./links";
import { packagePath, packages } from "./packages";
import { projects } from "./projects";
import { routes } from "./routes";
import { skills } from "./skills";

/** The cards of the project grid, those with a drawing first. */
export function catalog(lang: Locale, versions: Readonly<Record<string, string>>): Card[] {
  const text = dictionaries[lang].projects;
  const details = (id: ProjectId | SkillId): CardLink[] => {
    const label = dictionaries[lang].packages.details;
    if (id === "moodlePlugins") {
      return [{ label, url: `${routes.packages[lang]}#moodle-plugins`, icon: "arrowRight" }];
    }
    const item = packages.find(({ source }) => Object.values(source)[0] === id);
    return item ? [{ label, url: packagePath(item.id, lang), icon: "arrowRight" }] : [];
  };
  const meta = (role: string, pkg: string | undefined): string =>
    [role, pkg && `v${versions[pkg]}`].filter(Boolean).join(" · ");
  const name = (project: Project): string =>
    project.id === "moodlePlugins" ? text.pluginsName : project.name;

  const projectEntry = (project: Project): Entry => ({
    id: project.id,
    name: name(project),
    meta: meta(text.roles[project.role], project.npm),
    sentence: text.sentences[project.id],
    links: [...details(project.id), ...projectLinks(project, text)],
    command: project.install,
  });
  const skillEntry = (skill: Skill): Entry => ({
    id: skill.id,
    name: skill.name,
    meta: meta(text.roles.author, skill.npm),
    sentence: text.skills[skill.id],
    links: [...details(skill.id), ...skillLinks(skill, text)],
    command: skill.command,
  });

  const cards: Card[] = [];
  const bundles = new Map<BundleId, Entry[]>();
  for (const project of projects) {
    if (project.partOf) continue;
    const shared = { group: project.group, featured: project.featured ?? false };
    if (project.bundle) {
      const short = { ...projectEntry(project), name: project.name.split("/").at(-1)! };
      const parts = bundles.get(project.bundle);
      if (parts) {
        parts.push(short);
        continue;
      }
      const first = [short];
      bundles.set(project.bundle, first);
      cards.push({
        ...shared,
        id: project.bundle,
        name: text.bundles[project.bundle],
        meta: text.roles[project.role],
        sentence: "",
        links: [],
        command: undefined,
        visual: undefined,
        parts: first,
        bundle: true,
      });
      continue;
    }
    cards.push({
      ...projectEntry(project),
      ...shared,
      visual: project.visual,
      parts: projects.filter((part) => part.partOf === project.id).map(projectEntry),
      bundle: false,
    });
  }
  for (const skill of skills) {
    if (!skill.published) continue;
    cards.push({
      ...skillEntry(skill),
      group: "skills",
      featured: skill.featured ?? false,
      visual: skill.visual,
      parts: [],
      bundle: false,
    });
  }
  return [...cards.filter((card) => card.visual), ...cards.filter((card) => !card.visual)];
}
