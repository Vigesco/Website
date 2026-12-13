# Vigesco documentation

Each Next.js app uses the App Router and exports an independent static website.

| App | Local address | Domain | Publish directory |
| --- | --- | --- | --- |
| gg | http://localhost:3000 | vigesco.gg | sites/gg/out |
| dev | http://localhost:3001 | dev.vigesco.gg | sites/dev/out |
| pack | http://localhost:3002 | pack.vigesco.gg | sites/pack/out |

Use Node from `.node-version` and pnpm from `package.json`. Run `pnpm install --frozen-lockfile`
from the root. Use `pnpm dev` for all three apps or `just dev pack` for one.
Run `pnpm check` before submitting a change and `pnpm build` to generate all sites.
Configure each static host to serve directory indexes and its own `404.html`.

## Publish a blog post

Add a Markdown file under `sites/gg/content/blog/` named `YYYY-MM-DD-slug.md`.
The filename sets the publication date and URL. For example,
`2026-12-13-finding-core-guides.md` appears at
`/blog/2026-12-13-finding-core-guides/`. All files publish on the next build,
including future dates.

Start with a single H1 followed by a short paragraph. The [blog](https://vigesco.gg/blog/)
lists posts newest first and uses that paragraph as the excerpt. Edit
`blog/index.md` to change the introduction. Run `pnpm --filter gg content`
and refresh to preview Markdown edits on a running development server.

## Publish a guide

Add Markdown on the source repository's `main` branch. The next website build
reads a shallow sparse checkout using Git over HTTPS. No API keys are required.

| Repository | First file | Public page |
| --- | --- | --- |
| Vigesco/core | docs/players/index.md | https://vigesco.gg/mod/core/ |
| Vigesco/core | docs/developers/index.md | https://dev.vigesco.gg/mod/core/ |
| Vigesco/modpack-27 | docs/pack/index.md | https://pack.vigesco.gg/27/ |

Start each file with one plain-text H1. Use lower-case letters, digits and
hyphens for paths. For example, add `docs/pack/setup.md` next to this index
to publish `/27/setup/`.

```md
# Modpack 27

Read the [setup guide](setup.md) before joining.

## Backups

Keep a separate copy of your world before changing versions.
```

Nested directories are supported. Link to Markdown files relative to the source
file, including the extension. You can link to headings with `#backups` or
`setup.md#backups`. IDs use the visible heading text in lowercase with
punctuation and spaces replaced by hyphens. Repeated headings get a `-2`,
`-3` or later suffix. The build checks these section links. Use absolute HTTPS URLs for images and cross-site
links. Only Markdown is imported. HTML is escaped and MDX is unsupported.

Register another project in [sources.json](packages/content/sources.json).
Include a display title, the repository name under Vigesco, a branch or tag, the docs directory,
and a unique mount. Use `mod/<name>` for player and developer mod guides
to keep top-level paths available for general documentation. Modpacks use
their own top-level mounts such as `28`. List each mod in
`sites/gg/content/mod/index.md` and `sites/dev/content/mod/index.md` for the
audiences it supports. Link modpacks from `sites/pack/content/index.md`.

The header lists the configured mods and packs by title. Use the same mount
for a mod on both sites so the menu can select the current audience. If a mod
only has one set of docs, the menu links there from every site. Header search
covers the current site, including standalone pages and blog posts.

Each mod's sidebar and search cover only its own `/mod/<name>/` pages.
Keep general project documentation outside `mod/` and `blog/`. The player
guides live in `sites/gg/content/guide/` and start at `/guide/getting-started/`.
Both `/guide/` and `/guides/` forward there. Developer guides start at `/`.

The initial sources allow missing directories while the repositories are empty.
Their first index replaces the matching local introduction. Remove `optional`
and the temporary introduction when that happens. A failed fetch, malformed
page, missing required directory or broken relative Markdown link fails the build.

## Switch between player and developer documentation

In [audiences.json](packages/content/audiences.json), set a section such as
`"/mod/core"` to `true` to show the selector above search on both sites.
Set it to `false` or omit it to hide the selector. The other site must also
have a matching mount in `sources.json`. Switching opens that mod's overview
because the two sites can have different subpages.

Search matches titles, paths, headings and body text. For mods with the selector
enabled, each site builds a search index with both audiences' documentation.
Results link to the matching page and heading on the relevant site. Rebuild both
sites when either audience's documentation changes. A local preview can use the
other audience's fallback introduction if its docs directory is missing.

The `guides` setting controls general documentation separately. It defaults
to `false`. Restart the development servers after changing these settings.

## Preview unpublished changes

Point the app at the absolute path of your local repository, including uncommitted
changes. For example, from the website root with sibling checkouts, run one of
these commands.

```sh
VIGESCO_CORE_DIR="$PWD/../core" pnpm --filter gg dev
VIGESCO_CORE_DIR="$PWD/../core" pnpm --filter dev dev
VIGESCO_MODPACK_27_DIR="$PWD/../modpack-27" pnpm --filter pack dev
```

Use the repository name in uppercase with hyphens replaced by underscores,
between `VIGESCO_` and `_DIR`. The local docs directory and its index must
exist. Other sources still come from GitHub. Restart the dev command after
editing Markdown. These overrides also apply to builds, so keep them out of
production environments.

Run `pnpm --filter pack build` to rebuild one app. Remote commits require a
new site build. Set up a deploy hook on the source repository if your static
host should rebuild automatically.
