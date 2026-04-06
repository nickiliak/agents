# Project: Yacht-Management-Software---Aperion (Wrapper Workspace)

Wrapper workspace for https://github.com/nickiliak/Yacht-Management-Software---Aperion.git.
Target repository: `work-code/` (git submodule — read-only by default).

## Workspace Rules

### CRITICAL: Submodule Guard

- **NEVER write to `work-code/` unless the user explicitly instructs you to.**
- All analyses go in `wrapper/outputs/analyses/`
- All improvement proposals go in `wrapper/outputs/improvement-proposals/`
- All patches go in `wrapper/outputs/patches/`
- If you need to demonstrate a code change, produce a patch file — do not modify `work-code/` directly.

### Output Conventions

- Analyses: `wrapper/outputs/analyses/YYYY-MM-DD-<topic>.md`
- Proposals: `wrapper/outputs/improvement-proposals/YYYY-MM-DD-<topic>.md`
- Patches: `wrapper/outputs/patches/YYYY-MM-DD-<topic>.patch`

### Applying Changes to work-code/

- Proposed changes go to `wrapper/outputs/patches/` first for review
- Once approved, the user explicitly tells Claude to apply the patch
- You can then commit and push from inside `work-code/` on the user's instruction
- When committing to `work-code/`, follow the work repo's own conventions (branch naming, commit style, PR process)

### Session Start Protocol

- Always read `wrapper/context/` files at session start before doing anything
- The submodule is the source of truth — never duplicate its code into the wrapper
- Check `wrapper/context/known-issues.md` for known problems before investigating bugs

## Detected Tech Stack

- **Primary Language:** TypeScript/TSX (72 files)
- **Framework:** Next.js 16 (App Router) + React 19
- **UI:** Shadcn/UI + Tailwind CSS 4 + Lucide React
- **Database:** Supabase (PostgreSQL), 10 SQL migrations, RLS policies
- **Package Manager:** npm
- **Testing:** None (plugins included for greenfield setup)
- **CI/CD:** None
- **Complexity:** Small (~75 source files)

See `wrapper/context/tech-stack.md` for full details.

## Active Plugins (27)

| Plugin | Category | Why Included |
|---|---|---|
| comprehensive-review | Core | Multi-perspective code analysis |
| conductor | Core | Context-driven development workflows |
| developer-essentials | Core | General development utilities |
| code-refactoring | Core | Code improvement and restructuring |
| git-pr-workflows | Core | Git and PR management |
| debugging-toolkit | Core | Debugging utilities |
| error-debugging | Core | Error diagnosis |
| dependency-management | Core | Dependency analysis and updates |
| code-documentation | Core | Documentation generation |
| workspace-setup | Core | Workspace management |
| javascript-typescript | Language | TypeScript/TSX detected (72 files) |
| frontend-mobile-development | Framework | Next.js 16 + React 19 frontend |
| ui-design | Framework | Shadcn/UI + Tailwind CSS 4 |
| backend-development | Framework | Next.js API routes + Supabase |
| api-scaffolding | Framework | API route patterns |
| full-stack-orchestration | Workflow | Full-stack app detected |
| database-design | Database | Supabase/PostgreSQL |
| database-migrations | Database | 10 SQL migrations |
| database-cloud-optimization | Database | Database optimization |
| security-scanning | Security | Auth/RLS patterns found |
| security-compliance | Security | Payment checkout flows |
| backend-api-security | Security | RLS policies, auth clients |
| frontend-mobile-security | Security | Frontend + security signals |
| data-validation-suite | Quality | Form validation patterns |
| unit-testing | Testing | User-requested (greenfield setup) |
| tdd-workflows | Testing | User-requested (TDD methodology) |
| accessibility-compliance | A11y | User-requested (WCAG requirements) |

## Plugin Routing

| Task | Plugin |
|---|---|
| TypeScript/React component work | javascript-typescript, frontend-mobile-development |
| UI design, Shadcn/Tailwind | ui-design |
| API routes, Supabase services | backend-development, api-scaffolding |
| Database schema, migrations | database-design, database-migrations |
| Security audit, RLS review | security-scanning, backend-api-security |
| Full feature (end-to-end) | full-stack-orchestration |
| Code review | comprehensive-review |
| Refactoring | code-refactoring |
| Set up tests | unit-testing, tdd-workflows |
| Accessibility audit | accessibility-compliance |
| Dependencies | dependency-management |
| Git/PR workflows | git-pr-workflows |
| Debugging | debugging-toolkit, error-debugging |
| Documentation | code-documentation |
| Planning/context | conductor |

## Upstream CLAUDE.md (from work-code/)

The target repository includes its own CLAUDE.md with the following conventions:

### Workflow Protocol
Every task follows: READ `docs/LESSONS.md` → READ `docs/TODO.md` → EXECUTE → UPDATE `docs/PROGRESS.md` → UPDATE `docs/LESSONS.md` → UPDATE `docs/TODO.md`

### Agent Protocols
- **UI_AGENT:** Mobile-first, maritime-safe contrast (WCAG AA), 20px touch targets, navy/slate/emerald/rose palette, Shadcn/UI + Lucide icons, components in `/components/agents/ui`
- **LOGIC_AGENT:** Validate safety check-ins before data sync, no Supabase writes without safety checks, logic in `/lib/agents/logic`, decimal-safe arithmetic for currency
- **DATA_AGENT:** Strict TypeScript interfaces in `/types`, Supabase client in `/lib/agents/data/supabase.ts`, RLS-aware, typed service functions only

### Architecture
```
/app                    - Next.js App Router pages and layouts
/components/ui          - Shadcn/UI primitives
/components/agents/ui   - Custom UI components (presentational only)
/lib/agents/logic       - Business logic, validation, state machines
/lib/agents/data        - Supabase clients, data fetching
/types                  - TypeScript interfaces for all data models
/docs                   - Architecture docs, progress, lessons, backlog
```

### Conventions
- kebab-case files, PascalCase components
- `'use client'` only when client interactivity required
- Prefer Server Components by default
- All forms: loading, error, and success states
- `@/*` maps to `./src/*`
