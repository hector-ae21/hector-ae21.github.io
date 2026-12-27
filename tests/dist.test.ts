import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import allowlist from "./public-repositories.json";

const dist = fileURLToPath(new URL("../dist", import.meta.url));

/** Text of every built file that can carry a link. */
function built(): string[] {
  return readdirSync(dist, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(html|js|xml|txt|css)$/.test(file))
    .map((file) => readFileSync(join(dist, file), "utf8"));
}

/** `owner` or `owner/repository` of every GitHub link in `text`. */
function githubTargets(text: string): string[] {
  const links = text.matchAll(/github\.com\/([\w.-]+)(?:\/([\w.-]+))?/g);
  return [...links].map(([, owner, repository]) =>
    repository ? `${owner}/${repository.replace(/\.git$/, "")}` : owner!,
  );
}

function notAllowed(targets: string[]): string[] {
  const allowed = new Set([...allowlist.accounts, ...allowlist.repositories]);
  return targets.filter((target) => !allowed.has(target));
}

describe("built site", () => {
  it("links only to public GitHub repositories", () => {
    const targets = built().flatMap(githubTargets);

    expect(targets.length).toBeGreaterThan(0);
    expect(notAllowed(targets)).toEqual([]);
  });

  it("would reject a link to a repository outside the allowlist", () => {
    const targets = githubTargets('<a href="https://github.com/hector-ae21/ai_rup-flow-pro">x</a>');

    expect(notAllowed(targets)).toEqual(["hector-ae21/ai_rup-flow-pro"]);
  });

  it("does not render email addresses or redirects", () => {
    const text = built().join("\n");

    expect(text).not.toContain("mailto:");
    expect(text).not.toMatch(/http-equiv=["']?refresh/i);
  });

  it("writes the name without an accent", () => {
    expect(built().join("\n")).not.toContain("H\u00e9ctor");
  });

  it("loads no scripts, styles or fonts from other origins", () => {
    const text = built().join("\n");

    expect(text).not.toMatch(/<script[^>]+src=["']?https?:/i);
    expect(text).not.toMatch(/<link[^>]+rel=["']?stylesheet[^>]+href=["']?https?:/i);
    expect(text).not.toMatch(/url\(["']?https?:/i);
  });
});
