import type { Dictionary } from "../types/dictionary";
import type { CardLink } from "../types/card";
import type { Project, Skill } from "../types/content";

const npmPage = (name: string): CardLink => ({
  label: "npm",
  url: `https://www.npmjs.com/package/${name}`,
  icon: "npm",
});

/** Links of a project, in the order a card shows them. */
export function projectLinks(project: Project, text: Dictionary["projects"]): CardLink[] {
  return [
    ...(project.docs
      ? [{ label: text.documentation, url: project.docs, icon: "book" as const }]
      : []),
    ...(project.code ? [{ label: text.code, url: project.code, icon: "github" as const }] : []),
    ...(project.npm ? [npmPage(project.npm)] : []),
  ];
}

/** Links of a skill; its repository is included only while it is available. */
export function skillLinks(skill: Skill, text: Dictionary["projects"]): CardLink[] {
  return [
    ...(skill.get ? [{ label: text[skill.get.kind], url: skill.get.url, icon: "package" as const }] : []),
    ...(skill.docs ? [{ label: text.documentation, url: skill.docs, icon: "book" as const }] : []),
    ...(skill.code?.available
      ? [{ label: text.code, url: skill.code.url, icon: "github" as const }]
      : []),
    ...(skill.npm ? [npmPage(skill.npm)] : []),
  ];
}
