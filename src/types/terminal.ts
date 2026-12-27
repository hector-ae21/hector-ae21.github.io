/** Part of a line that is colored apart from the rest. */
export type Tone = "prompt" | "key" | "value" | "comment" | "add" | "change" | "ok" | "warn";

export type Segment = string | readonly [Tone, string];

export type TerminalLine = readonly Segment[];

export type TerminalTabId = "config" | "plan" | "apply";

export interface TerminalTab {
  id: TerminalTabId;
  title: string;
  lines: readonly TerminalLine[];
}
