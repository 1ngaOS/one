# one

Interactive monorepo template and CLI initializer for the **software-agency** workflow.

## Usage on any computer (via `1ngaOS/one`)

```bash
npx github:1ngaOS/one
```

### Non-interactive example

```bash
npx github:1ngaOS/one \
  --name acme-platform \
  --size large \
  --cloud gcp \
  --apps web,admin,mobile \
  --team all \
  --yes
```

## What It Scaffolds

- **pnpm 11 workspace** (`pnpm-workspace.yaml` with build-script allowlists, root `package.json` with workspace-wide `lint`, `format:check`, `typecheck`, `test`, `build` scripts, `supabase/`)
- **Real initialized apps under `apps/`** (copied from embedded templates, not placeholder folders):
  - `apps/web` — SvelteKit + Svelte 5 + TypeScript + Vite + ESLint + Prettier + Vitest (`@sveltejs/adapter-cloudflare` + `wrangler.toml` for small projects; `@sveltejs/adapter-node` + `Dockerfile` for large projects)
  - `apps/admin` — React Router + React 19 + TypeScript + Vite + ESLint + Prettier + Vitest, with a first-run onboarding wizard, live color/theme customization, request workflow, customers, team invites, and local browser persistence (Cloudflare Workers + `wrangler.jsonc` for small projects; Node server + `Dockerfile` for large projects)
  - `apps/mobile` — React Native (Expo) + TypeScript + ESLint + Prettier + Jest + Testing Library
  - `apps/backend` — Rust (Axum + Tokio) HTTP service with `GET /` and `GET /health`, real integration tests, and Cargo formatting/Clippy checks (added automatically for `large` projects)
- **Shared workspace package** (`packages/shared`) — TypeScript source, tests, ESLint, Prettier, and a real `tsc` build
- **Per-app path-filtered GitHub Actions workflows** (`.github/workflows/<app>.yml`):
  - PR opened/updated: CI checks only (`lint`, `format:check`, `typecheck`, `test`, `build`; `cargo fmt`/`clippy`/`test` for backend)
  - Merge to `main`: install, build, and deploy preview/staging (Cloudflare Workers via Wrangler, Rust release build, or Firebase App Distribution)
  - Merge from `main` to `production`: install, build, and deploy production
- **Automated milestone-completion release workflow** (`.github/workflows/milestone-release.yml`) using `<app>-v<semver>` tags, grouped closed issues, and contributor credits
- **Repo governance script** (`.github/setup-repo.sh`) to enable `delete_branch_on_merge`, protect `main` and `production`, and create isolated initial milestones per app
- **Team role briefs** (`docs/team/*.md`) for the selected agency roles

Dependencies and a `pnpm-lock.yaml` are generated during scaffolding by default. Pass `--skip-install` to skip installation, then run `pnpm install` inside the new project before using the CI workflows (`--frozen-lockfile`).
