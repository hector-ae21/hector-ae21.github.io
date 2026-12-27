import type { TerminalLine, TerminalTab } from "../types/terminal";

/** The changes as a listing shows them; `apply` marks the ones that are not normal and `plan` does not. */
function changes(marked: boolean): readonly TerminalLine[] {
  const mark: TerminalLine = marked ? [["warn", "[sensitive] "]] : [];
  return [
    ["  alpha"],
    [
      "    ",
      ...mark,
      ["key", "environments.production"],
      ": no required reviewers -> ",
      ["change", "reviewers: dana"],
    ],
    [
      "    ",
      ...mark,
      ["key", "environments.staging"],
      ": (unset) -> ",
      ["add", "no required reviewers"],
    ],
  ];
}

const done = (key: string): TerminalLine => ["  alpha  ", key, ": ", ["ok", "done"]];

/**
 * One run of Octoform: the `environments-and-files` scenario of its golden tests without its
 * `files` block, and what `plan` and `apply` print for that configuration.
 */
export const terminalTabs: readonly TerminalTab[] = [
  {
    id: "config",
    title: "octoform.yml",
    lines: [
      [["key", "version"], ": ", ["value", "1"]],
      [["key", "owners"], ":"],
      ["  ", ["key", "acme"], ":"],
      ["    ", ["key", "defaults"], ":"],
      ["      ", ["key", "environments"], ":"],
      ["        - { name: ", ["value", "production"], ", reviewers: [", ["value", "dana"], "] }"],
      ["        - { name: ", ["value", "staging"], " }"],
    ],
  },
  {
    id: "plan",
    title: "plan",
    lines: [
      [["prompt", "$ "], "octoform plan --config octoform.yml"],
      ["2 change(s) across 1 repositories:"],
      [],
      ...changes(false),
      [],
      [["comment", "Nothing was changed. This command only reports."]],
    ],
  },
  {
    id: "apply",
    title: "apply",
    lines: [
      [["prompt", "$ "], "octoform apply --config octoform.yml"],
      ["2 change(s) to apply:"],
      ["Risk: 0 normal, 2 sensitive, 0 destructive."],
      [],
      ...changes(true),
      [],
      ["Apply 2 change(s)? [y/N] ", ["value", "y"]],
      [],
      done("environments.production"),
      done("environments.staging"),
      [],
      [["ok", "All changes applied."]],
    ],
  },
];
