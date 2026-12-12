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
