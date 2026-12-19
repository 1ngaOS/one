# one

Interactive monorepo template and CLI initializer for the **software-agency** workflow.

## Usage on any computer (via `1ngaOS/one`)

```bash
npx github:1ngaOS/one
```

### Run locally

```bash
npx /Users/solotions/work/skills/init-agency
```

Or link globally on your machine:

```bash
cd /Users/solotions/work/skills/init-agency
npm link
one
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

- **pnpm workspace** (`pnpm-workspace.yaml`, root `package.json`, `packages/shared`, `supabase/`)
- **Apps under `apps/`**:
  - `apps/web` (Svelte)
  - `apps/admin` (React Router 7)
  - `apps/mobile` (React Native)
  - `apps/backend` (Rust, added automatically for `large` projects)
- **Per-app path-filtered GitHub Actions workflows** (`.github/workflows/<app>.yml`):
  - PR opened/updated: CI checks only (lint, format, typecheck, test, build)
  - Merge to `main`: preview/staging deploy
  - Merge from `main` to `production`: production deploy
- **Automated milestone-completion release workflow** (`.github/workflows/milestone-release.yml`) using `<app>-v<semver>` tags, grouped closed issues, and contributor credits
- **Repo governance script** (`.github/setup-repo.sh`) to enable `delete_branch_on_merge`, protect `main` and `production`, and create isolated initial milestones per app
- **Team role briefs** (`docs/team/*.md`) for the selected agency roles
