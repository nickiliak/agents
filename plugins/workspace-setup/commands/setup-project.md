---
description: "Initialize a wrapper workspace for an external repository. Creates project branch, adds submodule, detects tech stack, selects relevant plugins, generates CLAUDE.md, and installs hooks."
argument-hint: "<git-repo-url> [--branch <name>]"
---

# Setup Project

Initialize a wrapper workspace for analyzing and improving an external codebase. This command automates the full setup: branch creation, submodule, tech stack detection, plugin selection, and hook installation.

## Pre-flight Checks

1. Verify the user provided a git repo URL as `$ARGUMENTS`
   - Extract repo name from URL: strip `.git` suffix, take last path segment (e.g., `https://github.com/org/my-app.git` → `my-app`)
   - If `--branch <name>` is provided, use that as the branch name instead of auto-generating

2. Check current git state:
   - Ensure working directory is clean (`git status --porcelain` should be empty or only untracked)
   - Confirm we are in the agents/wrapper repo (check for `.claude-plugin/marketplace.json`)

3. Check if `work-code/` already exists:
   - If yes: Ask user whether to reinitialize (destructive) or abort

## Phase 1: Branch + Submodule

1. Determine branch name: `project/<repo-name>` (or user-specified `--branch` value)

2. Create and checkout the project branch:
   ```bash
   git checkout -b project/<repo-name>
   ```

3. Add the target repo as a git submodule:
   ```bash
   git submodule add <git-repo-url> work-code
   git submodule update --init --recursive
   ```

4. Verify `work-code/` exists and contains files. If submodule fails, report the error and abort.

**Report to user:**
```
✓ Branch: project/<repo-name>
✓ Submodule: work-code/ → <git-repo-url>
Scanning repository...
```

## Phase 2: Analyze Submodule

Perform a comprehensive scan of `work-code/` to detect the tech stack. Use Glob and Grep tools — do NOT execute arbitrary commands inside the submodule.

### 2.1 Language Detection

Glob for file extensions and count files per type. Focus on source files, ignore `node_modules/`, `vendor/`, `.git/`, `dist/`, `build/`, `__pycache__/`, `venv/`, `.venv/`.

| Extensions | Language |
|---|---|
| `.py` | Python |
| `.js`, `.mjs`, `.cjs` | JavaScript |
| `.ts`, `.tsx` | TypeScript |
| `.jsx` | React JSX |
| `.go` | Go |
| `.rs` | Rust |
| `.java` | Java |
| `.kt`, `.kts` | Kotlin |
| `.scala` | Scala |
| `.cs` | C# |
| `.fs` | F# |
| `.rb` | Ruby |
| `.php` | PHP |
| `.swift` | Swift |
| `.dart` | Dart |
| `.jl` | Julia |
| `.c`, `.h` | C |
| `.cpp`, `.hpp`, `.cc` | C++ |
| `.sh`, `.bash`, `.zsh` | Shell |

Record: primary language (most files), secondary languages, file counts per language.

### 2.2 Package Manager Detection

Check for these files in `work-code/` root (and common subdirectories):

| File | Package Manager | Ecosystem |
|---|---|---|
| `package.json` | npm/yarn/pnpm | Node.js |
| `pnpm-lock.yaml` | pnpm | Node.js |
| `yarn.lock` | yarn | Node.js |
| `package-lock.json` | npm | Node.js |
| `pyproject.toml` | uv/poetry/pip | Python |
| `requirements.txt` | pip | Python |
| `Pipfile` | pipenv | Python |
| `go.mod` | go modules | Go |
| `Cargo.toml` | cargo | Rust |
| `pom.xml` | Maven | Java |
| `build.gradle`, `build.gradle.kts` | Gradle | Java/Kotlin |
| `Gemfile` | bundler | Ruby |
| `composer.json` | composer | PHP |
| `*.csproj`, `*.sln` | dotnet | C#/.NET |
| `Package.swift` | SPM | Swift |
| `pubspec.yaml` | pub | Dart/Flutter |
| `mix.exs` | mix | Elixir |

Read the detected package files to extract dependency names for framework detection.

### 2.3 Framework Detection

Search dependency lists (from package files) for known framework names:

**Frontend:**
- react, next, vue, nuxt, angular, svelte, sveltekit, solid-js, remix, gatsby, astro

**Backend (Node.js):**
- express, fastify, nestjs, koa, hono, adonis

**Backend (Python):**
- django, flask, fastapi, starlette, tornado, sanic

**Backend (Go):**
- gin, echo, fiber, chi, gorilla

**Backend (Java/Kotlin):**
- spring-boot, quarkus, micronaut, ktor

**Backend (Rust):**
- actix-web, axum, rocket, warp

**Backend (Ruby):**
- rails, sinatra, hanami

**Backend (C#):**
- Check for `<Project Sdk="Microsoft.NET.Sdk.Web"` in .csproj files

**Mobile:**
- react-native, expo, flutter, ionic, capacitor

### 2.4 Testing Detection

- Glob for test directories: `test/`, `tests/`, `__tests__/`, `spec/`, `e2e/`, `cypress/`
- Glob for test config: `jest.config.*`, `vitest.config.*`, `pytest.ini`, `conftest.py`, `phpunit.xml`, `.rspec`, `playwright.config.*`
- Count test files (files matching `*test*`, `*spec*`)
- Note test frameworks detected

### 2.5 CI/CD Detection

- `.github/workflows/*.yml` → GitHub Actions
- `.gitlab-ci.yml` → GitLab CI
- `Jenkinsfile` → Jenkins
- `.circleci/` → CircleCI
- `azure-pipelines.yml` → Azure DevOps
- `.travis.yml` → Travis CI
- `bitbucket-pipelines.yml` → Bitbucket

### 2.6 Database Detection

- `prisma/schema.prisma` → Prisma
- `alembic/`, `alembic.ini` → Alembic (SQLAlchemy)
- `knexfile.*` → Knex.js
- `ormconfig.*`, `typeorm` in dependencies → TypeORM
- `sequelize` in dependencies → Sequelize
- `diesel.toml` → Diesel (Rust)
- `db/migrate/` → Rails migrations
- `drizzle.config.*` → Drizzle ORM
- Grep for database URLs/connection strings (PostgreSQL, MySQL, MongoDB, Redis, SQLite patterns)

### 2.7 Infrastructure Detection

- `Dockerfile` → Docker
- `docker-compose.yml` or `docker-compose.yaml` → Docker Compose
- `terraform/` or `*.tf` → Terraform
- `k8s/`, `kubernetes/`, or `**/deployment.yaml` → Kubernetes
- `helm/` or `Chart.yaml` → Helm
- `serverless.yml` or `serverless.ts` → Serverless Framework
- `cdk.json` → AWS CDK
- `pulumi.*` → Pulumi

### 2.8 Existing CLAUDE.md

Check if `work-code/CLAUDE.md` exists. If it does:

1. Read it in full
2. Extract useful signal:
   - Coding conventions and forbidden patterns
   - Architecture decisions
   - Preferred libraries and tools
   - Team-specific rules
   - Build commands (`npm run build`, `make`, etc.)
   - Test commands (`npm test`, `pytest`, etc.)
   - Deployment instructions
3. Store the extracted signal for integration into the wrapper CLAUDE.md
4. **Never modify or delete `work-code/CLAUDE.md`**

### 2.9 Complexity Heuristic

- Count total source files (excluding `node_modules/`, `vendor/`, etc.)
- Estimate total lines of code (count lines in a sample of files, extrapolate)
- Count top-level directories
- Classify: Small (<100 files), Medium (100-1000), Large (1000-10000), Very Large (>10000)

**Report to user:**
```
Analysis complete:
  Primary language: TypeScript (342 files)
  Secondary: Python (28 files)
  Framework: Next.js (frontend), FastAPI (backend)
  Database: PostgreSQL (Prisma)
  Testing: Jest (47 test files), Pytest (12 test files)
  CI/CD: GitHub Actions
  Infrastructure: Docker, Kubernetes
  Complexity: Medium (814 source files)
  Existing CLAUDE.md: Found (integrated)
```

## Phase 3: Plugin Selection

Consult the plugin category map at `$CLAUDE_PLUGIN_ROOT/skills/wrapper-workspace/references/plugin-category-map.md` for the full mapping table.

### 3.1 Build the Keep List

Start with the **core set** (always kept):
- comprehensive-review
- conductor
- developer-essentials
- code-refactoring
- git-pr-workflows
- debugging-toolkit
- error-debugging
- dependency-management
- code-documentation
- workspace-setup

Then add plugins based on detected signals, following the category map.

### 3.2 Present Selection to User

Display the proposed plugin list and ask for confirmation:

```
Based on analysis, I recommend keeping these plugins (N of 75):

CORE (always included):
  ✓ comprehensive-review — Multi-perspective code analysis
  ✓ conductor — Context-driven development workflows
  ✓ developer-essentials — General development utilities
  ✓ code-refactoring — Code improvement
  ✓ git-pr-workflows — Git and PR management
  ✓ debugging-toolkit — Debugging utilities
  ✓ error-debugging — Error diagnosis
  ✓ dependency-management — Dependency analysis
  ✓ code-documentation — Documentation generation
  ✓ workspace-setup — This workspace system

DETECTED:
  ✓ javascript-typescript — JS/TS detected (342 files)
  ✓ python-development — Python detected (28 files)
  ✓ frontend-mobile-development — Next.js frontend detected
  ✓ backend-development — FastAPI backend detected
  ✓ api-scaffolding — Backend API detected
  ✓ database-design — PostgreSQL/Prisma detected
  ✓ database-migrations — Prisma migrations detected
  ✓ unit-testing — Jest + Pytest detected
  ✓ tdd-workflows — Test infrastructure detected
  ✓ security-scanning — Auth patterns detected
  ✓ full-stack-orchestration — Full-stack project detected
  ✓ cicd-automation — GitHub Actions detected
  ✓ cloud-infrastructure — Docker + K8s detected
  ✓ kubernetes-operations — Kubernetes detected

REMOVING (53 plugins):
  ✗ accessibility-compliance, agent-orchestration, agent-teams, ...

Confirm this selection? (yes / add <plugin-name> / remove <plugin-name> / show all)
```

Wait for user confirmation. Allow them to add or remove plugins from the list.

## Phase 4: Trim Marketplace + Delete Unused Plugins

Once the user confirms:

1. Read `.claude-plugin/marketplace.json`
2. Filter the `plugins` array to only include plugins in the keep list
3. Update `metadata.description` to reflect the new plugin count
4. Write the trimmed marketplace.json back
5. Delete the `plugins/<name>/` directories for all removed plugins:
   ```bash
   rm -rf plugins/<removed-plugin-name>
   ```
6. Verify the remaining plugin directories exist and match the marketplace entries

**IMPORTANT:** This is safe because we are on a dedicated project branch. The `main` branch retains all 75 plugins.

## Phase 5: Create Wrapper Directories

Create the wrapper directory structure with initial content:

```bash
mkdir -p wrapper/outputs/analyses wrapper/outputs/improvement-proposals wrapper/outputs/patches wrapper/context
```

Create `.gitkeep` files in empty output directories:
- `wrapper/outputs/analyses/.gitkeep`
- `wrapper/outputs/improvement-proposals/.gitkeep`
- `wrapper/outputs/patches/.gitkeep`

Generate context files from templates at `$CLAUDE_PLUGIN_ROOT/templates/`:

1. **`wrapper/context/tech-stack.md`** — Populate from the `tech-stack.md.template` using Phase 2 findings:
   - Fill in `{{LANGUAGES}}` with detected languages and file counts
   - Fill in `{{PACKAGE_MANAGERS}}` with detected package managers
   - Fill in `{{FRAMEWORKS}}` with detected frameworks
   - Fill in `{{TESTING}}` with test framework info and file counts
   - Fill in `{{CICD}}` with CI/CD platform info
   - Fill in `{{DATABASE}}` with database/ORM info
   - Fill in `{{INFRASTRUCTURE}}` with Docker/K8s/cloud info
   - Fill in `{{COMPLEXITY}}` with size classification and file counts
   - Fill in `{{BUILD_COMMANDS}}` with build/test/run commands found in CLAUDE.md, package.json scripts, Makefile targets, etc.
   - Fill in `{{PROJECT_NAME}}` and `{{DATE}}` with repo name and current date

2. **`wrapper/context/architecture-notes.md`** — Use `architecture-notes.md.template`, fill in `{{PROJECT_NAME}}`

3. **`wrapper/context/known-issues.md`** — Use `known-issues.md.template`, fill in `{{PROJECT_NAME}}`

## Phase 6: Generate CLAUDE.md

Replace the root `CLAUDE.md` with a project-specific version using `CLAUDE.md.template`:

1. Fill in `{{PROJECT_NAME}}` — the repo name
2. Fill in `{{REPO_URL}}` — the git URL provided by user
3. Fill in `{{TECH_STACK_SUMMARY}}` — a concise 5-10 line summary of the detected stack:
   ```
   - **Languages:** TypeScript (primary), Python (secondary)
   - **Frontend:** Next.js
   - **Backend:** FastAPI
   - **Database:** PostgreSQL via Prisma
   - **Testing:** Jest, Pytest
   - **CI/CD:** GitHub Actions
   - **Infrastructure:** Docker, Kubernetes
   ```
4. Fill in `{{PLUGIN_COUNT}}` — number of kept plugins
5. Fill in `{{PLUGIN_LIST}}` — table of active plugins with categories:
   ```
   | Plugin | Category | Description |
   |---|---|---|
   | comprehensive-review | quality | Multi-perspective code analysis |
   | conductor | workflows | Context-driven development |
   | ... | ... | ... |
   ```
6. Fill in `{{PLUGIN_ROUTING}}` — guidance on which plugin to use for common tasks:
   ```
   | Task | Command |
   |---|---|
   | Full codebase audit | /comprehensive-review:full-review work-code/ |
   | Set up project context | /conductor:setup |
   | Plan a feature | /conductor:new-track "feature name" |
   | Implement planned feature | /conductor:implement |
   | Security audit | /security-scanning:security-hardening |
   | Generate docs | /code-documentation:doc-generate |
   ```
7. Fill in `{{UPSTREAM_SECTION}}`:
   - If `work-code/CLAUDE.md` was found:
     ```markdown
     ## Upstream Project Conventions
     
     > Sourced from work-code/CLAUDE.md
     
     <contents of work-code/CLAUDE.md, indented or quoted>
     ```
   - If not found:
     ```markdown
     ## Upstream Project Conventions
     
     No CLAUDE.md found in target repository. Conventions will be discovered during analysis.
     ```

## Phase 7: Install Hooks

### 7.1 Create Hook Scripts

Copy hook scripts from `$CLAUDE_PLUGIN_ROOT/templates/hooks/` to `.claude/hooks/`:

```bash
mkdir -p .claude/hooks
cp $CLAUDE_PLUGIN_ROOT/templates/hooks/submodule-guard.js .claude/hooks/
cp $CLAUDE_PLUGIN_ROOT/templates/hooks/submodule-guard-bash.js .claude/hooks/
```

### 7.2 Create Settings

Create `.claude/settings.json` with hook configuration:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit",
        "command": "node .claude/hooks/submodule-guard.js"
      },
      {
        "matcher": "Bash",
        "command": "node .claude/hooks/submodule-guard-bash.js"
      }
    ]
  }
}
```

**Note:** If `.claude/settings.json` already exists, merge the hooks configuration into it rather than overwriting.

### 7.3 Install Plugin Commands

Claude Code reads slash commands from `.claude/commands/`. Commands in subdirectories are namespaced: `.claude/commands/conductor/setup.md` → `/conductor:setup`.

For each selected plugin that has a `commands/` directory, copy its commands into `.claude/commands/<plugin-name>/`:

```bash
# For each plugin in the keep list (except workspace-setup):
mkdir -p .claude/commands/<plugin-name>
cp plugins/<plugin-name>/commands/*.md .claude/commands/<plugin-name>/
```

**Exception:** `workspace-setup` commands are already installed directly in `.claude/commands/` (without subdirectory) as workspace-level commands — do not create a subdirectory for them.

After this step, all plugin commands are available as `/plugin-name:command-name` in Claude Code (e.g., `/conductor:setup`, `/comprehensive-review:full-review work-code/`).

Track how many command files were installed (count of `.md` files copied across all plugins) and report in the Completion summary.

### 7.4 Install Plugin Agents

Claude Code reads sub-agents from `.claude/agents/`. For each selected plugin that has an `agents/` directory, copy agent `.md` files into `.claude/agents/` **prefixed with the plugin name** to avoid collisions:

```bash
mkdir -p .claude/agents
# For each plugin in the keep list:
for agent_file in plugins/<plugin-name>/agents/*.md; do
    cp "$agent_file" ".claude/agents/<plugin-name>-$(basename $agent_file)"
done
```

**Naming convention:** `<plugin-name>-<agent-name>.md`
- Example: `plugins/conductor/agents/track-planner.md` → `.claude/agents/conductor-track-planner.md`
- The prefix prevents name collisions when multiple plugins define agents with common names (e.g., `reviewer.md`)

**Exception:** `workspace-setup` agents (if any) should follow the same prefix convention for consistency.

Track how many agent files were installed (count of `.md` files copied across all plugins) and report in the Completion summary.

## Phase 8: Initial Commit

Stage all changes and commit:

```bash
git add -A
git commit -m "chore: initialize wrapper workspace for <repo-name>

- Added work-code/ submodule pointing to <git-repo-url>
- Selected <N> of 75 plugins based on detected tech stack
- Generated project CLAUDE.md with workspace rules
- Created wrapper/context/ with initial tech stack analysis
- Installed submodule guard hooks
- Linked <M> plugin commands to .claude/commands/
- Linked <K> plugin agents to .claude/agents/"
```

## Completion

Display a summary to the user:

```
Wrapper workspace initialized!

Branch: project/<repo-name>
Submodule: work-code/ → <git-repo-url>
Plugins: <N> of 75 selected
Tech Stack: <primary-language>, <framework>, <database>

Created:
  ✓ CLAUDE.md (project-specific workspace rules)
  ✓ wrapper/context/tech-stack.md
  ✓ wrapper/context/architecture-notes.md
  ✓ wrapper/context/known-issues.md
  ✓ wrapper/outputs/ (analyses, proposals, patches)
  ✓ .claude/hooks/ (submodule guard)
  ✓ .claude/settings.json (hook configuration)
  ✓ .claude/commands/<plugin-name>/ (M commands installed)
  ✓ .claude/agents/ (K agents installed)

Available commands (examples — actual list depends on selected plugins):
  /conductor:setup          — establish project context
  /conductor:new-track      — plan a new feature
  /conductor:implement      — implement planned feature
  /comprehensive-review:full-review work-code/  — full codebase audit
  /comprehensive-review:pr-enhance  — PR code review

Next steps:
  1. Review CLAUDE.md and wrapper/context/tech-stack.md
  2. Run /conductor:setup to establish project context
  3. Run /comprehensive-review:full-review work-code/ for initial audit
  4. Use /conductor:new-track to plan your first feature or improvement
```

## Error Handling

- **Invalid URL:** Report error, ask user to provide a valid git URL
- **Submodule add fails:** Report git error, suggest checking URL and credentials
- **Branch already exists:** Ask user to choose: switch to existing, create with different name, or abort
- **Dirty working directory:** Ask user to commit or stash changes first
- **No source files detected:** Warn that the repo appears empty, ask if they want to continue
