<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

This file provides guidance to coding agents when working with code in this repository.

## Project Overview

La Coop de la médiation numérique is a digital mediation platform for professionals, built for ANCT (Agence Nationale de la Cohésion des Territoires). It uses the French government's design system (DSFR) and is a single pnpm package: a Next.js application at the root of the repository.

## Common Commands

### Development

```bash
pnpm docker:start          # Start PostgreSQL and MailDev containers
pnpm db:init                # Generate Prisma client and run migrations
pnpm dev                    # Start web app at http://localhost:3000
pnpm storybook              # Start Storybook at http://localhost:6006
pnpm fixtures:load          # Load test data
```

### Linting & Type Checking

```bash
pnpm lint:fix && pnpm tsc   # Lint fix + type check (preferred)
pnpm lint                   # Everything the CI Lint check runs but tsc: Biome, OpenAPI spec up to date, API, structure, imports, ADRs, dead code (knip), migrations that would write to `main`
pnpm lint:structure         # Structure of src and e2e (folders, file names, categories), checked by alint against .alint.yml
pnpm lint:imports           # What each zone may import (cycles, app, features, libraries…), checked by dependency-cruiser against .dependency-cruiser.cjs (rules) and .dependency-cruiser/*.json (admitted imports, by target)
pnpm lint:imports:tables    # Rebuild .dependency-cruiser/*.json from the imports still refused, dropping stale lines; fails on any refusal no table covers
pnpm lint:workflows         # GitHub workflows and actions: actionlint (syntax, expressions, shellcheck) then zizmor (security, .github/zizmor.yml), from their pinned Docker images; needs Docker, so it stays out of pnpm lint and runs in the CI Workflows check
pnpm tsc                    # TypeScript check only (src, e2e, Storybook)
```

Git hooks run the same checks locally: pre-commit formats staged files with Biome, checks imports with dependency-cruiser when code is staged (about 14 s), the structure with alint, lints changed ADRs and scans for secrets with gitleaks; pre-push refuses merge commits (`pnpm lint:historique`), then runs `pnpm lint` and `pnpm tsc` in parallel (about 12 s, set by dependency-cruiser).

### Testing

```bash
pnpm test                                        # Unit tests
pnpm test path/to/file.spec.ts                   # Single unit test file (no `--`: Vitest ignores what follows it)
pnpm test:integration                            # Integration tests: hit DATABASE_URL, run them on a throwaway database
pnpm test:integration path/to/file.integration.ts  # Single integration test
pnpm test:cucumber                               # BDD scenarios: same database caveat as integration tests
pnpm test:stories                                # Renders every Storybook story in Chromium and runs its play function; an accessibility violation found by axe fails the story, as do a poor contrast in dark theme, a horizontal overflow at 320 px (with and without wider text spacing), text clipped by wider spacing, text outside any paragraph, list or heading, a table without name, and a tab stop without accessible name, role or complete focus outline (`.storybook/accessibilite.setup.ts`), and invalid HTML found by the W3C validator (needs Java) fails the run
pnpm test:stories:captures                       # Same without the interaction stories, and compares screenshots with captures/ (git-ignored; add --update to rewrite them)
pnpm test:stories:safari                         # Same in WebKit, Safari's engine, without the interaction stories nor the HTML validation, which no browser changes (needs `pnpm exec playwright install webkit`); the CI splits it with `--shard`, in Playwright's image, where WebKit is already installed
pnpm test:interactions                           # Plays only the stories tagged `interaction`, which test a page or a slot by using it; add --coverage to measure them
pnpm test:mutation                               # Mutation testing (Stryker) of the pure code that has a .spec.ts next to it, with the unit tests only; MUTATION_FICHIERS (one path per line) restricts it to those files, as the CI does with the files a branch changes, and then fails under 90 %; `--incremental` reuses the results stored in `reports/stryker-incremental.json` and only reruns the mutants whose code or covering tests changed
pnpm test:e2e                                    # E2E tests with Cypress, interactive
pnpm cy run                                      # E2E tests with Cypress, headless
pnpm test:image                                  # Builds the image of docker/web with testcontainers, starts it and checks its health route and jobs runner; needs Docker and `pnpm build && pnpm build:jobs` first
pnpm test:storybook-publie                       # Opens every story of storybook-static/ (`pnpm build-storybook` first) with Playwright, except the interaction stories, and fails on a render error, an exception or a failed accessibility report
```

The CI mutates incrementally. On every push to `main`, `.github/workflows/mutation.yml` mutates all the tested pure code from the previous reference and saves the result in the GitHub Actions cache (`mutation-reference-*`); Stryker does not see changes outside mutated and test files, so the reference is keyed by `pnpm-lock.yaml` and the Stryker configuration (a dependency upgrade starts from scratch), and every Monday a complete pass rebuilds it for helpers; complete and incremental passes have separate concurrency groups, so a push never replaces a pending complete pass. On a branch, the Mutation test job restores the latest reference, keeps only the files the branch mutates, so that the 90 % threshold judges them alone, and reruns only what changed; without a reference, it mutates those files entirely.

E2E tests need the web server running with `IS_E2E=true` (`IS_E2E=true pnpm dev`): it replaces the Recherche d'entreprises API with a reproducible double (`src/configuration/recherche-entreprises`), because sign-up resolves the user's SIRET to find their employer and the real API returns nothing when it is slow or down, replaces the Base Adresse Nationale the same way (`src/configuration/ban`), both the geocoding that gives a new employer its address and the precise geocoding that turns it into a place of activity, because the real service is sometimes slow or refuses a shared CI address, and it turns ProConnect sign-in on whatever the deployment. The sign-in test also needs the simulated ProConnect server (`e2e/proconnect-simule/serveur.ts`) and the matching `NEXT_PUBLIC_PROCONNECT_*` variables; `.github/workflows/ci.yml` shows the full setup.

Rules that keep E2E tests stable:

- After a click that changes page, wait for the new address (`cy.appUrlShouldBe`, or `cy.location('pathname').should(…)`) before any assertion on the page: on a loaded runner the old page stays displayed for several seconds, and its elements answer in place of the new page's.
- Look for a link or a button inside its landmark (`cy.findByRole('navigation', { name }).within(…)`, breadcrumb, list), not in the whole page: the header, the side menu and the breadcrumb carry the same labels.
- Interact once the DSFR has started (`cy.dsfrShouldBeStarted()`), and a modal once it is bound (`cy.dsfrModalsShouldBeBound()`): before that, a click on a DSFR control does nothing.
- On a branch, the Burn-in E2E job plays five times, without retry (`@cypress/grep`, `burn=5`), the E2E tests the branch changes or whose imports it changes (`.github/scripts/tests-e2e-touches.sh`, with dependency-cruiser): an unstable test fails there before reaching `main`.

### Documentation

```bash
pnpm docs:build             # Collect ADRs, executable specs, import graphs and tables, reports, then build the Starlight site in docs/site/dist
pnpm docs:dev               # Same collection, then the Starlight dev server
pnpm docs:collect           # Only regenerate the site content (git-ignored) from the repository
```

The site is published on GitHub Pages by the CI workflow on every push to `main`, once unit, integration and Cucumber tests passed; import graphs need Graphviz (`dot`). The collection also writes the infrastructure page when `tofu` and `terraform-docs` are installed, the bundles page when `pnpm with-env next analyze --output` has run, and copies Storybook when `pnpm build-storybook` has run; without them it skips these pages. Links are absolute, prefixed with `BASE` (the GitHub Pages base path, empty locally), so that `starlight-links-validator` checks them: a broken internal link fails the build.

### Coverage

```bash
pnpm test:cucumber:coverage   # Cucumber under the Node inspector: raw V8 coverage with the executed code in coverage-cucumber/v8
pnpm coverage:cucumber        # Convert it with ast-v8-to-istanbul, the remapping Vitest uses, to coverage-cucumber/lcov.info
pnpm coverage:merge <lcov…>   # Merge lcov files (lcov) and build the per-file HTML report (genhtml) in coverage-total/rapport
pnpm coverage:badge           # Write the badge into the report and print the totals as Markdown
pnpm coverage:exceptions      # After the unit coverage run, drop from scripts/couverture/en-dessous-du-seuil.json the presenters, validations and transfers back to 100 %; fails on one below 100 % the table does not list
```

The unit run in the CI (`vitest.domaine.config.ts`) enforces 100 % per file on `domain/`, `ui/presenters/` and `action/**/*.{validation,transfer}.ts`, except the files that table lists, and global thresholds just under today's unit coverage.

Coverage is measured the same way by Vitest and Cucumber, so their line counts can be added; the CI merges the four lcov files (unit, integration, Cucumber, interaction) and publishes the report and the README badge with the documentation.

### Database

```bash
pnpm prisma:generate-migration migration_name   # Create new migration
pnpm docker:reset                               # Reset database and reinitialize
```

### Jobs

```bash
pnpm jobs:run <job-name> '<payload>'  # Execute a background job, through the same entry point as production
```

## Architecture

Architecture decisions and their rationale are recorded in `docs/decisions/`; the normative rules, with stable IDs, are in `.claude/conventions/feature-architecture.md`.

### Repository Structure

- **src**: the Next.js full-stack application (App Router, React Server Components), imported through the `@/` alias
- **prisma**: Prisma schemas and migrations
- **e2e**: Cypress tooling (support files, tasks, fixtures, simulated ProConnect, timings); `cypress.config.ts` sits at the root. `e2e/accessibilite.e2e.ts` and `e2e/accessibilite-mediateur.e2e.ts`, two files so that the CI containers share them, check every page at 1280 px then at 320 px wide (`e2e/support/accessibilite.ts`): WCAG 2.1 A and AA rules of axe through `cypress-axe`, single `h1` and `main`, no heading gap, named navigations, explicit landmark roles, skip links, named tables and `th` with `scope`, no bare text, and at 320 px no horizontal scrolling, with and without wider text spacing, outside tables and code blocks. Fix the page; only a rendering by a third party is left out, with its reason. Pages of the site map are added by themselves, the others in `e2e/support/pages-controlees.ts`; a route missing from both fails the run. Journeys across several pages live in `e2e/*.e2e.ts`, tests of a single page or route next to it in `src/app` as `page.test.ts` or `route.test.ts`; components are tested in their stories
- **.storybook**: Storybook configuration; stories live next to their components in `src`
- **infrastructure**: Infrastructure as code (HCL / OpenTofu for Scaleway)
- **docker**: images of the application and of PostgreSQL
- **docs**: ADRs in `docs/decisions` and the Starlight configuration (`astro.config.mjs`, `content.config.mjs`, `documentation.css`); `docs/site` is entirely generated by `scripts/collecter-la-documentation.mjs` and git-ignored

### Application Structure (src)

- **app/**: Next.js entry points only (`page`, `layout`, `route`, `error`, `not-found`, metadata files). A route keeps what Next requires, authentication, data preparation through abilities, and composition: it renders one feature page or layout, with its injections (`ActionBinder` for a server action, `ClientBinder` for any other value), children and slots coming from other abilities or features. No markup and no UI component in `app`, except `<html>` and `<body>` in the root layout and global error
  - `(public)/`: Unauthenticated pages
  - `coop/`: Main authenticated area
  - `administration/`: Admin pages
  - `api/`: API routes including REST API v1
  - `_actions/`: server actions, one file per ability, composing its ports
- **features/**: Feature modules (activites, authentification, navigation, vitrine, etc.); everything a feature needs (e-mail templates, components, fixtures) lives in it. Each feature and ability follows the structure of `.claude/conventions/feature-architecture.md` (§1, §4, ST, UI-7): kebab-case names, French for business concepts and English for technical ones, barrels only in `domain/index.ts` and `implementations/<technique>/index.ts`, one folder per technique in `implementations/` and nothing at its root, `ui/` organised by role (`pages`, `layouts`, `slots`, `components`, `forms`, `presenters`, `labels`, `hooks`, `modales`). A feature never wires its abilities: entry points (actions, routes, pages, layouts, jobs, CLI commands, Cucumber steps, tests) wire implementations to ports themselves, whether they come from the same feature or from others, and accept the duplicated wiring
- **libraries/**: shared code without any business concept, one purpose per library (UI components, forms, data tables, JSON:API, dates, e-mail layout, paths, bounded input texts…); a library is imported through its entries: its root `index.ts` (plain TypeScript, loadable anywhere) and the `index.ts` of each first-level subject (`@/libraries/<library>/<subject>`), never through an inner file
- **configuration/**: project configuration, Prisma clients, clients of external services, secrets and telemetry; `configuration/environnement` validates the environment with zod (`client`, `serveur`, `outillage`), and Biome forbids reading `process.env` outside it, tool configuration files and a few CLI bridges listed in `biome.json`
- **cli/**: CLI entry point; commands stay thin; `cli/fixtures` assembles the test data set loaded by `pnpm fixtures:load`, wiring the references each feature's fixtures cite
- **jobs/**: Serverless Jobs entry point and thin executors
- **styles/**: global DSFR stylesheet
- `proxy.ts`, `instrumentation.ts`, `instrumentation-client.ts`: Next.js conventions, next to `app/`

### Key Technologies

- **Backend**: Next.js server actions, Prisma ORM, PostgreSQL
- **Frontend**: React 19, Next.js 16 (App Router), DSFR (French gov design system) through react-dsfr
- **Forms**: TanStack Form through `useAppForm` (`src/libraries/formulaire`), validated with Zod
- **Testing**: Vitest everywhere (unit and integration, no isolation, no mocks), Cucumber (BDD), Cypress (E2E)
- **Linting**: Biome (not ESLint for formatting/linting)

### Server Actions

Each ability exposes its contract in `features/<feature>/abilities/<ability>/action/` (`.validation.ts`, `.key.ts`). An injection key only carries a server action and only lives in `action/`: the providing ability's, or the consumer's when it needs the action outside that ability (the feature root or another feature), declared with a structural input type that does not import the ability, and with the closed list of failure codes the action may return. The server action lives in `src/app/_actions/<feature>/<ability>.action.ts` and is built with `actionBuilder('<feature>:<ability>')` from `@/configuration/nextjs`, already wired to the error reporter and to the log, which records `action:<feature>:<ability>:success` or `:failure` with the failure code (alint checks the feature part of the name) (`withInput` and `fromResult` come from `@/libraries/nextjs`, `withAuth`, `withAdmin` and the other access middlewares from `@/configuration/authentification/serveur`, which binds the pure factories of `features/authentification/middlewares` to the session, `withMaintenance` from `@/features/maintenance-mode/middlewares/with-maintenance`). Client components call it through `inject(KEY)`; the route binds it with `<ActionBinder bind={KEY} to={action}>`, which turns an unreachable server into a failure code.

A failed action returns only a code, never a text (ADR 0028): the domain error's `_tag`, or a cross-cutting code from `@/libraries/nextjs` (`NonConnecte`, `ActionInterdite`, `SaisieInvalide`, `Maintenance`, `ErreurTechnique`, `ServeurInjoignable`, `VersionPerimee`); an exception or its message never reaches the browser. The sentence lives in the UI that shows it, in `ui/labels/<action>-echecs.labels.ts` built with `messagesDEchec`, and the component shows `ECHECS[resultat.error.code]` instead of writing its own failure message.

### Telemetry

- Only `src/configuration/telemetry` imports `@sentry/nextjs`. Modules with environment-specific implementations (`error-reporter/client`, `error-reporter/server`, `logger/server`) have `index.prod.ts`, `index.dev.ts` and `index.ephemeral.ts`; `pnpm generate:implementations` copies the one named by `ENV` (default `dev`) to the git-ignored `index.ts`. Postinstall generates `dev`, CI sets `ENV=ephemeral`, the build regenerates `prod`.
- Composition roots (`app/`, jobs, `auth`) and `implementations/` modules take `errorReporter` or `signaler` from the configuration; domain, commands, UI logic and libraries receive what they need by injection. External calls are wrapped with `instrument` in `configuration/<service>` (e.g. `configuration/ban`).
- The log (`journal` from `@/configuration/telemetry/serveur`) writes JSON lines to stdout with pino in production, to the console in development, nowhere in CI. Server actions and jobs log through it, never through `console`; an entry carries an event name and closed attributes (failure code, duration), never an input, a name or an e-mail address.
- `src/proxy.ts` keeps the platform's `x-request-id` when it is well formed, otherwise generates one; server actions put it in the log entries (`requestId`) and in the Sentry tag `request_id`, as `onRequestError` does. What is captured and how to query it is in `docs/exploitation/observabilite.md`.
- Tests never mock modules nor spy on calls: inject hand-written dependencies and assert on results.
- Audience events: features measure through the neutral `mesurer` of `@/libraries/nextjs/mesure`, typed by a closed union in a presenter; the root layout binds it to Matomo from `configuration/telemetry`, whose catalogue (`event-tracker/evenements-mesures.ts`) refuses any category, action, name or value outside closed lists. Never send a name, an e-mail, an identifier, a typed input or free text; stories show what is sent with `MesureTemoin`. The events are listed in `docs/exploitation/observabilite.md`.

### Client/Server Components

- Page files (`page.tsx`) should be server components
- Every page that renders content exports `metadata` (or `generateMetadata`) with a title, which alint checks (`titre-de-page`). `pnpm generate:plan-du-site`, run on install, `dev` and `build`, writes the git-ignored `src/generated/plan-du-site.ts`, the list behind `/plan-du-site`, from each static route's title and access check. Steps of a journey are kept out of it in `src/cli/plan-du-site/pages-du-site.ts`. Never put a beneficiary's name in a title: the audience measurement records it
- Interactive components use `'use client'` directive
- Client components receive server actions by injection (`inject(KEY)`), bound by the route with `ActionBinder`

## Domain Modeling (new features in `features/[feature]/domain/`)

### Value Objects

- Every business primitive uses `defineModel` from `libraries/model` with `.brand<'Name'>()`, the brand given as a type argument, never as a value
- One file per value object, validation lives in the value object (min, max, regex, enum)
- Enums also use `defineModel(z.enum(...).brand<'Name'>())` — no raw string literals
- Smart constructors are the ONLY way to create instances — never use `as` to cast

### Entity Types

- All properties `readonly`, and no mutation in the domain (Biome, `domaine-immuable.grit`)
- No `null` in the domain: a discriminated union when the absence hides a state, an optional property for a genuine absence (Biome, `domaine-sans-null.grit`; files still carrying `null` are listed as exceptions in its override)
- If a boolean partitions fields → discriminated union (e.g. `anonyme: true/false`)
- If two fields encode one state → discriminated union (e.g. `ContactTelephone`)
- If an absence is an enum value → use the enum default (e.g. `Genre('NonCommunique')`)

### Domain Functions

- Take validated types (value objects), not raw input
- Return validated types
- Pure (no side effects, no infra imports)

### Transfer Layer (`implementations/prisma/`)

- Smart constructors for Prisma → domain (validates DB data)
- Natural assignment for domain → Prisma (branded types are structurally assignable)
- No `as`, no `!` — use `?? defaultValue` and let smart constructors validate
- Map `null ↔ NonCommunique` for enums

### Tests

- Use smart constructors in fixtures — never `as Type`
- Round-trip test on transfer layer (domain → fromDomain → toDomain = identity)

### Code Style (applies everywhere)

Biome refuses `let`, `else`, every loop and `as` (but `as const`) in production code through `biome/style-declaratif.grit` (ADR 0030); a file it cannot be written without lists itself as an exclusion in `biome.json`, justified in its commit.

Biome starts from its `recommended` preset and adds about fifty rules in error (ADR 0033); a rule or a file set aside is set aside in `biome.json`, with its reason in the commit that does it.

- Zero `let` — all `const`
- Zero `else` — early returns, ternaries, or pattern matching
- Zero loop (`for`, `for...of`, `for...in`, `while`, `do`) — use `filter`, `map`, `reduce`, `find`
- Zero mutation — spread or functional methods
- Declarative data tables over if/else cascades
- Extract for naming (the "what"); a function stays under 50 lines and a cognitive complexity of 15 (Biome `noExcessiveLinesPerFunction`, `noExcessiveCognitiveComplexity`), an extracted component lives in its own file
- Name every number but the obvious ones Biome admits (0, 1…) by what it means, outside tests, stories, fixtures and steps (Biome `noMagicNumbers`); durations start from `@/libraries/date`

## Coding Conventions

### File Naming

- Tests: `*.spec.ts` (unit), `*.integration.ts` (integration)
- React components: PascalCase (`MyComponent.tsx`)
- CSS modules: `*.module.css` or `*.module.scss`

### Prisma Schema

- Located at `prisma/schema.prisma`
- Use `@@map("snake_case")` for table names
- Use `@map("snake_case")` for foreign keys

### CSS Classes

Use DSFR utility classes: `fr-container`, `fr-grid-row`, `fr-col-12`, `fr-mt-8v`, etc.

## ADR

ADRs in `docs/decisions/` are written in French, in the [MADR](https://adr.github.io/madr/) format of the template [`docs/decisions/adr-template.md`](docs/decisions/adr-template.md); every writing rule is in [`docs/decisions/README.md`](docs/decisions/README.md). The first three:

- An ADR states decisions and their reasons, generically, and points to the `*.ability.md` files (executable specs, the source of truth) for details: no function, file or line names, no paths.
- No log and no dated updates: git history holds the details; the history list only lists the drafts and revisions of the ADR.
- An ADR only references ADRs with a lower number, never a later one: it describes the situation at a given time.

## Branch Conventions

Prefix branches with: `build/`, `chore/`, `ci/`, `docs/`, `feat/`, `fix/`, `perf/`, `refactor/`, `revert/`, `style/` or `test/`; only these branches trigger the CI, with the `renovate/` branches Renovate creates for its pull requests. GitHub refuses to create any other branch than `main`; working branches require signed commits and a linear history. Renovate's pull requests are reviewed and squash-merged like any other, never merged automatically.
Branch names can be of any length: a preview's namespace (see `src/cli/branch-namespace.ts`) is the first 7 characters of the branch slug followed by 6 letters derived from the whole branch name, 14 characters at most, the room left for the preview subdomain.

## Important Notes

- Merging to `main` triggers the release: semantic-release derives the next version from the Conventional Commits since the last tag (`feat` minor, `fix` and `perf` patch, a breaking change major, other types none) and creates the `vX.Y.Z` tag and the GitHub release, without any commit; then it deploys `dev`, then production once `dev` succeeded, from the tag when there is one; a change to `infrastructure/` waits for a manual approval of its plan. The image carries the version as `NEXT_PUBLIC_APP_VERSION` (`git describe`, e.g. `v1.2.0-3-gabc1234` between two versions), which is the Sentry release and what `/health` returns
- Database connection string uses port 5433 locally (not 5432)
- Local sign-in goes through the ProConnect integration environment (`PROCONNECT_LOCAL_CLIENT_SECRET`); the email magic link only exists on previews
