#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const TEMPLATES_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'templates');
const BINARY_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.ico',
  '.webp',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.pdf'
]);
const SKIPPED_TEMPLATE_ENTRIES = new Set([
  'node_modules',
  '.git',
  '.svelte-kit',
  '.wrangler',
  '.cloudflare',
  '.react-router',
  '.expo',
  'dist',
  'build',
  'target'
]);
const TEMPLATE_ENTRY_RENAMES = new Map([['gitignore', '.gitignore']]);

const TEAM_ROLES = [
  {
    id: 'ba',
    name: 'Business Analyst',
    file: 'ba.md',
    summary: 'Discovery, user stories (Given/When/Then), project sizing, NFRs, and isolated per-app milestone backlogs.'
  },
  {
    id: 'architect',
    name: 'Solutions Architect',
    file: 'architect.md',
    summary: 'System architecture, pnpm workspace boundaries, Supabase schema/RLS, API contracts, cloud choice (for large), and ADRs.'
  },
  {
    id: 'ui-designer',
    name: 'UI Designer',
    file: 'ui-designer.md',
    summary: 'User flows, shared design tokens, screen specs per app, component states, responsive rules, and WCAG AA accessibility.'
  },
  {
    id: 'senior-dev',
    name: 'Senior Developer',
    file: 'senior-dev.md',
    summary: 'Modular implementation across apps/*, validation, error handling, structured logging, migrations, and local dev setup.'
  },
  {
    id: 'qa',
    name: 'QA Engineer',
    file: 'qa.md',
    summary: 'Risk-based test matrix, unit/integration/E2E tests, PR CI gate verification, and milestone exit validation.'
  },
  {
    id: 'security',
    name: 'Cybersecurity Analyst',
    file: 'security.md',
    summary: 'Threat modeling (STRIDE), Supabase RLS audits, Rust backend review (large), OWASP Top 10, and secrets governance.'
  },
  {
    id: 'devops',
    name: 'DevOps Manager',
    file: 'devops.md',
    summary: 'Branch-policy CI/CD workflows, protected branches, auto-delete merged branches, deployment targets, and milestone releases.'
  }
];

function parseArgs(argv) {
  const args = argv.slice(2);
  const opts = { help: false, yes: false, skipInstall: false, dir: null, name: null, size: null, cloud: null, apps: null, team: null, repo: null, createRepo: false, visibility: 'private' };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--yes' || arg === '-y') opts.yes = true;
    else if (arg === '--skip-install') opts.skipInstall = true;
    else if (arg === '--dir' && args[i + 1]) opts.dir = args[++i];
    else if (arg === '--name' && args[i + 1]) opts.name = args[++i];
    else if (arg === '--size' && args[i + 1]) opts.size = args[++i].toLowerCase();
    else if (arg === '--cloud' && args[i + 1]) opts.cloud = args[++i].toLowerCase();
    else if (arg === '--apps' && args[i + 1]) opts.apps = args[++i].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    else if (arg === '--team' && args[i + 1]) opts.team = args[++i].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    else if (arg === '--repo' && args[i + 1]) opts.repo = args[++i];
    else if (arg === '--create-repo') opts.createRepo = true;
    else if (arg === '--visibility' && args[i + 1]) opts.visibility = args[++i].toLowerCase();
  }
  return opts;
}

function printHelp() {
  console.log(`one - Software Agency Monorepo Scaffolder

Usage:
  npx github:1ngaOS/one [options]
  npx one [options]

Options:
  --name <project-name>     Project/directory name
  --dir <target-dir>        Explicit output directory path
  --size <small|large>      Project size (large adds Rust apps/backend + cloud deploy)
  --cloud <aws|azure|gcp>   Cloud provider for large projects
  --apps <list>             Comma-separated apps: web,admin,mobile (backend added automatically for large)
  --team <list>             Comma-separated role IDs: ba,architect,ui-designer,senior-dev,qa,security,devops (or "all")
  --repo <owner/name>       Optional GitHub repository slug for setup script
  --create-repo             Create the GitHub repository via gh CLI after git init
  --visibility <priv|pub>   GitHub repo visibility: private (default) or public
  --skip-install            Skip pnpm install (lockfile and node_modules)
  -y, --yes                 Accept defaults for unspecified options (non-interactive)
  -h, --help                Show this help message
`);
}

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'agency-project';
}

function resolveTargetDir(inputPath) {
  if (inputPath === "~") return os.homedir();
  if (inputPath.startsWith("~/")) return path.resolve(os.homedir(), inputPath.slice(2));
  return path.resolve(inputPath);
}

function writeFile(root, relPath, content, executable = false) {
  const fullPath = path.join(root, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  if (executable) {
    fs.chmodSync(fullPath, 0o755);
  }
}

function copyDirectory(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIPPED_TEMPLATE_ENTRIES.has(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, TEMPLATE_ENTRY_RENAMES.get(entry.name) ?? entry.name);
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else if (entry.isSymbolicLink()) {
      fs.symlinkSync(fs.readlinkSync(srcPath), destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function applyTemplateTokens(root, tokens) {
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const fullPath = path.join(root, entry.name);
    if (entry.isDirectory()) {
      applyTemplateTokens(fullPath, tokens);
      continue;
    }
    if (BINARY_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;
    let content;
    try {
      content = fs.readFileSync(fullPath, 'utf8');
    } catch {
      continue;
    }
    let updated = content;
    for (const [token, value] of Object.entries(tokens)) {
      if (updated.includes(token)) updated = updated.split(token).join(value);
    }
    if (updated !== content) fs.writeFileSync(fullPath, updated, 'utf8');
  }
}

function sortCargoLockfile(lockfilePath) {
  const content = fs.readFileSync(lockfilePath, 'utf8');
  const marker = '[[package]]';
  const firstPackage = content.indexOf(marker);
  if (firstPackage === -1) return;
  const header = content.slice(0, firstPackage);
  const blocks = content
    .slice(firstPackage)
    .trim()
    .split(/\n\n(?=\[\[package\]\])/);
  const keyOf = (block, field) => block.match(new RegExp(`^${field} = "([^"]+)"`, 'm'))?.[1] ?? '';
  blocks.sort(
    (a, b) =>
      keyOf(a, 'name').localeCompare(keyOf(b, 'name')) ||
      keyOf(a, 'version').localeCompare(keyOf(b, 'version'))
  );
  fs.writeFileSync(lockfilePath, `${header}${blocks.join('\n\n')}\n`, 'utf8');
}

function appTemplateTokens(projectName, app) {
  const compact = projectName.replace(/[^a-z0-9]/gi, '');
  const crateBase = projectName.replace(/-/g, '_').replace(/[^a-zA-Z0-9_]/g, '_');
  const safeCrate = /^[0-9]/.test(crateBase) ? `app_${crateBase}` : crateBase;
  const safeBundle = !compact ? 'agencyapp' : /^[0-9]/.test(compact) ? `app${compact}` : compact;
  const crateName = /^[0-9]/.test(crateBase) ? `${safeCrate}-backend` : `${projectName}-backend`;
  return {
    __PROJECT_NAME__: projectName,
    __APP_NAME__: app,
    __PACKAGE_NAME__: `@agency/${app}`,
    __BUNDLE_ID__: safeBundle,
    __CRATE_NAME__: crateName,
    __CRATE_IDENT__: `${safeCrate}_backend`
  };
}

function resolveAppTemplate(app, size) {
  if (app === 'web') return path.join(TEMPLATES_ROOT, 'web', size === 'large' ? 'node' : 'cloudflare');
  if (app === 'admin') return path.join(TEMPLATES_ROOT, 'admin', size === 'large' ? 'node' : 'cloudflare');
  if (app === 'mobile') return path.join(TEMPLATES_ROOT, 'mobile');
  if (app === 'backend') return path.join(TEMPLATES_ROOT, 'backend');
  throw new Error(`Unknown app template: ${app}`);
}

async function askConfig(opts) {
  if (opts.yes) {
    const name = slugify(opts.name || 'my-agency-app');
    const size = opts.size === 'large' ? 'large' : 'small';
    const cloud = size === 'large' ? (['aws', 'azure', 'gcp'].includes(opts.cloud) ? opts.cloud : 'aws') : 'cloudflare';
    const baseApps = opts.apps?.length ? opts.apps.filter((a) => ['web', 'admin', 'mobile'].includes(a)) : ['web', 'admin', 'mobile'];
    const apps = size === 'large' ? [...new Set([...baseApps, 'backend'])] : [...new Set(baseApps)];
    const teamIds = !opts.team || opts.team.includes('all')
      ? TEAM_ROLES.map((r) => r.id)
      : TEAM_ROLES.filter((r) => opts.team.includes(r.id)).map((r) => r.id);
    return {
      projectName: name,
      targetDir: path.resolve(opts.dir || path.join(process.cwd(), name)),
      size,
      cloud,
      apps,
      teamRoles: TEAM_ROLES.filter((r) => teamIds.includes(r.id)),
      githubRepo: opts.repo || `1ngaOS/${name}`,
      includeSetupScript: true,
      createGithubRepo: opts.createRepo,
      repoVisibility: opts.visibility === 'public' ? 'public' : 'private',
      skipInstall: opts.skipInstall
    };
  }

  const rl = readline.createInterface({ input, output });
  try {
    console.log('\nSoftware Agency Project Initializer\n');

    const rawName = opts.name || (await rl.question('Project name (default: my-agency-app): ')) || 'my-agency-app';
    const projectName = slugify(rawName);

    const defaultDir = path.join(process.cwd(), projectName);
    const rawDir = opts.dir || (await rl.question(`Where should the project be created? (default: ${defaultDir}): `)) || defaultDir;
    const targetDir = resolveTargetDir(rawDir.trim());

    let size = opts.size;
    while (!['small', 'large'].includes(size)) {
      const answer = ((await rl.question('Project size - small (Supabase + Cloudflare Workers) or large (+ Rust backend + AWS/Azure/GCP)? [small/large] (default: small): ')) || 'small').trim().toLowerCase();
      size = answer === 'l' ? 'large' : answer === 's' ? 'small' : answer;
    }

    let cloud = 'cloudflare';
    if (size === 'large') {
      cloud = opts.cloud;
      while (!['aws', 'azure', 'gcp'].includes(cloud)) {
        cloud = ((await rl.question('Cloud provider for web, admin, and Rust backend? [aws/azure/gcp] (default: aws): ')) || 'aws').trim().toLowerCase();
      }
    }

    let selectedApps = opts.apps;
    if (!selectedApps || selectedApps.length === 0) {
      const rawApps = (await rl.question('Apps to scaffold (comma-separated: web,admin,mobile) [default: web,admin,mobile]: ')) || 'web,admin,mobile';
      selectedApps = rawApps.split(',').map((s) => s.trim().toLowerCase()).filter((a) => ['web', 'admin', 'mobile'].includes(a));
      if (selectedApps.length === 0) selectedApps = ['web', 'admin', 'mobile'];
    }
    const apps = size === 'large' ? [...new Set([...selectedApps, 'backend'])] : [...new Set(selectedApps)];

    let teamRoles = TEAM_ROLES;
    if (!opts.team) {
      console.log('\nAvailable agency roles:');
      TEAM_ROLES.forEach((r, idx) => console.log(`  ${idx + 1}. ${r.id} - ${r.name}`));
      const rawTeam = ((await rl.question('Select roles (comma-separated IDs or "all") [default: all]: ')) || 'all').trim().toLowerCase();
      if (rawTeam !== 'all') {
        const wanted = rawTeam.split(',').map((s) => s.trim());
        const matched = TEAM_ROLES.filter((r) => wanted.includes(r.id));
        if (matched.length > 0) teamRoles = matched;
      }
    } else if (!opts.team.includes('all')) {
      const matched = TEAM_ROLES.filter((r) => opts.team.includes(r.id));
      if (matched.length > 0) teamRoles = matched;
    }

    const githubRepo = opts.repo || ((await rl.question(`GitHub repo slug (default: 1ngaOS/${projectName}): `)) || `1ngaOS/${projectName}`).trim();
    const setupAnswer = ((await rl.question('Generate .github/setup-repo.sh (branch protection, auto-delete merged branches, per-app milestones)? [Y/n]: ')) || 'y').trim().toLowerCase();
    const includeSetupScript = setupAnswer !== 'n' && setupAnswer !== 'no';

    let createGithubRepo = opts.createRepo;
    let repoVisibility = opts.visibility === 'public' ? 'public' : 'private';
    if (!createGithubRepo) {
      const createAnswer = ((await rl.question(`Create "${githubRepo}" on GitHub now (requires gh CLI)? [y/N]: `)) || 'n').trim().toLowerCase();
      createGithubRepo = createAnswer === 'y' || createAnswer === 'yes';
    }
    if (createGithubRepo) {
      const visAnswer = ((await rl.question('GitHub repository visibility? [private/public] (default: private): ')) || 'private').trim().toLowerCase();
      repoVisibility = visAnswer === 'public' ? 'public' : 'private';
    }

    return { projectName, targetDir, size, cloud, apps, teamRoles, githubRepo, includeSetupScript, createGithubRepo, repoVisibility, skipInstall: opts.skipInstall };
  } finally {
    rl.close();
  }
}

function buildDeployWorkflow({ apps, size, cloud, githubRepo }) {
  const cloudLabel = cloud.toUpperCase();
  const cloudHint =
    cloud === 'aws'
      ? 'AWS ECS/Fargate or S3 + CloudFront'
      : cloud === 'azure'
        ? 'Azure Container Apps or App Service'
        : 'Google Cloud Run';
  const hasBackend = apps.includes('backend');
  const hasMobile = apps.includes('mobile');
  const hasBrowserApps = apps.includes('web') || apps.includes('admin');
  const matrixApps = apps.join(', ');
  const workflowName = size === 'small' ? 'Build and deploy Cloudflare Workers' : `Build and deploy apps (${cloudLabel})`;

  const nodeIf = hasBackend ? "        if: matrix.app != 'backend'\n" : '';
  const rustIf = hasBackend ? "        if: matrix.app == 'backend'\n" : '';
  const browserAppCondition = "matrix.app == 'web' || matrix.app == 'admin'";

  const nodeSetupSteps = `      - name: Setup pnpm
${nodeIf}        uses: pnpm/action-setup@v6
        with:
          version: 11.25.0
      - name: Setup Node.js
${nodeIf}        uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: pnpm
      - name: Install dependencies
${nodeIf}        run: pnpm install --frozen-lockfile`;

  const rustSetupSteps = `      - name: Install Rust toolchain
${rustIf}        uses: dtolnay/rust-toolchain@stable
        with:
          components: rustfmt, clippy`;

  const appChecks = `${nodeSetupSteps}
      - name: Lint
${nodeIf}        run: pnpm --filter @agency/\${{ matrix.app }} lint
      - name: Format check
${nodeIf}        run: pnpm --filter @agency/\${{ matrix.app }} format:check
      - name: Type check
${nodeIf}        run: pnpm --filter @agency/\${{ matrix.app }} typecheck
      - name: Test
${nodeIf}        run: pnpm --filter @agency/\${{ matrix.app }} test
      - name: Build
${nodeIf}        run: pnpm --filter @agency/\${{ matrix.app }} build${
    hasBackend
      ? `
${rustSetupSteps}
      - name: Check formatting
${rustIf}        run: cargo fmt --manifest-path apps/backend/Cargo.toml -- --check
      - name: Run Clippy
${rustIf}        run: cargo clippy --locked --manifest-path apps/backend/Cargo.toml -- -D warnings
      - name: Run tests
${rustIf}        run: cargo test --locked --manifest-path apps/backend/Cargo.toml`
      : ''
  }`;

  const deploySteps = (envName) => {
    const envLabel = envName === 'production' ? 'production' : 'preview';
    const secretSuffix = envName.toUpperCase();
    const group = envName === 'production' ? 'production-testers' : 'preview-testers';
    const steps = [];
    if (hasBrowserApps) {
      if (size === 'small') {
        steps.push(`      - name: Deploy \${{ matrix.app }} to Cloudflare Workers (${envLabel})
        if: ${browserAppCondition}
        working-directory: apps/\${{ matrix.app }}
        env:
          CLOUDFLARE_API_TOKEN: \${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: \${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
        run: pnpm deploy:${envLabel}`);
      } else {
        steps.push(`      - name: Build \${{ matrix.app }}
        if: ${browserAppCondition}
        run: pnpm --filter @agency/\${{ matrix.app }} build
      - name: Deploy \${{ matrix.app }} to ${cloudLabel} (${envLabel})
        if: ${browserAppCondition}
        run: |
          echo "Built apps/\${{ matrix.app }} for ${cloudLabel} (${envLabel})."
          # Configure ${cloudLabel} OIDC authentication and deploy the output (e.g. ${cloudHint}) here.`);
      }
    }
    if (hasBackend) {
      steps.push(`      - name: Build release binary
        if: matrix.app == 'backend'
        run: cargo build --locked --release --manifest-path apps/backend/Cargo.toml
      - name: Deploy backend to ${cloudLabel} (${envLabel})
        if: matrix.app == 'backend'
        run: |
          echo "Built apps/backend release binary for ${cloudLabel} (${envLabel})."
          # Configure ${cloudLabel} OIDC authentication and deploy the binary/container (e.g. ${cloudHint}) here.`);
    }
    if (hasMobile) {
      steps.push(`      - name: Build mobile app
        if: matrix.app == 'mobile'
        run: pnpm --filter @agency/mobile build
      - name: Deploy mobile to Firebase App Distribution (${envLabel})
        if: matrix.app == 'mobile'
        env:
          FIREBASE_APP_ID: \${{ secrets.FIREBASE_MOBILE_APP_ID_${secretSuffix} }}
          FIREBASE_TOKEN: \${{ secrets.FIREBASE_TOKEN }}
        run: |
          echo "Deploying apps/mobile (${envLabel}) to Firebase App Distribution group: ${group}"
          # Publish a native APK/IPA (for example via expo prebuild + Gradle or eas build):
          # npx firebase-tools appdistribution:distribute <app.apk|app.ipa> --app "$FIREBASE_APP_ID" --groups "${group}"`);
    }
    return `${nodeSetupSteps}${hasBackend ? `\n${rustSetupSteps}` : ''}\n${steps.join('\n')}`;
  };

  return `name: ${workflowName}

on:
  pull_request:
    types: [opened, reopened, synchronize, edited]
  pull_request_target:
    types: [opened, reopened, synchronize, edited]
  push:
    branches: [main, production]

permissions:
  contents: read

jobs:
  branch-policy:
    name: PR branch policy
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - name: Validate PR direction
        uses: actions/github-script@v7
        with:
          script: |
            const pr = context.payload.pull_request;
            const base = pr.base.ref;
            const head = pr.head.ref;
            const sameRepo = pr.head.repo?.full_name === \`\${context.repo.owner}/\${context.repo.repo}\`;
            const featureDirection = base === 'main' && head !== 'main' && head !== 'production';
            const releaseDirection = base === 'production' && head === 'main';
            const validDirection = featureDirection || releaseDirection;

            if (sameRepo && validDirection) {
              core.info(\`Allowed PR: \${head} → \${base}\`);
              return;
            }

            const reason = !sameRepo
              ? 'PR branches must be created in ${githubRepo}.'
              : 'Feature and issue PRs must target main; only main may target production.';

            core.setFailed(reason);

  close-invalid-prs:
    name: Close invalid PRs
    if: github.event_name == 'pull_request_target'
    runs-on: ubuntu-latest
    permissions:
      pull-requests: write
    steps:
      - name: Close PRs outside the branch flow
        uses: actions/github-script@v7
        with:
          script: |
            const pr = context.payload.pull_request;
            const base = pr.base.ref;
            const head = pr.head.ref;
            const sameRepo = pr.head.repo?.full_name === \`\${context.repo.owner}/\${context.repo.repo}\`;
            const validDirection = (base === 'main' && head !== 'main' && head !== 'production') || (base === 'production' && head === 'main');

            if (sameRepo && validDirection) {
              core.info(\`Allowed PR: \${head} → \${base}\`);
              return;
            }

            await github.rest.pulls.update({
              owner: context.repo.owner,
              repo: context.repo.repo,
              pull_number: pr.number,
              state: 'closed'
            });
            core.info('Closed PR because it does not follow the ${githubRepo} branch flow.');

  build:
    name: Build \${{ matrix.app }}
    if: github.event_name == 'pull_request' && needs.branch-policy.result == 'success'
    needs: [branch-policy]
    runs-on: ubuntu-latest
    permissions:
      contents: read
    strategy:
      fail-fast: false
      matrix:
        app: [${matrixApps}]
    steps:
      - uses: actions/checkout@v5
${appChecks}

  deploy-preview:
    name: Deploy \${{ matrix.app }} preview
    if: github.event_name == 'push' && github.ref_name == 'main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
    strategy:
      fail-fast: false
      matrix:
        app: [${matrixApps}]
    steps:
      - uses: actions/checkout@v5
${deploySteps('preview')}

  deploy-production:
    name: Deploy \${{ matrix.app }} production
    if: github.event_name == 'push' && github.ref_name == 'production'
    runs-on: ubuntu-latest
    permissions:
      contents: read
    strategy:
      fail-fast: false
      matrix:
        app: [${matrixApps}]
    steps:
      - uses: actions/checkout@v5
${deploySteps('production')}
`;
}

function buildMilestoneReleaseWorkflow() {
  return `name: Milestone Completion Release

on:
  issues:
    types: [closed]
  milestone:
    types: [closed]

permissions:
  contents: write
  issues: read
  pull-requests: read

jobs:
  release-on-complete:
    name: Create app release when milestone hits 100%
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v5

      - name: Check milestone completion and publish release
        uses: actions/github-script@v7
        with:
          script: |
            const milestone = context.payload.issue?.milestone || context.payload.milestone;
            if (!milestone) {
              core.info('No milestone associated with this event.');
              return;
            }

            // Re-fetch milestone to get live open/closed counts
            const { data: live } = await github.rest.issues.getMilestone({
              owner: context.repo.owner,
              repo: context.repo.repo,
              milestone_number: milestone.number
            });

            if (live.open_issues > 0 || live.closed_issues === 0) {
              core.info(\`Milestone "\${live.title}" is not 100% complete (\${live.closed_issues} closed, \${live.open_issues} open).\`);
              return;
            }

            // Expected milestone title format: "<app>: v<version> - <summary>"
            const match = live.title.match(/^(web|admin|mobile|backend)\\s*:\\s*v?(\\d+\\.\\d+\\.\\d+(?:[-+][\\w.-]+)?)/i);
            if (!match) {
              core.warning(\`Milestone "\${live.title}" does not match "<app>: v<x.y.z> - <title>". Skipping release.\`);
              return;
            }

            const app = match[1].toLowerCase();
            const version = match[2];
            const tag = \`\${app}-v\${version}\`;

            // Prevent duplicate releases
            try {
              await github.rest.git.getRef({
                owner: context.repo.owner,
                repo: context.repo.repo,
                ref: \`tags/\${tag}\`
              });
              core.info(\`Tag \${tag} already exists. Skipping duplicate release.\`);
              return;
            } catch (err) {
              if (err.status !== 404) throw err;
            }

            const issues = await github.paginate(github.rest.issues.listForRepo, {
              owner: context.repo.owner,
              repo: context.repo.repo,
              milestone: live.number,
              state: 'closed',
              per_page: 100
            });

            const pureIssues = issues.filter((item) => !item.pull_request);
            const buckets = {
              Features: [],
              Fixes: [],
              Security: [],
              Other: []
            };
            const contributors = new Set();

            for (const item of issues) {
              if (item.user?.login) contributors.add(item.user.login);
              if (item.closed_by?.login) contributors.add(item.closed_by.login);
              for (const assignee of item.assignees || []) {
                if (assignee.login) contributors.add(assignee.login);
              }
            }

            for (const issue of pureIssues) {
              const labels = (issue.labels || []).map((l) => (typeof l === 'string' ? l : l.name).toLowerCase());
              const line = \`- \${issue.title} (#\${issue.number})\`;
              if (labels.some((l) => l.includes('security'))) buckets.Security.push(line);
              else if (labels.some((l) => l.includes('bug') || l.includes('fix'))) buckets.Fixes.push(line);
              else if (labels.some((l) => l.includes('feat') || l.includes('enhancement'))) buckets.Features.push(line);
              else buckets.Other.push(line);
            }

            const dateStr = new Date().toISOString().slice(0, 10);
            const sections = [
              \`# \${app.toUpperCase()} v\${version}\`,
              '',
              \`**Milestone:** \${live.title}  \`,
              \`**Completed:** \${dateStr}  \`,
              \`**Issues Closed:** \${pureIssues.length}\`,
              ''
            ];

            for (const [heading, items] of Object.entries(buckets)) {
              if (items.length > 0) {
                sections.push(\`## \${heading}\`, '', ...items, '');
              }
            }

            const contributorList = [...contributors].sort().map((u) => \`@\${u}\`).join(', ') || 'Team';
            sections.push('## Contributors', '', \`Thanks to \${contributorList} for shipping this milestone!\`);

            await github.rest.repos.createRelease({
              owner: context.repo.owner,
              repo: context.repo.repo,
              tag_name: tag,
              target_commitish: 'main',
              name: \`\${app} v\${version} - \${live.title}\`,
              body: sections.join('\\n'),
              generate_release_notes: false
            });

            core.info(\`Published release \${tag}.\`);
`;
}

function scaffoldProject(cfg) {
  const { projectName, targetDir, size, cloud, apps, teamRoles, githubRepo, includeSetupScript } = cfg;

  if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
    throw new Error(`Target directory is not empty: ${targetDir}`);
  }
  fs.mkdirSync(targetDir, { recursive: true });

  // Root config
  writeFile(
    targetDir,
    'pnpm-workspace.yaml',
    `packages:\n  - 'apps/*'\n  - 'packages/*'\n\nallowBuilds:\n  '@parcel/watcher': true\n  esbuild: true\n  workerd: true\n`
  );
  writeFile(
    targetDir,
    'package.json',
    JSON.stringify(
      {
        name: projectName,
        version: '0.1.0',
        private: true,
        packageManager: 'pnpm@11.25.0',
        engines: { node: '>=22.22.0' },
        scripts: {
          lint: 'pnpm -r lint',
          'format:check': 'pnpm -r format:check',
          typecheck: 'pnpm -r typecheck',
          test: 'pnpm -r test',
          build: 'pnpm -r build'
        }
      },
      null,
      2
    ) + '\n'
  );

  writeFile(
    targetDir,
    'agency.config.json',
    JSON.stringify(
      {
        projectName,
        size,
        deploymentTarget: size === 'small' ? { web: 'cloudflare-workers', admin: 'cloudflare-workers', mobile: 'firebase-app-distribution' } : { web: cloud, admin: cloud, backend: cloud, mobile: 'firebase-app-distribution' },
        apps,
        team: teamRoles.map((r) => r.id),
        branches: { protected: ['main', 'production'], deleteBranchOnMerge: true },
        milestones: { perAppIsolated: true, tagFormat: '<app>-v<semver>' }
      },
      null,
      2
    ) + '\n'
  );

  writeFile(
    targetDir,
    '.gitignore',
    `node_modules/
dist/
build/
target/
.env
.env.local
.wrangler/
.svelte-kit/
.cloudflare/
.react-router/
.expo/
web-build/
expo-env.d.ts
worker-configuration.d.ts
*.tsbuildinfo
.DS_Store
`
  );

  if (size === 'large') {
    writeFile(
      targetDir,
      '.dockerignore',
      `node_modules/
**/node_modules/
.git/
**/target/
**/dist/
**/build/
**/.svelte-kit/
**/.react-router/
**/.wrangler/
**/.cloudflare/
**/.expo/
`
    );
  }

  writeFile(
    targetDir,
    '.env.example',
    `# Supabase\nSUPABASE_URL=https://your-project.supabase.co\nSUPABASE_ANON_KEY=replace-me\nSUPABASE_SERVICE_ROLE_KEY=replace-me-server-only\n\n# Cloudflare (Small projects)\nCLOUDFLARE_ACCOUNT_ID=replace-me\nCLOUDFLARE_API_TOKEN=replace-me\n\n# Firebase App Distribution (Mobile)\nFIREBASE_MOBILE_APP_ID_PREVIEW=replace-me\nFIREBASE_MOBILE_APP_ID_PRODUCTION=replace-me\nFIREBASE_TOKEN=replace-me\n${size === 'large' ? `\n# Cloud (${cloud.toUpperCase()}) & Rust Backend\nBACKEND_PORT=8080\nDATABASE_URL=postgres://user:pass@localhost:5432/app\n` : ''}`
  );

  // Shared TypeScript workspace package & Supabase placeholder
  const sharedDir = path.join(targetDir, 'packages/shared');
  copyDirectory(path.join(TEMPLATES_ROOT, 'shared'), sharedDir);
  const appScopesLiteral = apps.length > 0 ? `[${apps.map((a) => `'${a}'`).join(', ')}]` : '[]';
  applyTemplateTokens(sharedDir, { __APP_SCOPES__: appScopesLiteral });
  writeFile(targetDir, 'supabase/README.md', `# Supabase\n\nKeep database migrations, seed files, and Row Level Security (RLS) policies in this folder.\n`);

  // Scaffold real app initializations from framework templates
  for (const app of apps) {
    const appDir = path.join(targetDir, 'apps', app);
    copyDirectory(resolveAppTemplate(app, size), appDir);
    applyTemplateTokens(appDir, appTemplateTokens(projectName, app));

    if (app === 'backend') {
      sortCargoLockfile(path.join(appDir, 'Cargo.lock'));
      writeFile(
        targetDir,
        'apps/backend/README.md',
        `# apps/backend (Rust)\n\nDedicated Rust (Axum) backend deployed to **${cloud.toUpperCase()}**.\n\n## Commands\n\n\`\`\`bash\ncargo fmt --manifest-path apps/backend/Cargo.toml --check\ncargo clippy --manifest-path apps/backend/Cargo.toml -- -D warnings\ncargo test --manifest-path apps/backend/Cargo.toml\ncargo run --manifest-path apps/backend/Cargo.toml\n\`\`\`\n\n- Health endpoint: \`GET /health\` (listens on \`BACKEND_PORT\`, default \`8080\`)\n- Milestone prefix: \`backend: vX.Y.Z - <title>\`\n- Release tag format: \`backend-vX.Y.Z\`\n`
      );
    } else {
      const framework =
        app === 'web'
          ? size === 'large'
            ? 'SvelteKit + adapter-node'
            : 'SvelteKit + Cloudflare Workers'
          : app === 'admin'
            ? size === 'large'
              ? 'React Router + Node server'
              : 'React Router + Cloudflare Workers'
            : 'React Native (Expo)';
      const devCommand = app === 'mobile' ? 'pnpm --filter @agency/mobile start' : `pnpm --filter @agency/${app} dev`;
      const deployCommands =
        size === 'small' && (app === 'web' || app === 'admin')
          ? `pnpm --filter @agency/${app} deploy:preview\npnpm --filter @agency/${app} deploy:production\n`
          : '';
      writeFile(
        targetDir,
        `apps/${app}/README.md`,
        `# apps/${app} (${framework})\n\nPart of the \`${projectName}\` pnpm workspace. Initialized with TypeScript, ESLint, Prettier, Vitest/Jest, and real build tooling.\n\n## Commands\n\n\`\`\`bash\n${devCommand}\npnpm --filter @agency/${app} lint\npnpm --filter @agency/${app} format:check\npnpm --filter @agency/${app} typecheck\npnpm --filter @agency/${app} test\npnpm --filter @agency/${app} build\n${deployCommands}\`\`\`\n\n- Milestone prefix: \`${app}: vX.Y.Z - <title>\`\n- Release tag format: \`${app}-vX.Y.Z\`\n`
      );
    }
  }

  // Unified RTS-style branch-policy CI/CD workflow with per-app matrix deploys
  writeFile(targetDir, '.github/workflows/deploy.yml', buildDeployWorkflow({ apps, size, cloud, githubRepo }));

  // Milestone completion release workflow
  writeFile(targetDir, '.github/workflows/milestone-release.yml', buildMilestoneReleaseWorkflow());

  // Issue & PR templates
  writeFile(
    targetDir,
    '.github/ISSUE_TEMPLATE/app-feature.md',
    `---\nname: App Feature or Fix\nabout: Scoped issue assigned to a single app milestone\nlabels: feat\n---\n\n## App Scope\nChoose ONE app only (do not mix apps in the same milestone):\n- [ ] web\n- [ ] admin\n- [ ] mobile\n${size === 'large' ? '- [ ] backend\n' : ''}\n## Milestone\nAssign to \`<app>: vX.Y.Z - <summary>\`.\n\n## Acceptance Criteria (Given/When/Then)\n- Given ...\n- When ...\n- Then ...\n`
  );
  writeFile(
    targetDir,
    '.github/PULL_REQUEST_TEMPLATE.md',
    `## Summary\nDescribe what changed and which app(s) are affected.\n\n## Branch flow\n- Feature or issue PR: target \`main\`.\n- Release PR: source \`main\`, target \`production\`.\n- Start the work branch from the latest \`main\` branch.\n\n## Linked Issue & Milestone\n- Closes #<issue>\n- App Milestone: \`<app>: vX.Y.Z - <summary>\`\n\n## Review\n- [ ] PR CI checks pass (lint, format, typecheck, test, build).\n- [ ] The source branch is up to date with the target.\n- [ ] Scoped to the intended app milestone.\n- [ ] No secrets or credentials committed.\n- [ ] Supabase RLS / auth rules updated if schema changed.\n`
  );

  // Team docs (only selected roles)
  for (const role of teamRoles) {
    writeFile(
      targetDir,
      `docs/team/${role.file}`,
      `# ${role.name}\n\n${role.summary}\n\n## Project Context\n- **Project**: \`${projectName}\`\n- **Size**: \`${size}\`${size === 'large' ? ` (${cloud.toUpperCase()})` : ' (Cloudflare Workers)'}\n- **Apps**: ${apps.map((a) => `\`apps/${a}\``).join(', ')}\n`
    );
  }

  // Tracking & CI/CD docs
  writeFile(
    targetDir,
    'docs/milestones.md',
    `# Per-App Milestone Tracking & Releases\n\nEvery app has its own isolated milestones so progress and releases never mix:\n\n${apps.map((a) => `- \`${a}: v0.1.0 - Foundation\` -> releases tag \`${a}-v0.1.0\``).join('\n')}\n\nWhen the last open issue in a milestone is closed (100% complete), \`.github/workflows/milestone-release.yml\` publishes a GitHub Release with grouped issues and contributor credits.\n`
  );
  writeFile(
    targetDir,
    'docs/branching-and-cicd.md',
    `# Branching & CI/CD\n\nThe generated workflow (\`.github/workflows/deploy.yml\`) follows the RTS branch flow:\n\n- **Protected branches**: \`main\` (default and preview deployments) and \`production\` (production deployments)\n- **Auto-delete merged branches**: \`delete_branch_on_merge: true\`\n- **Feature and issue work**: branch from the latest \`main\`, open PRs with base \`main\`; only \`main\` may target \`production\`\n- **Invalid PRs**: \`PR branch policy\` fails PRs outside the branch flow and \`Close invalid PRs\` closes them\n- **PR opened/updated**: matrix \`Build <app>\` runs lint, format check, typecheck, test, and build; the backend matrix entry runs \`cargo fmt\`, Clippy, and \`cargo test\`\n- **Merge to \`main\`**: \`Deploy <app> preview\` deploys the preview environment (Cloudflare Workers with \`wrangler deploy --env preview\`, Firebase App Distribution, or the configured cloud target)\n- **Merge \`main\` to \`production\`**: \`Deploy <app> production\` deploys production\n- **Local deploys**: from \`apps/web\` or \`apps/admin\` (small projects), run \`pnpm deploy:preview\` or \`pnpm deploy:production\`\n- **Required secrets**: \`CLOUDFLARE_API_TOKEN\` and \`CLOUDFLARE_ACCOUNT_ID\` for Cloudflare Workers; \`FIREBASE_TOKEN\` plus \`FIREBASE_MOBILE_APP_ID_PREVIEW\` / \`FIREBASE_MOBILE_APP_ID_PRODUCTION\` for mobile\n`
  );

  // Optional GitHub repo bootstrap script
  if (includeSetupScript) {
    const milestoneLines = apps
      .map((a) => `gh api -X POST "repos/$REPO/milestones" -f title="${a}: v0.1.0 - Foundation" -f description="Initial milestone for apps/${a}" || true`)
      .join('\n');
    writeFile(
      targetDir,
      '.github/setup-repo.sh',
      `#!/usr/bin/env bash\nset -euo pipefail\n\nREPO="${githubRepo}"\necho "Configuring GitHub repository settings for $REPO..."\n\n# 1. Auto-delete head branch when a PR is merged\ngh api -X PATCH "repos/$REPO" -F delete_branch_on_merge=true\n\n# 2. Protect main and production branches\nPROTECTION_BODY='{"required_status_checks":null,"enforce_admins":true,"required_pull_request_reviews":{"required_approving_review_count":1},"restrictions":null}'\nfor BRANCH in main production; do\n  gh api -X PUT "repos/$REPO/branches/$BRANCH/protection" \\\n    -H "Accept: application/vnd.github+json" \\\n    --input - <<< "$PROTECTION_BODY"\ndone\n\n# 3. Create isolated initial milestones per app\n${milestoneLines}\n\necho "Done! Verify branch protection rules and required CI status checks in GitHub Settings."\n`,
      true
    );
  }

  const cloudLabel = cloud.toUpperCase();
  const cloudHint =
    cloud === 'aws'
      ? 'AWS ECS/Fargate or S3 + CloudFront'
      : cloud === 'azure'
        ? 'Azure Container Apps or App Service'
        : 'Google Cloud Run';
  const deploymentNotes =
    size === 'small'
      ? `- \`apps/web\` and \`apps/admin\` deploy to Cloudflare Workers (\`wrangler deploy --env preview|production\`) from the workflow or locally with \`pnpm deploy:preview\` / \`pnpm deploy:production\`, using \`CLOUDFLARE_API_TOKEN\` and \`CLOUDFLARE_ACCOUNT_ID\`.
- \`apps/mobile\` deploys to Firebase App Distribution using \`FIREBASE_TOKEN\` and \`FIREBASE_MOBILE_APP_ID_PREVIEW\` / \`FIREBASE_MOBILE_APP_ID_PRODUCTION\`.`
      : `- \`apps/web\` and \`apps/admin\` build and deploy to ${cloudLabel} (configure the provider OIDC deploy step in the workflow; see \`${cloudHint}\`).
- \`apps/backend\` builds a release binary and deploys to ${cloudLabel}.
- \`apps/mobile\` deploys to Firebase App Distribution using \`FIREBASE_TOKEN\` and \`FIREBASE_MOBILE_APP_ID_PREVIEW\` / \`FIREBASE_MOBILE_APP_ID_PRODUCTION\`.`;

  writeFile(
    targetDir,
    'README.md',
    `# ${projectName}

Initialized with \`one\` using real framework initializations (not placeholder packages).

- **Project Size**: ${size}
- **Apps**: ${apps.map((a) => `\`apps/${a}\``).join(', ')}
- **Team Roles**: ${teamRoles.map((r) => r.name).join(', ')}

## Quick Start

\`\`\`bash
# Dependencies are installed during scaffolding; re-run any time with:
pnpm install

# Run an app in development
${apps
  .filter((a) => a !== 'backend')
  .map((a) => (a === 'mobile' ? 'pnpm --filter @agency/mobile start' : `pnpm --filter @agency/${a} dev`))
  .join('\n')}${
    apps.includes('backend')
      ? `
# Run the Rust backend
cargo run --manifest-path apps/backend/Cargo.toml`
      : ''
  }

# Workspace-wide checks
pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build
\`\`\`

## App Stacks

- \`apps/web\` — SvelteKit (Svelte 5) + TypeScript + Vite${size === 'large' ? ' + Node adapter' : ' + Cloudflare Workers'}
- \`apps/admin\` — React Router + TypeScript + Vite${size === 'large' ? ' + Node server' : ' + Cloudflare Workers'}
- \`apps/mobile\` — React Native (Expo) + TypeScript${apps.includes('backend') ? '\n- `apps/backend` — Rust (Axum + Tokio) HTTP service with /health endpoint' : ''}

## Branch and pull request flow

- Keep \`main\` as the repository default and preview deployment branch. Do feature or issue work on a branch created from the latest \`main\` branch.
- Open feature and issue pull requests with base \`main\`. Only \`main\` may target \`production\`; the workflow closes pull requests with any other branch direction.
- Require one approval and passing CI checks before merging into either protected branch. Keep the source branch up to date with its target before merge.
- Merge feature pull requests into \`main\` to deploy the preview environment. After preview review, open a PR from \`main\` to \`production\` to deploy production when merged.

## Deployments

The GitHub Actions workflow (\`.github/workflows/deploy.yml\`) runs the branch policy check and builds and tests every app on pull requests, then deploys on pushes to \`main\` (preview) and \`production\` (production):

${deploymentNotes}

## Docs

- [Branching & CI/CD](docs/branching-and-cicd.md)
- [Per-App Milestones & Releases](docs/milestones.md)
`
  );
}

function runCmd(cmd, args, cwd, inherit = false) {
  return spawnSync(cmd, args, {
    cwd,
    stdio: inherit ? 'inherit' : 'pipe',
    encoding: 'utf8'
  });
}

function installWorkspaceDependencies(cfg) {
  const { targetDir } = cfg;
  const pnpmCheck = runCmd('pnpm', ['--version'], targetDir);
  if (pnpmCheck.status !== 0) {
    console.warn('\nWarning: pnpm was not found on PATH. Install pnpm and run "pnpm install" inside the project.');
    return false;
  }

  const version = pnpmCheck.stdout?.trim() || '';
  console.log(`\nInstalling workspace dependencies with pnpm${version ? ` ${version}` : ''}...`);
  const installRes = spawnSync('pnpm', ['install'], {
    cwd: targetDir,
    stdio: 'inherit'
  });
  if (installRes.status !== 0) {
    console.warn('\nWarning: pnpm install failed. Run "pnpm install" manually inside the project.');
    return false;
  }
  console.log('  Deps:   installed (pnpm-lock.yaml generated)');
  return true;
}

function initializeGitAndGithub(cfg) {
  const { targetDir, githubRepo, createGithubRepo, repoVisibility } = cfg;

  const gitCheck = runCmd('git', ['--version'], targetDir);
  if (gitCheck.status !== 0) {
    console.warn('\nWarning: git was not found on PATH. Skipping git initialization.');
    return false;
  }

  let initRes = runCmd('git', ['init', '-b', 'main'], targetDir);
  if (initRes.status !== 0) {
    initRes = runCmd('git', ['init'], targetDir);
  }
  if (initRes.status !== 0) {
    console.warn('\nWarning: git init failed:', initRes.stderr?.trim() || 'unknown error');
    return false;
  }

  runCmd('git', ['add', '.'], targetDir);
  const commitRes = runCmd('git', ['commit', '-m', 'chore: initial scaffold from one'], targetDir);
  if (commitRes.status === 0) {
    console.log('  Git:    initialized on main with initial commit');
  } else {
    console.log('  Git:    initialized on main (commit skipped - check git user.name/user.email)');
  }

  if (!createGithubRepo) {
    return false;
  }

  const ghCheck = runCmd('gh', ['--version'], targetDir);
  if (ghCheck.status !== 0) {
    console.warn('\nWarning: GitHub CLI (gh) not found. Install it and run:');
    console.warn(`  gh repo create ${githubRepo} --${repoVisibility} --source=. --remote=origin --push`);
    return false;
  }

  const authCheck = runCmd('gh', ['auth', 'status'], targetDir);
  if (authCheck.status !== 0) {
    console.warn('\nWarning: gh CLI is not authenticated. Run "gh auth login", then:');
    console.warn(`  gh repo create ${githubRepo} --${repoVisibility} --source=. --remote=origin --push`);
    return false;
  }

  console.log(`\nCreating GitHub repository ${githubRepo} (${repoVisibility})...`);
  const createRes = runCmd(
    'gh',
    ['repo', 'create', githubRepo, `--${repoVisibility}`, '--source=.', '--remote=origin', '--push'],
    targetDir,
    true
  );
  if (createRes.status !== 0) {
    console.warn('\nWarning: Failed to create the GitHub repository. You can retry with:');
    console.warn(`  cd "${targetDir}" && gh repo create ${githubRepo} --${repoVisibility} --source=. --remote=origin --push`);
    return false;
  }

  console.log(`  GitHub: created and pushed ${githubRepo} (${repoVisibility})`);
  return true;
}

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    printHelp();
    return;
  }

  const cfg = await askConfig(opts);
  scaffoldProject(cfg);

  console.log(`\nScaffolded "${cfg.projectName}" at ${cfg.targetDir}`);
  console.log(`  Size:   ${cfg.size}${cfg.size === 'large' ? ` (${cfg.cloud.toUpperCase()})` : ' (Cloudflare Workers + Firebase)'}`);
  console.log(`  Apps:   ${cfg.apps.join(', ')}`);
  console.log(`  Team:   ${cfg.teamRoles.map((r) => r.id).join(', ')}`);
  if (!cfg.skipInstall) {
    installWorkspaceDependencies(cfg);
  }
  const repoCreated = initializeGitAndGithub(cfg);
  if (cfg.includeSetupScript) {
    console.log(repoCreated ? '\nNext step (configure branch protection & milestones):' : '\nNext step (after pushing to GitHub):');
    console.log(`  cd "${cfg.targetDir}" && ./.github/setup-repo.sh`);
  }
}

main().catch((err) => {
  console.error(`\nError: ${err.message}`);
  process.exit(1);
});
