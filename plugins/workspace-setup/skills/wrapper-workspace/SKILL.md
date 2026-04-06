---
name: wrapper-workspace
description: >-
  Conventions and workflows for the wrapper workspace system. Use when working
  within a project branch, managing outputs, applying patches to work-code/,
  routing tasks to plugins, or onboarding to a wrapped project.
version: 1.0.0
---

# Wrapper Workspace

Guide for working within a wrapper workspace — the branch-per-project system that brings agent plugins to any external codebase via git submodules.

## When to Use This Skill

- Starting a new session in a wrapper workspace
- Deciding where to put analysis outputs or patches
- Applying a proposed change to `work-code/`
- Choosing which plugin/command to use for a task
- Understanding the workspace structure
- Managing context files across sessions

## Core Concepts

### Branch-Per-Project Model

Each target project gets its own branch in the agents fork (e.g., `project/company-app`). To work on multiple projects simultaneously, clone the fork into separate local folders with different branches checked out.

```
~/workspaces/
├── wrapper-projectA/   ← branch: project/company-app
│   └── work-code/      ← submodule → company-app repo
├── wrapper-projectB/   ← branch: project/data-pipeline
│   └── work-code/      ← submodule → data-pipeline repo
```

### Directory Structure

```
wrapper-workspace/
├── CLAUDE.md                          # Project-specific instructions
├── .claude/
│   ├── settings.json                  # Hooks (submodule guard)
│   └── hooks/                         # Hook scripts
├── .claude-plugin/
│   └── marketplace.json               # Trimmed to relevant plugins
├── plugins/                           # Only plugins relevant to this project
├── work-code/                         # Git submodule (target repo)
├── wrapper/
│   ├── outputs/
│   │   ├── analyses/                  # Codebase analysis reports
│   │   ├── improvement-proposals/     # Proposed changes for review
│   │   └── patches/                   # Patch files ready to apply
│   └── context/
│       ├── architecture-notes.md      # Architecture knowledge
│       ├── tech-stack.md              # Detected tech stack details
│       └── known-issues.md            # Known bugs, debt, gotchas
```

### Submodule Guard

A PreToolUse hook warns before any write operation targeting `work-code/`. This is a safety net — the submodule is not read-only, but changes must be deliberate.

**The flow:**
1. Claude proposes a change → writes it as a patch in `wrapper/outputs/patches/`
2. User reviews the patch
3. User explicitly tells Claude to apply it to `work-code/`
4. Claude applies the change, user commits and pushes from `work-code/`

## Output Conventions

### File Naming

All output files use date-prefixed names for chronological ordering:

- `wrapper/outputs/analyses/2025-01-15-auth-flow-review.md`
- `wrapper/outputs/improvement-proposals/2025-01-15-refactor-user-service.md`
- `wrapper/outputs/patches/2025-01-15-fix-null-check.patch`

### Analysis Reports

Structure analyses with:
- **Summary** — key findings in 3-5 bullet points
- **Details** — full analysis organized by topic
- **Recommendations** — actionable next steps, prioritized
- **References** — file paths and line numbers in `work-code/`

### Patch Files

Generate patches using `git diff` format so they can be applied with `git apply`:

```bash
# Generate a patch from staged changes in work-code/
cd work-code && git diff --cached > ../wrapper/outputs/patches/YYYY-MM-DD-description.patch

# Apply a reviewed patch
cd work-code && git apply ../wrapper/outputs/patches/YYYY-MM-DD-description.patch
```

## Context Management

### Session Start

At the beginning of every session:

1. Read `wrapper/context/tech-stack.md` — understand the stack
2. Read `wrapper/context/architecture-notes.md` — understand the design
3. Read `wrapper/context/known-issues.md` — avoid known pitfalls
4. Check `wrapper/outputs/` for recent work — understand what's been done

### Updating Context

After significant discoveries, update the relevant context file:

- New architectural insight → `architecture-notes.md`
- Discovered tech stack detail → `tech-stack.md`
- Found a bug or gotcha → `known-issues.md`

## Plugin Routing

Use the project's `CLAUDE.md` for the specific plugin list, but general guidance:

| Task | Recommended Plugin |
|---|---|
| Full codebase audit | `/comprehensive-review:full-review` |
| Set up project context | `/conductor:setup` |
| Plan a feature | `/conductor:new-track` |
| Implement a feature | `/conductor:implement` |
| Security audit | `/security-scanning:security-hardening` |
| End-to-end feature | `/full-stack-orchestration:full-stack-feature` |
| Code quality review | `/comprehensive-review:pr-enhance` |
| Generate documentation | `/code-documentation:doc-generate` |

## Working with the Target Repo

### Reading Code

Always read from `work-code/` directly. Never copy code into wrapper files — the submodule is the source of truth.

### Committing to work-code/

When the user approves a change:

1. Apply the patch or make the edit inside `work-code/`
2. Follow the target repo's own conventions (from `context/tech-stack.md`):
   - Branch naming
   - Commit message format
   - PR process
3. Commit inside `work-code/`
4. The wrapper repo will automatically track the new submodule pointer

### Keeping the Submodule Updated

```bash
cd work-code && git pull origin main
cd .. && git add work-code && git commit -m "chore: update work-code submodule pointer"
```
