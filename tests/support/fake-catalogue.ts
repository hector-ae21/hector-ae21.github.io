import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { platforms } from "../../src/data/platforms";
import { kindIds, topicIds } from "../../src/data/vocabulary";
import type { CatalogueData } from "../../src/types/catalogue";

const WORDS = (
  "queue store plan report grade schema course event error token mirror graph ledger cache " +
  "proxy sync audit index worker backup policy metric player reader writer signal bridge"
).split(" ");

/** Deterministic choice, so that two runs write the same catalogue. */
function sequence(seed: number): (limit: number) => number {
  let value = seed;
  return (limit) => {
    value = (value * 48271) % 2147483647;
    return value % limit;
  };
}

export function fakeItem(index: number): CatalogueData {
  const pick = sequence(index + 1);
  const word = (): string => WORDS[pick(WORDS.length)]!;
  const kind = kindIds[index % kindIds.length]!;
  const plugin = kind === "moodle-plugin";
  const name = `${word()}-${word()}-${index}`;
  const platformIds = Object.keys(platforms) as (keyof typeof platforms)[];
  const month = String(1 + pick(12)).padStart(2, "0");
  return {
    name,
    kind,
    topics: [topicIds[pick(topicIds.length)]!],
    sentence: {
      en: `Keeps the ${word()} of a ${word()} next to its ${word()} and reports every ${word()}.`,
      es: `Guarda el ${word()} de un ${word()} junto a su ${word()} y avisa de cada ${word()}.`,
    },
    listings: {
      [platformIds[pick(platformIds.length)]!]: `https://example.com/${name}`,
      githubReleases: `https://example.com/${name}/releases`,
    },
    docs: [{ label: "overview", url: `https://example.com/${name}/docs` }],
    related: [],
    version: { fixed: `${pick(5)}.${pick(20)}.${pick(20)}`, date: `2026-${month}-15` },
    ...(plugin
      ? { component: `local_fake${index}` }
      : {
          role: "author",
          license: "MIT",
          requires: ["Node.js >=24"],
          install: [{ via: "npm", commands: [`npm install ${name}`] }],
        }),
  };
}

export function writeCatalogue(folder: string, count: number): void {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  for (let index = 0; index < count; index += 1) {
    const item = fakeItem(index);
    writeFileSync(join(folder, `fake-${index}.json`), JSON.stringify(item));
  }
}
