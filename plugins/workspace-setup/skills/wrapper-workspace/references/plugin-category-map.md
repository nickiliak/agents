# Plugin Category Map

Signal-to-plugin mapping used by `/setup-project` to select relevant plugins for a target repository.

## Core Set (Always Kept)

These plugins are included in every wrapper workspace regardless of detected signals:

| Plugin | Reason |
|---|---|
| comprehensive-review | Multi-perspective code analysis |
| conductor | Context-driven development workflows |
| developer-essentials | General development utilities |
| code-refactoring | Code improvement and restructuring |
| git-pr-workflows | Git and PR management |
| debugging-toolkit | Debugging utilities |
| error-debugging | Error diagnosis |
| dependency-management | Dependency analysis and updates |
| code-documentation | Documentation generation |
| workspace-setup | This plugin (self-referential) |

## Signal-Based Selection

### Language Detection

Detect by globbing for file extensions and counting files per type.

| File Extensions | Signal | Plugin |
|---|---|---|
| `.py` | Python | python-development |
| `.js`, `.ts`, `.jsx`, `.tsx`, `.mjs` | JavaScript/TypeScript | javascript-typescript |
| `.go` | Go | systems-programming |
| `.rs` | Rust | systems-programming |
| `.c`, `.cpp`, `.h`, `.hpp` | C/C++ | systems-programming |
| `.java`, `.kt`, `.scala` | JVM | jvm-languages |
| `.cs`, `.fs` | .NET | dotnet-contribution |
| `.rb` | Ruby | (no dedicated plugin) |
| `.php` | PHP | (no dedicated plugin) |
| `.sh`, `.bash`, `.zsh` | Shell | shell-scripting |
| `.jl` | Julia | julia-development |
| `.swift` | Swift | multi-platform-apps |
| `.dart` | Dart/Flutter | multi-platform-apps |

### Framework Detection

Parse package manager files for known framework names.

| Framework Keywords | Signal | Plugins |
|---|---|---|
| react, next, vue, nuxt, angular, svelte, solid | Frontend framework | frontend-mobile-development, ui-design |
| react-native, expo, flutter, ionic, capacitor | Mobile framework | frontend-mobile-development, multi-platform-apps |
| express, fastify, nestjs, koa, hono | Node.js backend | backend-development, api-scaffolding, api-testing-observability |
| django, flask, fastapi, starlette | Python backend | backend-development, api-scaffolding, api-testing-observability |
| gin, echo, fiber, chi | Go backend | backend-development, api-scaffolding |
| spring, quarkus, micronaut | Java backend | backend-development, api-scaffolding |
| rails, sinatra | Ruby backend | backend-development |
| aspnet, blazor | .NET backend | backend-development |
| actix, axum, rocket | Rust backend | backend-development |

### Infrastructure Detection

Check for config files and directories.

| Indicator | Signal | Plugins |
|---|---|---|
| `Dockerfile`, `docker-compose.yml` | Docker | cloud-infrastructure, cicd-automation |
| `k8s/`, `helm/`, kubernetes manifests | Kubernetes | kubernetes-operations, cloud-infrastructure |
| `terraform/`, `*.tf` | Terraform | cloud-infrastructure |
| `.github/workflows/`, `.gitlab-ci.yml`, `Jenkinsfile` | CI/CD | cicd-automation |
| `serverless.yml`, AWS SAM templates | Serverless | cloud-infrastructure |

### Database Detection

Check for ORM configs, migration directories, connection strings.

| Indicator | Signal | Plugins |
|---|---|---|
| `prisma/`, `schema.prisma` | Prisma | database-design, database-migrations |
| `alembic/`, `alembic.ini` | Alembic | database-design, database-migrations |
| `migrations/`, `db/migrate/` | Generic migrations | database-design, database-migrations |
| `knexfile`, sequelize config, typeorm config | Node.js ORM | database-design, database-migrations |
| `diesel.toml` | Diesel (Rust) | database-design, database-migrations |
| Any database detected | — | database-cloud-optimization |

### Testing Detection

Check for test directories and config files.

| Indicator | Signal | Plugins |
|---|---|---|
| `test/`, `tests/`, `__tests__/`, `spec/` | Test directory | unit-testing, tdd-workflows |
| `jest.config.*`, `vitest.config.*`, `pytest.ini`, `conftest.py` | Test config | unit-testing, tdd-workflows |
| `cypress/`, `playwright.config.*`, `e2e/` | E2E tests | performance-testing-review |

### Security-Sensitive Detection

Grep for keywords suggesting security-critical code.

| Indicator | Signal | Plugins |
|---|---|---|
| auth, authentication, authorization, oauth, jwt, session | Auth code | security-scanning, security-compliance, backend-api-security |
| payment, stripe, billing, checkout, credit card | Payment processing | security-scanning, security-compliance, payment-processing |
| encrypt, decrypt, hash, bcrypt, argon, crypto | Cryptography | security-scanning, security-compliance |
| PII, GDPR, HIPAA, compliance | Compliance keywords | security-scanning, security-compliance |
| Frontend + any security signal | Frontend security | frontend-mobile-security |

### ML/AI Detection

| Indicator | Signal | Plugins |
|---|---|---|
| pytorch, tensorflow, keras, scikit-learn, transformers | ML libraries | machine-learning-ops |
| langchain, llamaindex, openai, anthropic, claude | LLM/AI | llm-application-dev |
| model training, inference, embeddings | ML keywords | machine-learning-ops |

### Full-Stack Detection

| Condition | Plugins |
|---|---|
| Frontend framework + Backend framework + Database | full-stack-orchestration |
| Performance config files or load testing tools | application-performance, performance-testing-review |

## Plugins Never Auto-Selected

These plugins are too specialized and should only be included if the user explicitly requests them:

- accessibility-compliance
- blockchain-web3
- business-analytics
- content-marketing
- customer-sales-automation
- game-development
- hr-legal-compliance
- meigen-ai-design
- quantitative-trading
- reverse-engineering
- seo-analysis-monitoring
- seo-content-creation
- seo-technical-optimization
- startup-business-analyst
- arm-cortex-microcontrollers
- functional-programming
