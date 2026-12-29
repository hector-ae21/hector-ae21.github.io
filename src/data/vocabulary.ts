import type { Kind, Term, Topic } from "../types/catalogue";

/** What an item of the catalogue is, in the order filters list them. */
export const kinds: Record<Kind, Term> = {
  cli: {
    label: { en: "Command-line tool", es: "Herramienta de terminal" },
    path: { en: "cli", es: "herramienta-de-terminal" },
  },
  library: {
    label: { en: "Library", es: "Librería" },
    path: { en: "library", es: "libreria" },
  },
  action: {
    label: { en: "GitHub Action", es: "GitHub Action" },
    path: { en: "github-action", es: "github-action" },
  },
  skill: {
    label: { en: "Skill", es: "Skill" },
    path: { en: "skill", es: "skill" },
  },
  "moodle-plugin": {
    label: { en: "Moodle plugin", es: "Plugin de Moodle" },
    path: { en: "moodle-plugin", es: "plugin-de-moodle" },
  },
};

/** What an item is about, in the order filters and groups list them. */
export const topics: Record<Topic, Term> = {
  governance: {
    label: { en: "Governance", es: "Gobierno" },
    path: { en: "governance", es: "gobierno" },
  },
  events: {
    label: { en: "Messaging and events", es: "Mensajería y eventos" },
    path: { en: "events", es: "eventos" },
  },
  data: {
    label: { en: "Data and errors", es: "Datos y errores" },
    path: { en: "data", es: "datos" },
  },
  code: {
    label: { en: "Code and design", es: "Código y diseño" },
    path: { en: "code", es: "codigo" },
  },
  administration: {
    label: { en: "Site administration", es: "Administración del sitio" },
    path: { en: "administration", es: "administracion" },
  },
  assessment: {
    label: { en: "Assessment", es: "Evaluación" },
    path: { en: "assessment", es: "evaluacion" },
  },
  resources: {
    label: { en: "Learning resources", es: "Recursos de aprendizaje" },
    path: { en: "resources", es: "recursos" },
  },
};

export const kindIds = Object.keys(kinds) as Kind[];

export const topicIds = Object.keys(topics) as Topic[];
