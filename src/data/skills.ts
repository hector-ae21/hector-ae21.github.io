import type { Skill } from "../types/content";
import { SITE_URL } from "./site";

export const skills: readonly Skill[] = [
  {
    id: "rupFlow",
    page: "rup-flow",
    name: "rup-flow",
    published: true,
    get: {
      kind: "agensiFree",
      url: "https://www.agensi.io/skills/rup-flow-rup-documentation-from-requirements",
    },
    docs: `${SITE_URL}/ai_rup-flow-docs/`,
    code: { url: "https://github.com/hector-ae21/ai_rup-flow", available: true },
    command: "npx skills add hector-ae21/ai_rup-flow",
    visual: "model",
  },
  {
    id: "rupFlowPro",
    page: "rup-flow-pro",
    name: "rup-flow Pro",
    published: true,
    get: {
      kind: "agensiPaid",
      url: "https://www.agensi.io/skills/rup-flow-pro-complete-rup-workflow-both-ways",
    },
    docs: `${SITE_URL}/ai_rup-flow-docs/`,
  },
  {
    id: "sharedgraph",
    page: "sharedgraph",
    name: "sharedgraph",
    published: true,
    npm: "sharedgraph",
    docs: `${SITE_URL}/ai_sharedgraph-docs/`,
    code: { url: "https://github.com/hector-ae21/ai_sharedgraph", available: true },
    command: "npm install --global sharedgraph",
  },
];
