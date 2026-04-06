# Wrapper Workspace Guide

Set up a wrapper workspace to analyze, review, and improve any external codebase using the plugin ecosystem.

## What Is a Wrapper Workspace?

A wrapper workspace wraps an external git repository as a read-only submodule inside this plugin ecosystem. It gives you:

- **All 75 plugins** filtered down to only those relevant to the target project's tech stack
- **A project-specific CLAUDE.md** with workspace rules, tech stack summary, and plugin routing
- **Submodule guard hooks** that prevent accidental writes to the target repo
- **Structured output directories** for analyses, improvement proposals, and patches
- **Context files** documenting the detected tech stack, architecture notes, and known issues

The target repo lives in `work-code/` and is treated as read-only by default. All your work happens in the wrapper layer — analyses, proposals, and patches — until you explicitly choose to apply changes.

## Prerequisites

1. [Claude Code](https://docs.claude.com/en/docs/claude-code/overview) installed
2. This marketplace added:
   ```bash
   /plugin marketplace add wshobson/agents
   ```
3. The `workspace-setup` plugin installed:
   ```bash
   /plugin install workspace-setup@claude-code-workflows
   ```

## Quick Start

Run the setup command with any git repo URL:

```bash
/setup-project https://github.com/org/repo-name.git
```

That's it. The command handles everything automatically:

1. Creates a `project/<repo-name>` branch
2. Adds the repo as a `work-code/` submodule
3. Detects the tech stack (languages, frameworks, databases, CI/CD, testing, infrastructure)
4. Recommends plugins based on detected signals — you confirm or adjust
5. Removes unused plugins (safe — only on the project branch)
6. Generates a project-specific `CLAUDE.md`
7. Creates context files and output directories
8. Installs submodule guard hooks
9. Commits everything

## What Gets Created

After setup completes, your workspace looks like this:

```
agents/                              # (on branch: project/<repo-name>)
├── work-code/                       # Target repo (git submodule, read-only)
│   └── ...                          # The external codebase
├── wrapper/
│   ├── context/
│   │   ├── tech-stack.md            # Detected languages, frameworks, DB, etc.
│   │   ├── architecture-notes.md    # Architecture knowledge (fill in as you go)
│   │   └── known-issues.md          # Bugs, tech debt, gotchas
│   └── outputs/
│       ├── analyses/                # Code reviews, audits, investigations
│       ├── improvement-proposals/   # Proposed changes with rationale
│       └── patches/                 # Patch files ready to apply
├── plugins/                         # Only relevant plugins (trimmed)
├── CLAUDE.md                        # Project-specific workspace rules
├── .claude/
│   ├── hooks/                       # Submodule guard scripts
│   └── settings.json                # Hook configuration
└── .gitmodules                      # Submodule reference
```

## How It Works

### Phase 1: Branch + Submodule

The command creates an isolated branch (`project/<repo-name>`) so the `main` branch with all 75 plugins remains untouched. The target repo is added as a git submodule at `work-code/`.

### Phase 2: Tech Stack Analysis

The command scans `work-code/` to detect:

| Signal | How Detected |
|---|---|
| Languages | File extension counts (`.ts`, `.py`, `.go`, etc.) |
| Package managers | Lock files (`package-lock.json`, `Cargo.lock`, etc.) |
| Frameworks | Dependencies in package files (React, Django, Rails, etc.) |
| Testing | Test directories, config files, test file counts |
| CI/CD | `.github/workflows/`, `.gitlab-ci.yml`, `Jenkinsfile`, etc. |
| Databases | ORM configs, migration directories, connection patterns |
| Infrastructure | `Dockerfile`, `k8s/`, `terraform/`, `serverless.yml`, etc. |
| Security signals | Auth, payment, encryption, compliance keywords in code |
| Existing CLAUDE.md | Upstream conventions integrated into the wrapper |

### Phase 3: Plugin Selection

Based on detected signals, the command recommends a subset of plugins. You'll see a summary like:

```
Based on analysis, I recommend keeping these plugins (27 of 75):

CORE (always included, 10):
  comprehensive-review, conductor, developer-essentials, ...

DETECTED (17):
  javascript-typescript — TypeScript detected (72 files)
  frontend-mobile-development — Next.js frontend detected
  database-design — PostgreSQL with 10 migrations
  ...

REMOVING (48 plugins):
  python-development, systems-programming, ...

Confirm this selection?
```

You can add or remove plugins before confirming.

### Phase 4: Generation

After confirmation, the command:
- Trims `marketplace.json` and deletes unused plugin directories
- Creates `wrapper/` directories with `.gitkeep` files
- Populates `wrapper/context/tech-stack.md` from analysis results
- Generates a project-specific `CLAUDE.md` with workspace rules, plugin routing, and upstream conventions
- Installs submodule guard hooks in `.claude/hooks/`

## Working in the Wrapper

### Reading the Target Repo

`work-code/` is always readable. Claude can analyze, grep, and read any file in the submodule freely.

### Writing Outputs

All outputs follow naming conventions with dates:

```
wrapper/outputs/analyses/2026-04-07-security-audit.md
wrapper/outputs/improvement-proposals/2026-04-07-add-testing.md
wrapper/outputs/patches/2026-04-07-fix-rls-policies.patch
```

### Applying Changes to work-code/

The default workflow is:

1. Claude writes a patch to `wrapper/outputs/patches/`
2. You review the patch
3. You explicitly tell Claude to apply it to `work-code/`
4. Claude commits inside the submodule following the target repo's conventions

The submodule guard hooks will prompt you for confirmation if Claude tries to write directly to `work-code/`.

### Updating Context

As you learn more about the codebase, update the context files:

- **`wrapper/context/architecture-notes.md`** — Document design decisions, module responsibilities, data flow
- **`wrapper/context/known-issues.md`** — Track bugs, tech debt, and gotchas
- **`wrapper/context/tech-stack.md`** — Correct or expand the auto-detected stack info

Claude reads these at session start, so keeping them current improves future analysis quality.

## Example: Yacht Management Software

Here's what a real setup looks like for a Next.js + Supabase maritime charter application:

```bash
/setup-project https://github.com/nickiliak/Yacht-Management-Software---Aperion.git
```

**Detected stack:**
- TypeScript/TSX (72 files), Next.js 16, React 19
- Supabase (PostgreSQL) with 10 SQL migrations and RLS policies
- Shadcn/UI + Tailwind CSS 4
- No testing, no CI/CD, no Docker

**Plugins selected:** 27 of 75 — core set plus `javascript-typescript`, `frontend-mobile-development`, `ui-design`, `database-design`, `database-migrations`, `security-scanning`, `backend-api-security`, and others matching the detected signals.

**Upstream CLAUDE.md integrated:** The target repo's agent protocols (UI_AGENT, LOGIC_AGENT, DATA_AGENT), architecture conventions, and coding standards were pulled into the wrapper's CLAUDE.md.

## Options

| Flag | Description |
|---|---|
| `--branch <name>` | Use a custom branch name instead of `project/<repo-name>` |

## Tips

- **Branch isolation is your safety net.** The project branch only affects plugin selection. Switch to `main` anytime to get back to the full 75-plugin marketplace.
- **Start with `/full-review`** after setup to get an initial audit of the codebase.
- **Use `/setup`** (from the conductor plugin) to establish deeper project context with product vision and workflow rules.
- **Keep context files updated.** The more Claude knows about architecture and known issues, the better its analyses will be.
- **Patches before direct edits.** The patch workflow exists so you can review changes before they touch the target repo. Use it.

## Related

- [Plugin Reference](plugins.md) — Complete catalog of all 75 plugins
- [Usage Guide](usage.md) — Commands, workflows, and best practices
- [Architecture](architecture.md) — Design principles and patterns
