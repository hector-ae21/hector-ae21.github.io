# hector-ae21.github.io

The personal website of Hector Arrechea, in English at `/` and in Spanish at `/es/`. It is a
static [Astro](https://astro.build) site with no UI framework, no trackers and no requests to
other origins.

A short home page, the projects, the packages with one page for each, security and about. It is dark unless the visitor
chooses the light theme, and it can be read, filtered and browsed without JavaScript. An English
address opens the Spanish page when the browser prefers Spanish, until the visitor picks a
language with the switch.

## Run it

You need Node.js 24 or newer.

```bash
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build:preview` | Checks types and builds everything, including unconfirmed entries |
| `npm run build` | The same for publication; fails while a rendered entry is unconfirmed |
| `npm test` | Tests the built site in `dist/` and the modules behind it, so build first |
| `npm run check:links` | Checks the links of the built site |
| `npm run test:a11y` | Accessibility and behaviour in a browser; needs `npx playwright install chromium` |
| `npm run check:size` | Fails if the scripts or styles of a page are over their size budget |
| `npm run verify` | Preview build and all the checks above |
| `npm run og` | Redraws the Open Graph images from the built site, so build first |

After changing a headline or the name, build, run `npm run og` and build again.

## Where the content lives

| What | Where |
| --- | --- |
| Every visible sentence | `src/i18n/en.ts` and `src/i18n/es.ts` |
| Pages and their address in each language | `src/data/routes.ts` |
| Projects, skills, organizations, contact links | `src/data/` |
| Packages with a page of their own: facts, install commands, documentation links | `src/data/packages.ts` |
| Places a package can be published on | `src/data/platforms.ts` |
| Moodle plugins listed on the packages page | `src/data/plugins.ts` |
| Public address of the site | `src/data/site.ts` |
| Proofs of the security section | `src/data/security.ts` |
| The run shown in the hero window | `src/data/terminal.ts` |
| Colors of both themes | `src/data/palette.ts` |
| Study, research and teaching, and whether each entry is confirmed | `src/data/syllabus.ts` |
| Fallback package versions, used when the npm registry cannot be reached | `src/data/versions.json` |
| Fallback versions of what is released only on GitHub | `src/data/releases.json` |
| GitHub repositories the site is allowed to link to | `tests/public-repositories.json` |

A skill with `published: false` is not rendered, and a repository marked `available: false` is
not linked. A new project needs its id in `src/types/content.ts`, an entry in `src/data/projects.ts`
and a sentence in both languages; its card follows from the data. `featured` puts it on the home
page and `visual` gives it a large card with a drawing.

A new package needs its id in `src/types/package.ts` and an entry in `src/data/packages.ts`; its page,
rows and links follow. A new platform is one line in `src/data/platforms.ts` plus the address in the
`listings` of each package published there. After adding a page, build, run `npm run og` and build
again.

## Publication

`.github/workflows/pages.yml` deploys `main` to GitHub Pages on every push and once a day, which
refreshes the package versions.
The version of rup-flow Pro is written by hand in `src/data/packages.ts`.

## License

The code is released under the [MIT License](LICENSE). The content, meaning the texts, the
photograph and the images made from them, is not covered by it: all rights reserved.
