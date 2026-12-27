import type { Proof } from "../types/content";

const workflow = (repository: string, branch: string, file: string): string =>
  `https://github.com/hector-ae21/${repository}/blob/${branch}/.github/workflows/${file}`;

export const proofs: readonly Proof[] = [
  {
    id: "plan",
    links: [{ label: "octoform / README", url: "https://github.com/hector-ae21/octoform#why-octoform" }],
  },
  {
    id: "provenance",
    links: [
      { label: "octoform", url: workflow("octoform", "v1.x", "release.yml") },
      { label: "kitsuform", url: workflow("kitsuform", "v1.x", "release.yml") },
      { label: "http-response-client", url: workflow("http-response-client", "main", "ci-cd.yml") },
    ],
  },
  {
    id: "deadLetter",
    links: [{ label: "resilientmq / core", url: "https://github.com/resilientmq/core#readme" }],
  },
  {
    id: "reporting",
    links: [
      { label: "SECURITY.md", url: "https://github.com/hector-ae21/octoform/security/policy" },
    ],
  },
];
