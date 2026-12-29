import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../..", import.meta.url));

/** Builds the site from another catalogue folder, both paths relative to the project. */
export function buildSite(catalogue: string, out: string): void {
  execFileSync(
    process.execPath,
    ["node_modules/astro/bin/astro.mjs", "build", "--mode", "preview", "--force", "--outDir", out],
    {
      cwd: root,
      env: { ...process.env, CATALOGUE_DIR: catalogue, REGISTRY_OFFLINE: "1" },
      stdio: "pipe",
      maxBuffer: 256 * 1024 * 1024,
    },
  );
}
