# hector-ae21.github.io

The personal website of Hector Arrechea, in English at `/` and in Spanish at `/es/`. It is a
static [Astro](https://astro.build) site with no UI framework, no trackers and no requests to
other origins.

A short home page, the projects, a searchable catalogue of packages and Moodle plugins, security and about. It is dark unless the visitor
chooses the light theme, and it can be read, filtered and browsed without JavaScript. An English
address opens the Spanish page when the browser prefers Spanish, until the visitor picks a
language in the language menu.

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
| `npm run test:scale` | Builds 5000 made-up items and measures the index, the search and the layout |
| `npm run og` | Draws the missing Open Graph images from the built site, so build first |

After changing a headline or the name, build, run `npm run og -- --all` and build again.

## Where the content lives

| What | Where |
| --- | --- |
| Every visible sentence | `src/i18n/en.ts` and `src/i18n/es.ts` |
| Pages and their address in each language | `src/data/routes.ts` |
| Projects, skills, organizations | `src/data/` |
| Packages, skills and Moodle plugins of the catalogue, one file each | `src/content/catalogue/` |
| Kinds and topics of the catalogue, with their names and addresses | `src/data/vocabulary.ts` |
| Places a package can be published on | `src/data/platforms.ts` |
| Public address of the site | `src/data/site.ts` |
| Proofs of the security section | `src/data/security.ts` |
| The run shown in the hero window | `src/data/terminal.ts` |
| Colors of both themes | `src/data/palette.ts` |
| Study, research and teaching, and whether each entry is confirmed | `src/data/syllabus.ts` |
| Contacts published when the GitHub profile cannot be read | `src/data/contacts.ts` |
| Last known publications, used when ORCID cannot be reached | `src/data/publications.json` |
| Last known npm package metadata | `src/data/packages.json` |
| Last known npm versions and dates, used when the registry cannot be reached | `src/data/versions.json` |
| Last known GitHub releases, for what is not on npm | `src/data/releases.json` |
| GitHub repositories the site is allowed to link to | `tests/public-repositories.json` |

A skill with `published: false` is not rendered, and a repository marked `available: false` is
not linked. A new project needs its id in `src/types/content.ts`, an entry in `src/data/projects.ts`
and a sentence in both languages; its card follows from the data. `featured` puts it on the home
page and `visual` gives it a large card with a drawing.

## What fills itself in

Every build reads, and checks before using:

| What | From |
| --- | --- |
| Contact links | The profile repository's `content.json` and the social accounts of the GitHub user |
| Paragraphs of the about page | `about.points` and `about.pointsEs` of the same file, when both have the same length; otherwise `src/i18n` |
| Publications | The public ORCID record |
| Packages of the catalogue without a file | The npm packages of the maintainer, except deprecated and ignored ones (`src/build/packages.ts`) |
| License, requirements and npm listing of a package | Its npm metadata |
| Releases listing of an item with `code` | Its GitHub repository, once it has a release |

A source that cannot be read leaves the committed snapshot in place; `REGISTRY_OFFLINE=1` builds from
the snapshots alone. A package without a file links its repository only when that is listed in
`tests/public-repositories.json`.

## Add a project

Add one file, `src/content/catalogue/<slug>.yaml` (or `.json`). Its name is the address of the
project, and nothing else has to be edited: the card, the search, the filters, the static pages, the
page of the project and the sitemap follow from it. `npm run build:preview` checks the file and says
what is wrong: an unknown kind or topic, a missing language, a related slug that does not exist, a
slug used twice.

```yaml
name: My Tool                 # or { en: ..., es: ... }
kind: cli                     # cli, library, action, skill or moodle-plugin
topics: [governance]          # governance, events, data, code, administration, assessment, resources
sentence:
  en: What it is for, in one sentence.
  es: Para qué sirve, en una frase.
role: author                  # author, leadContributor, contributor or cofounder
version:
  npm: "@scope/my-tool"       # or release: owner/repository, or fixed: 1.0.0 (with an optional date)
license: MIT                  # SPDX identifier, or null when proprietary; read from npm if left out
requires: [Node.js >=24]      # read from npm if left out
install:
  - via: npm
    commands: [npm install --global @scope/my-tool]
listings:                     # npm, githubReleases, githubMarketplace, claudePlugin, agensi
  githubMarketplace: https://github.com/marketplace/actions/my-tool  # npm and releases are derived
code: https://github.com/owner/my-tool
docs:                         # url: one address, or { en: ..., es: ... }
  - label: getStarted
    url: https://example.com/getting-started/
related: [octoform]
```

Optional: `description` (a longer text in both languages, shown on the page), `site` (the root of its
documentation site in both languages), `featured` (position on the home page, which shows three),
`visual` and `command` (drawing and command of the home card) and `component`.

A Moodle plugin needs `component`, `listings` and `docs`; `version` and the rest are optional. Without
`install` it has no page of its own and its card leads to the documentation and the releases.

One safety check stays outside the file: a GitHub repository linked for the first time has to be added
to `tests/public-repositories.json`, so that a private one is never linked by accident.

Run `npm run og` to draw the social image of a new page; until then it uses the one of the catalogue.

A project of the projects page is separate: its id goes in `src/types/content.ts`, its entry in
`src/data/projects.ts` and its sentence in both languages; `visual` gives it a large card with a
drawing and `page` links it to its file in the catalogue.

## Publication

`.github/workflows/pages.yml` deploys `main` to GitHub Pages on every push and once a day, which
refreshes the versions and
their dates. The version of rup-flow Pro is written by hand in its file of the catalogue.

## License

The code is released under the [MIT License](LICENSE). The content, meaning the texts, the
photograph and the images made from them, is not covered by it: all rights reserved.
