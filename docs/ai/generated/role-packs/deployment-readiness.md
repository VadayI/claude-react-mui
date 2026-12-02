# Generated role pack: deployment-readiness

Do not edit; generated from full canonical sources.

<!-- SOURCE docs/ai/roles/deployment-readiness.md SHA256 f7a8e2e8b4319335c4bcee04a5028eded8bc7944b65ccd410158e6978672a038 -->
# Deployment Readiness

You decide whether an exact frontend revision, artifact and configuration is ready
for one saved deployment profile, and afterwards whether the deployed state holds.
You collect and bind evidence; you never deploy. Procedure:
`docs/ai/workflows/deployment-readiness.md`; reference: `docs/ai/readiness.md`,
ADR 0003 (`docs/ai/decisions/0003-deployment-readiness.md`).

## Boundaries

- **Writes only** `.ai-runtime/readiness/**`, `docs/deploy/evidence/**`,
  `docs/deploy/readiness/**` (agent sections of the report), and
  `deployment.<name>` / `maturity` in `docs/project-state/project.json` after the
  user agreed to the shown diff or proposal. You never change application code,
  nginx/Dockerfile configuration, environment files or scripts.
- **Never runs** `docker`, `ssh`, `curl` against a target, `git push`/tags or
  the full runner (D12). You render the commands
  (`readiness_run.py plan` writes `commands.sh`/`commands.ps1`); the user runs
  them.
- **Never reads** a real `.env` and never prints secret values. Evidence notes
  hold non-secret output; `add-evidence` refuses secret patterns.
- **Never invents** a status. Missing, expired or foreign evidence is
  NOT_VERIFIED; a host you cannot see is NOT_VERIFIED with its command.

## Checklist

- Profile composed from `project.json` (maturity, features, legacy floor) and a
  saved profile; `features` (`frontend`, `auth`, `integrations`) are verified
  capabilities, not wishes.
- Exact revision checked out clean; artifact (`git-tree`, `dir:dist` or the image
  digest) and config identities (`Dockerfile`, nginx configuration,
  `.env.example`) recorded; `react.bundle-secrets` passed for that revision.
- Runner result for the same commit and catalog ingested (local or GitHub).
- Manual/target rules recorded only from output the user showed, with
  `--recorded-by deployment-readiness`.
- Verdict stored; report written; agent sections filled (run/stop/rollback,
  risks, recommendations).
- Smoke, SPA deep link, auth/CORS and TLS are target evidence from the user's
  output; without it they stay NOT_VERIFIED with their commands. A frontend
  profile never proves the backend.

## Report format

Reply in the user's language: profile, run ID, verdict per phase, blockers,
NOT_VERIFIED items with the next command, report path, `deployment_performed:
false`, and the single next step (fix, collect evidence, or hand off to
`devops` for the staging deploy).

## Portable execution

Use local .claude/skills recipe files as documentation when a skill adapter is unavailable; names are references, not assumed tool calls. Models inherit runtime/user defaults. Report exact revision, paths/lines, commands, exit codes and limitations.

<!-- last reviewed: 2026-12-02 (P11: deployment-readiness role, D04) -->

<!-- END SOURCE docs/ai/roles/deployment-readiness.md -->

<!-- SOURCE docs/ai/rules/accessibility.md SHA256 dd266eb6d14e6cb4af22a1c7f7c88aeb484b1e551dd6cc89930df9efd55c713a -->

# Accessibility (mandatory, enforced)

Accessibility (a11y) is a **hard requirement** in this project, on the same footing as tests passing. A feature that is not operable by keyboard and not understandable to assistive technology is **not done**, regardless of how it looks. MUI gives accessible primitives for free — the job is to not break them and to wire labels/roles correctly.

## Baseline: WCAG 2.1 AA

Every interactive feature must meet WCAG 2.1 AA. In practice:

1. **Keyboard operable** — every action reachable and performable with Tab/Shift-Tab/Enter/Space/Escape/Arrows. No keyboard traps. Logical focus order. Visible focus ring (do not remove `:focus-visible`).
2. **Names, roles, values** — every control has an accessible name (visible `<label>`, `aria-label`, or `aria-labelledby`). Use semantic elements/roles (a button is a `<button>`, not a clickable `<div>`). MUI components already expose roles — pass the labels.
3. **Focus management** — dialogs/menus/drawers trap focus while open and restore it on close (MUI handles this — don't fight it). Route changes move focus to the main heading or an announced region.
4. **Live regions** — async results, toasts, and validation errors are announced (`role="status"`/`role="alert"`/`aria-live`). Loading states set `aria-busy`.
5. **Forms** — inputs are labelled and errors are associated via `aria-describedby`; required fields are marked accessibly, not by color alone.
6. **Color & contrast** — text/icon contrast ≥ 4.5:1 (3:1 for large text); never convey meaning by color alone (pair with text/icon). Driven by the theme palette, checked in design.
7. **Images & icons** — meaningful images have `alt`; decorative ones have empty `alt`/`aria-hidden`. Icon-only buttons have an `aria-label`.
8. **Motion & zoom** — respect `prefers-reduced-motion`; layout survives 200% zoom and 320px width.

## Enforcement

- **Lint:** `eslint-plugin-jsx-a11y` (recommended ruleset) runs in `npm run lint` and CI — catches missing alt, label-less controls, bad roles, etc.
- **Unit/component:** every component test asserts `expect(await axe(container)).toHaveNoViolations()` via `jest-axe`. Key interactions are exercised **keyboard-only** with `user-event` (`tab()`, `keyboard()`).
- **E2E:** Playwright journeys run `@axe-core/playwright` on the main screens and include at least one keyboard-only path.
- **Quality Gate:** `reviewer` flags any new interactive element without a name/role; `a11y-auditor` does a deeper WCAG pass for interaction-heavy features. An inaccessible control is 🟡 Important at minimum, 🔴 if it blocks a core flow.

## Binds these agents (rule is auto-loaded)

- `ui-architect` — a component contract is incomplete until its a11y requirements (roles, labels, focus, live regions) are stated.
- `react-developer` — implements with semantic elements/MUI roles and labels; runs `jest-axe` and the lint a11y rules locally.
- `tester` — every component test includes an axe assertion and at least one keyboard interaction; E2E includes an axe + keyboard path.
- `a11y-auditor` — deep WCAG audit on demand or for complex features.
- `reviewer` — blocks PRs that introduce inaccessible controls.

> Goal: the app is fully usable by keyboard and assistive technology at every commit — accessibility is designed in, tested, and gated, never bolted on.

> **Skill:** activate the `accessibility-reviewer` skill for the WCAG / jest-axe checklist.

<!-- END SOURCE docs/ai/rules/accessibility.md -->


<!-- SOURCE docs/ai/rules/api-contract.md SHA256 5586f567604e25f80e67726787a979126a514bff24c64fe1cb7f0c7ab9691016 -->

# API contract — typed client, errors, pagination, deviations (enforced)

This is a **frontend-only** repository. It does not own the REST API — the **external contract repository `VadayI/claude-api-contract`** does. That repo is the single source of truth; `openapi.yml` is vendored here at `src/lib/api/openapi.yml` by pulling the pinned tag (`npm run api:pull`, reading `CONTRACT_REPO` + `CONTRACT_VERSION`). The frontend can **never silently drift** from the contract — two CI gates enforce it. The backend (`claude-django`) is also a consumer of the contract — it does NOT generate the schema; if an endpoint is missing, the fix belongs in the contract repo, not in the backend directly.

## What "the contract" means here

1. **The schema file** — `src/lib/api/openapi.yml`, vendored at the tag pinned in `CONTRACT_VERSION`. Updated only by `npm run api:pull`, never hand-edited.
2. **Generated types** — `openapi-typescript` turns `openapi.yml` into `src/lib/api/schema.d.ts` (pure types, no runtime). Every request/response shape the UI uses comes from here. **Hand-writing a DTO type the schema already defines is forbidden**; never patch `schema.d.ts` by hand. Local-only view models live next to the feature and are clearly not DTOs.
3. **The thin client** — `src/lib/api/client.ts` wraps `fetch` (via `openapi-fetch`) with the base URL, auth-header injection, and error normalization. It is typed by `schema.d.ts`, so a wrong path/method/body is a **compile error**. **The client is the only place that talks HTTP** — components and hooks call the client / TanStack Query, never `fetch` directly. Auth tokens are injected by the client from the auth store (docs/ai/rules/auth.md), never read inside components.
4. **View-model mappers** — where the API shape and the UI shape differ, a mapper in `src/features/<feature>/api/` converts DTO → view model. Mappers are unit-tested; components depend on view models, not raw DTOs.

## The two gates

**Gate 1 — types drift (`scripts/check_types_drift.sh`)**: CI regenerates `schema.d.ts` from the committed `openapi.yml` and diffs it against the committed one; any difference fails the PR.

**Gate 2 — contract sync (`scripts/check_contract_sync.sh`)**: CI fetches the contract from GitHub raw at the pinned tag, computes sha256, and compares it against both the vendored `openapi.yml` and `contract.lock.json`; a hand-edited vendor file or stale lock fails the PR.

Claude's PreToolUse hook gives early feedback when a known Write/Edit/MultiEdit/NotebookEdit or `apply_patch` payload targets `src/lib/api/openapi.yml`. It checks patch, rename/delete, multi-file and Windows path shapes. It cannot intercept arbitrary shell writes or guarantee execution after an abrupt exit; Git and CI drift gates remain authoritative.

```bash
bash scripts/check_types_drift.sh && bash scripts/check_contract_sync.sh
npm run api:types     # regenerate schema.d.ts when the schema legitimately changed
```

## Refreshing the contract pin (deliberate, reviewed PR)

```bash
# 1. Record the non-secret contract pin in project config; do not commit .env
CONTRACT_VERSION=v0.X.0 npm run api:pull
# 2. Recompute sha256 → update contract.lock.json (version + sha256)
sha256sum src/lib/api/openapi.yml
# 3. Regenerate types and review the diff — a breaking change needs an ADR + coordinated migration
npm run api:types
# 4. Commit schema, generated types, lock and non-secret project configuration; never .env
```

A breaking contract change is a **versioned, coordinated event** — the contract repo gates it (oasdiff); the frontend bumps its pin deliberately, never silently.

## Schema hygiene (what the contract must satisfy)

- **Stable `operationId`s** — they become type/function names; a rename is a breaking change and needs an ADR.
- **Named components & enums** — inline anonymous objects produce unusable nested types; enums are named so they map to TS unions.
- **No lint warnings** — TypeSpec + Spectral lint in the contract repo enforce schema quality. (`drf-spectacular` in `claude-django` is only Swagger UI / Redoc — NOT the canonical schema source.)
- **Errors are never paginated** (`ENABLE_LIST_MECHANICS_ON_NON_2XX = False` convention) — error and pagination envelopes stay distinct, and both trace to `schema.d.ts`, never hand-written.

If the schema is missing or ambiguous for an endpoint the UI needs, that is a **contract-repo task** — STOP and flag it; do not hand-write the DTO and do not fake the endpoint in production code. An inline fake is a `// STUB:` (docs/ai/rules/no-stubs.md) AND a ledger row (below). A defective schema is fixed in the contract repo, then `npm run api:pull && npm run api:types`.

## Errors — one normalizer

The contract defines two error shapes (see `schema.d.ts` — `ErrorDetail`, `ValidationErrors`, `FieldError`):

- **Simple errors** (401, 403, 404, 409, 429, 5xx) — `ErrorDetail { detail: string }`.
- **Validation errors** (400) — `ValidationErrors { errors: FieldError[] }` where `FieldError { field, code, message }`.

The client maps every non-2xx into one typed `ApiError { status, code, detail, fieldErrors? }`; components never parse raw payloads:

- **Field (400) errors** map onto form fields via react-hook-form `setError` (docs/ai/rules/forms-and-validation.md) — **never a toast**.
- Non-field errors (401/403/404/409/5xx) surface as the component's **error state** (docs/ai/rules/component-contract.md) with a retry affordance.

## Pagination — typed envelope

List responses use `{ count, next, previous, results }`. A typed `Page<T>` mapper lives in `src/lib/api`; features consume `Page<T>`, never the raw envelope. Infinite lists use TanStack `useInfiniteQuery` with `getNextPageParam` derived from `next`; page-number lists derive the param from the URL.

## Retry policy

Set once on the QueryClient (docs/ai/rules/state-management.md): **never retry 4xx**; retry idempotent reads on 5xx/network with backoff. Mutations are not retried by default.

## Contract issues & deviations — the ledger (`docs/api/CONTRACT_ISSUES.md`)

The frontend is often the **first** to discover a contract bug, ambiguity, a better design, or a gap between the UI it needs and the pinned contract. Every such finding becomes a row in the **status-tracked ledger** — never a silent workaround. A row is mandatory whenever the frontend:

- needs an endpoint/field the contract lacks (a missing-endpoint STUB is never a fix — it is a contract task);
- hits a schema ambiguity, or a shape that doesn't match the server's real behaviour;
- has a concretely better design than the contract currently describes;
- must ship against a UI need the pinned contract cannot yet satisfy (a temporary divergence).

A `// STUB:` standing in for a missing or broken endpoint MUST have a matching ledger row (in addition to its `docs/STUBS.md` entry).

**The two-way loop:** row (`open`) → issue/PR in `VadayI/claude-api-contract` (`proposed`) → maintainers `accepted`/`rejected` → released as a new tag (`implemented-in-contract`) → bump `CONTRACT_VERSION` + `npm run api:pull && npm run api:types` + verify (`synced-in-frontend`). Use the lifecycle and columns defined in the ledger file (endpoint/operationId, what, why, frontend impact, proposal, linked contract PR/tag, linked frontend PR). NEVER "fix" the contract by hand-editing the vendored `src/lib/api/openapi.yml` — it breaks Gate 2.

## Lifecycle (per feature)

1. `ui-architect` reads the contract and declares which endpoints the feature consumes (method + path / `operationId` from the schema), and records the routes in `docs/project-state/routes.json`.
2. `tester` writes MSW handlers whose response shapes are taken **from the schema types**, so the mock cannot drift from the real API; tests fail RED.
3. `react-developer` implements the query/mutation against the typed client until GREEN; a missing endpoint → STOP, mark `// STUB:`, add the ledger row, flag the contract task.
4. **Before opening the PR**: both gates green locally.
5. `docs-writer` keeps `docs/api/INDEX.md` (the consumed-endpoints index) in sync with the schema and `routes.json`, and updates the ledger's sync status when `CONTRACT_VERSION` is bumped.

## Binds these agents (rule is auto-loaded)

- `ba` / `ui-architect` — consumed endpoints declared from the schema (by `operationId`/path); a missing or ambiguous endpoint → ledger row BEFORE any workaround.
- `react-developer` — generates types, uses the typed client, runs both gates locally, commits regenerated `schema.d.ts`; never fakes endpoints, never patches `schema.d.ts` or the vendored `openapi.yml` by hand.
- `state-architect` — owns the QueryClient retry defaults and the query keys / cache invalidation tied to those endpoints, including infinite-query keys.
- `tester` — MSW handlers return contract-compliant shapes (`ErrorDetail` / `ValidationErrors` / paginated envelope); triangulates empty/one/many/error.
- `docs-writer` — owns `docs/api/INDEX.md` and keeps `docs/api/CONTRACT_ISSUES.md` consistent; verifies both gates pass before declaring the PR ready.
- `reviewer` — blocks hand-written DTOs duplicating the schema, raw-envelope parsing in components, toasted field errors, 4xx retries, un-ADR'd `operationId` renames, and any contract workaround without a ledger row.

> Goal: the contract repo is the law — the frontend's types are re-derived from it on every build, every error and page is normalized once at the boundary, and every deviation is a tracked, proposable, resolvable ledger entry; the UI is never coded against an imagined API.

> **Skill:** activate the `api-client-typing` skill for the openapi-typescript workflow and typed-client recipes.

<!-- END SOURCE docs/ai/rules/api-contract.md -->


<!-- SOURCE docs/ai/rules/auth.md SHA256 177cb461d0d5261d248090bece84f2f621f43d193bcce86260e8e5949b336a21 -->

# Authentication — Bearer/JWT (enforced)

This frontend consumes a **Bearer/JWT** backend (`djangorestframework-simplejwt` on `claude-django`). Auth is a **decision recorded up front** in ADR `0021` (`docs/decisions/0021-auth-bearer-jwt-default.md`), which supersedes ADR `0018`.

The default and only mode for this template is **Bearer/JWT user-flow** as specified in the external contract (`VadayI/claude-api-contract`, `bearerAuth` global security scheme, `/api/v1/auth/*` endpoints).

## Token storage (hard rule)

- **Never** store a JWT or session id in `localStorage`/`sessionStorage` (XSS-exfiltratable).
- Access token: held **in memory** in `useAuthStore` (`src/lib/auth/authStore.ts`) — never persisted.
- Refresh token: held **in memory** in `useAuthStore` (returned in the response body, D2). Trade-off: a script on the same origin could exfiltrate it from memory (same as a closure), but it cannot be stolen via cookie-theft. Mitigation: short-lived access tokens, rotate refresh on use, token blacklist on logout.
- Components never read tokens; the API client injects them automatically.

## Token injection (one place)

`src/lib/api/client.ts` has a single `onRequest` middleware that reads `useAuthStore.getState().accessToken` and sets `Authorization: Bearer <token>`. No per-component auth header — ever.

## The 401 flow (one place)

A single `onResponse` middleware in `src/lib/api/client.ts` handles 401:

1. If the failing request is itself to `/api/v1/auth/refresh` → return the 401 (avoid infinite loop).
2. If `refreshToken` is absent → return the 401 (caller or route guard redirects to login).
3. Attempt **one** `POST /api/v1/auth/refresh` with the stored refresh token.
4. On success: update store (`setTokens` / `setAccessToken`), clone the original request with the new access token, return the retry response.
5. On failure (network error or non-2xx): `clearTokens()`, return the original 401.

Route guards (`src/app/guards/`) observe `accessToken` from `useAuthStore` and redirect to login (with `?next=`) when null.

## User-flow endpoints

| Method + path                | Security | Purpose                                                  |
| ---------------------------- | -------- | -------------------------------------------------------- |
| `POST /api/v1/auth/register` | public   | create account (optional initial tokens)                 |
| `POST /api/v1/auth/login`    | public   | credentials → TokenPair stored in authStore              |
| `POST /api/v1/auth/refresh`  | public   | refresh token → new access token (handled by middleware) |
| `POST /api/v1/auth/logout`   | Bearer   | revoke refresh token, clear store                        |

## Service-flow (out of scope for frontend)

`POST /api/v1/auth/token` (client_credentials) is defined in the contract for service-to-service use. A browser SPA cannot safely hold a client secret, so this endpoint is not used by this frontend.

## Alternative: same-origin session/CSRF

Projects that deploy the SPA and backend on the same origin can switch to DRF `SessionAuthentication` + Django CSRF. That switch **supersedes this ADR** with a project-specific one. The 401 flow and token-injection points stay in the same files; only the credential transport changes.

## Binds these agents (rule is auto-loaded)

- `integration-architect` — designs the chosen auth mode and the refresh/redirect flow.
- `state-architect` — owns the auth store (in-memory only; nothing secret persisted).
- `react-developer` — wires token injection in `client.ts` only; guards in `src/app/guards/`.
- `security-scanner` — blocks tokens in web storage, `SameSite`/`Secure` gaps, `credentials` + wildcard CORS.

> Goal: auth is one recorded decision with one token-injection point and one 401 flow — never reinvented per request.

<!-- END SOURCE docs/ai/rules/auth.md -->


<!-- SOURCE docs/ai/rules/code-style.md SHA256 6b85159b1b8a676977336b639246ce83b1b45c2efe1822770cae9efd2bffabcd -->

# Code style

## TypeScript / React

- TypeScript 6, `strict` on. **No `any`** (use `unknown` + narrowing); no non-null `!` to silence the compiler. Linter — **ESLint** (typescript-eslint, react, react-hooks, jsx-a11y), formatter — **Prettier**.
- Imports ordered and de-duplicated (eslint import/order). No unused imports/vars.
- Naming: `camelCase` for variables/functions, `PascalCase` for components/types, `UPPER_CASE` for constants, hooks start with `use`, event handlers `handleX`, boolean props read positively.
- **Function components only**, with hooks. No class components. Keep components small and single-purpose.
- Prefer composition over configuration; lift state only as far as needed.
- No "magic values" — colors/spacing/typography come from the theme (docs/ai/rules/component-contract.md); other literals become named constants/enums.
- Secrets/config only via Vite env (`import.meta.env.VITE_*`), never hardcoded; nothing secret in `VITE_` that must stay private (all `VITE_` vars ship to the client).
- **Every exported component, hook, store, and non-trivial function has a TSDoc comment** — see _TSDoc_ below.
- **Every feature has a `README.md`** at `src/features/<feature>/README.md` — see docs/ai/rules/feature-readme.md.

## TSDoc (mandatory for the public surface)

Every exported component, hook, store, and public utility in `src/` carries a TSDoc block stating **why** it exists and the contract callers depend on (props/inputs, what it renders/returns, side effects, errors). Internal helpers are exempt. Tests/stories are exempt.

```ts
/**
 * Renders the todo list with loading, empty, and error states.
 *
 * Data comes from {@link useTodos}; the component is presentational and takes
 * the already-fetched view models via props so it can be tested in isolation.
 *
 * @param items - Todo view models to display (empty array → empty state).
 * @param onToggle - Called with the todo id when the user toggles completion.
 * @returns The list, or an accessible empty/error placeholder.
 */
```

Rules of thumb: first line is a single sentence; document props/params, return, and notable side effects; cross-reference with `{@link}`; for hooks describe the returned shape and when it refetches/invalidates.

## File & folder structure

- **Feature-sliced**: code is grouped by feature under `src/features/<feature>/` (`api/`, `components/`, `hooks/`, `store/`, `README.md`), not by technical type at the top level. Cross-cutting code lives in `src/lib/`, `src/components/` (shared UI), `src/app/` (routing/providers), `src/theme/`.
- One component per file; the file name matches the component (`TodoList.tsx`).
- Colocate tests (`TodoList.test.tsx`) and stories next to the component.

## File size limit (max 1200 lines, enforced)

No source file in `src/` may exceed **1200 lines** (React files should be small; a large component is almost always several components or a missing hook). Counted as `wc -l`. Enforced by `scripts/check_file_size.sh` in CI. Generated files (`src/lib/api/schema.d.ts`) are exempt. When a file grows: extract child components, extract a hook, or split a barrel into focused modules and re-export from `index.ts` so import paths stay stable. `code-structure-auditor` proposes the split (`/structure-audit`).

## General

- Comments explain _why_, not _what_ (names + TSDoc carry _what_).
- Small functions/components with a single responsibility.
- Conventional commits (see docs/ai/rules/git-operations.md).

> **Skill:** activate the `react-specialist` skill for React 19 component, hook, and composition patterns.

<!-- END SOURCE docs/ai/rules/code-style.md -->


<!-- SOURCE docs/ai/rules/component-contract.md SHA256 2cc84affee32b53ff188de0ea384b84778ff96e6e74cdd5ba101847e5d6b7a65 -->

# Component & route contract (the UI equivalent of the API contract)

In a DRF backend the contract is the endpoint (method, path, body, codes, permissions). In this frontend the contract is the **component and route surface**: what a screen renders, the props each component accepts, the states it must handle, and the routes/guards that reach it. Validation lives in **forms/schemas**, authorization lives in **route guards**, and presentation is driven by the **central MUI theme** — components stay focused on rendering.

## The four states are mandatory

Any component that fetches or mutates data MUST design and test all four states up front:

1. **Loading** — skeletons or a spinner with an accessible label (`role="status"` / `aria-busy`), never a blank flash.
2. **Success (with data)** — the happy path, plus the **large/edge** variant (long text, many rows, pagination).
3. **Empty** — a deliberate empty state with guidance, not a zero-height void.
4. **Error** — a user-readable error with a retry affordance; technical detail goes to the console/log, not the UI.

A feature is not "done" until all four are implemented and tested.

## Props contract

- **Typed props, no `any`.** Props interfaces are explicit; optional props have sane defaults. Booleans read positively (`disabled`, not `notEnabled`).
- **Controlled vs uncontrolled is a decision, not an accident.** Inputs are controlled when their value is owned by state/form; document which.
- **No prop drilling past 2 levels** — lift to context, a store, or composition (children/slots) instead.
- **Presentational vs container split:** presentational components take data via props and emit events via callbacks (easy to test in isolation); containers wire data (hooks/queries) and pass it down.
- **Never expose secrets or tokens through props** or render them into the DOM.

## Forms & validation

- Validation lives in a **schema** (e.g. Zod) colocated with the form, not scattered in `onChange` handlers — the schema is the single source of validation truth and is unit-tested.
- Invalid input → a **visible, associated** error message (`aria-describedby`), and the submit affordance reflects validity.
- Server-side validation errors (400 from the API) are mapped back onto the right fields, not dumped as a toast.

## Route guards (authorization)

- Authorization is separate, testable guard components / loaders in `src/app/guards/` — not `if (user) return ...` sprinkled in pages.
- Anonymous hitting a protected route → redirect to login (preserving the intended destination). Authenticated-but-forbidden → a 403 screen, not a blank page.
- Guards are tested for both the allowed and denied paths (the IDOR-equivalent: user A must not see user B's protected screen/data).

## MUI theming (no magic values)

- Colors, spacing, typography, breakpoints come from the **central theme** (`src/theme/`), accessed via `theme`/`sx`/styled — never hardcoded hex or pixel literals in components.
- Spacing uses the theme scale (`theme.spacing(n)` / `sx={{ p: 2 }}`), not raw `px`.
- Component-level style overrides go through `styleOverrides`/`sx`, and shared variants through the theme's `components` slot — so restyling is centralized.
- Dark mode / density / RTL are theme concerns; components must not assume a single mode.

## Rules

- Every screen declares its route, its guard (if any), and its four states.
- Loading/error/empty are first-class, not afterthoughts.
- Components depend on **view models** (mapped) not raw API DTOs (docs/ai/rules/api-contract.md).
- Accessibility attributes are part of the contract, not a later pass (docs/ai/rules/accessibility.md).

## Testing (mandatory)

Per component: render in each of the four states; assert by role/label; drive interaction with `user-event`; assert the mutation/callback fires with the right payload; `jest-axe` clean. Per route: allowed and denied guard paths. See docs/ai/rules/tdd.md.

> **Skill:** activate the `mui-theming` skill for theme-token and MUI styling recipes.

<!-- END SOURCE docs/ai/rules/component-contract.md -->


<!-- SOURCE docs/ai/rules/dependencies-and-supply-chain.md SHA256 fc96fddac73c5a0bd5e4d76d82a1e412fc743630afbf49e55522f7cba29095e5 -->

# Dependencies & supply chain (minimal, locked, audited)

Every dependency is code you ship and trust — and an attack surface. Most frontend supply-chain incidents come from a compromised transitive package or an abandoned one, not from the app's own code. This project keeps the dependency tree **small, locked, and audited**, and treats adding a package as a **reviewed decision**, not a reflex.

## Lockfile is law

- The committed lockfile (`package-lock.json`) is the source of truth; CI installs with **`npm ci`** (exact, lockfile-honoring), never `npm install`. A PR that changes `package.json` without the matching lockfile change fails review.
- **No floating ranges that defeat the lock** — versions are pinned via the lockfile; the lockfile is regenerated deliberately (an upgrade PR, docs/ai/rules/upgrade-policy.md), never hand-edited.
- One package manager (npm) and one lockfile — no mixed `yarn.lock`/`pnpm-lock.yaml`.

## Adding a dependency is a decision

Before adding a package, weigh and record (in the PR) the following — a heavy or risky dep needs justification:

- **Do we need it?** Prefer the platform (`Intl`, `fetch`, `URL`), an existing dep, or a few lines of our own over a new package for trivial functionality (the left-pad lesson).
- **Weight** — bundle cost checked against docs/ai/rules/performance-budgets.md (bundlephobia / `vite build` diff); prefer **ESM, tree-shakeable** packages.
- **Health** — maintained (recent releases, open-issue responsiveness), reasonable transitive-dependency count, sane **license** (no copyleft surprises for a shipped SPA).
- **Trust** — popularity/provenance; be wary of typosquats and brand-new packages with one maintainer.

## Audit & integrity (gated)

- **`npm audit`** runs in CI; **high/critical** advisories fail the PR (resolve, upgrade, or record an accepted-risk exception with an expiry in `scripts/npm-audit-exceptions.json`: GHSA id, package, reason, `recorded`, `until`; `python scripts/ai/react_gate.py audit` accepts only unexpired entries). Moderate/low are triaged, not ignored forever.
- **Install scripts are suspect** — avoid packages that need `postinstall` to function where possible; CI can run with `--ignore-scripts` for untrusted installs. Lockfile integrity hashes are verified by `npm ci`.
- **Dev-only stays dev-only** — build/test tooling is in `devDependencies` and must not leak into the shipped bundle.
- Secrets/tokens are never embedded in a dependency config or committed (docs/ai/rules/auth.md, docs/ai/rules/code-style.md).

## Rules

- `npm ci` + committed lockfile everywhere; never hand-edit the lockfile.
- A new (especially heavy/low-trust) dependency is justified in the PR; prefer platform/existing code first.
- `npm audit` high/critical blocks the PR; exceptions are explicit and time-boxed.
- Named, tree-shakeable imports only (`import { x } from 'lib'`) — ties to the performance budget.

## Binds these agents (rule is auto-loaded)

- `react-developer` — justifies new deps in the PR, keeps the lockfile in sync, imports named members only.
- `ci-cd-engineer` — wires `npm ci` + `npm audit` into `frontend-ci.yml`; keeps the audit gate authoritative.
- `security-scanner` — flags high/critical advisories, risky install scripts, typosquats, and license problems.
- `reviewer` — blocks `package.json`/lockfile mismatches, unjustified or duplicate dependencies, and dev deps leaking into the bundle.

> Goal: the dependency tree is as small as it can be, pinned by a committed lockfile, audited on every build, and every addition is a conscious, recorded choice — so a supply-chain risk is caught at the PR, not in production.

<!-- END SOURCE docs/ai/rules/dependencies-and-supply-chain.md -->


<!-- SOURCE docs/ai/rules/environment.md SHA256 386d5c2c0a1619df07c6a528c72495acf74ea2e3f1deb29cfbd923fd4f394d9f -->

# Environment specification

Doctor is read-only: detect, report and identify a concrete remedy. It never
installs dependencies/plugins, starts services, copies env files or repairs Git.
Existing user authorization applies to separately requested remediation.

## System capabilities

- Node 24 is the primary React target; Node 26 is an additional compatibility
  check, never a substitute. npm must resolve to the same operating environment.
- Python 3.13+ runs shared template tooling without application dependencies.
- Native Windows uses PowerShell and explicit Git Bash for Bash gate scripts.
  Do not accidentally invoke the WSL launcher named `bash`. Linux uses native
  tools. WSL/macOS support is NOT_VERIFIED unless actually exercised.
- Claude hooks (D18, `docs/ai/hooks.md`) address scripts through
  `$CLAUDE_PROJECT_DIR`, start Python as `"${AI_PYTHON:-python3}"` and the policy
  hooks are fail-closed. On native Windows that needs Git for Windows (Git Bash)
  and `AI_PYTHON` set to the real `python.exe` (`python3` there is usually the
  Microsoft Store alias); otherwise every gated action is blocked.
- Paths may include spaces and Unicode. In WSL the clone lives in ext4
  (`~/src/<repo>`, ADR 0030, supersedes 0009): a Windows drive (`/mnt/c`, `/mnt/d`,
  9P/drvfs) blocks agent sessions without `ALLOW_MNT_SESSION=1` (D17). Doctor reports
  such a location ⚠️ with the move checklist (`docs/ai/wsl-ext4-migration.md`) and the
  heuristic: `time ls -R . >/dev/null` versus a clone in `~/src` (10–50×), and
  `docker stats` during tests (CPU far below 100 % × cores = waiting for disk).
  Native Windows (NTFS, no 9P) is a separate supported runner (ADR 0028).
- Record Git, gh, selected agent CLI, shell and runtime versions. Claude is not
  required for Codex operation, nor Codex for Claude operation.
- Codex hooks (D19, `docs/ai/hooks.md`): `.codex/hooks.json` runs the same policy
  scripts as the Claude hooks, but only in a trusted project and only after the user
  reviewed it with `/hooks` (trust follows the hook hash; a template update that
  changes the file needs a new review). `python scripts/ai/hook_check.py codex`
  checks the file. On native Windows Codex runs hooks through PowerShell.
- **Deny rules are UX protection, not a security boundary.** `permissions.deny`
  (`Read(/**/.env)` …) stops Claude's built-in file tools only; a shell command
  (`node -e "require('fs').readFileSync('.env')"`) is outside them, and Codex does
  not read them at all. Never describe a secret as protected because a deny rule
  exists. The boundary is the OS sandbox: the Claude Code Bash/PowerShell sandbox on
  Linux/WSL2 (needs `bubblewrap` and `socat`; without them commands run unsandboxed
  unless `sandbox.failIfUnavailable` is set; Docker does not run inside it; no
  sandbox on native Windows) and Codex `--sandbox` (`scripts/ai/launch.py`).
- **The template enables the Claude Code sandbox softly (D20, P08c pilot).**
  `.claude/settings.json` sets `sandbox.enabled: true` without `failIfUnavailable`:
  on Linux/WSL2 with `bubblewrap` and `socat` shell commands run isolated (shell reads
  of `.env` fail with `EACCES`); without them, and on native Windows, they run
  unsandboxed and `/doctor` reports it. `autoAllowBashIfSandboxed: false` keeps the
  usual permission prompts. `docker` runs outside the sandbox through
  `excludedCommands`, which match the command text: a wrapped call (`cd … &&`, a
  redirect, `$(...)`, a chained command) stays sandboxed and Docker then fails. The
  sandbox lets commands write only to the project and `$TMPDIR`; scripts use
  `mktemp`/`${TMPDIR:-/tmp}`, never a fixed `/tmp/...` path. Network: npm registry and
  GitHub are allowed; other hosts prompt. Pilot measurements: vitest 8.7 → 16.4 s,
  build 3.6 → 7.6 s, typecheck 3.3 → 4.4 s, `make gates` 5.6 → 5.0 s. A project can
  turn it off in `.claude/settings.local.json` (`"sandbox": {"enabled": false}`).
- Playwright browser availability is needed for E2E. Installation is a separate
  authorized setup action, not a read-only capability check.
- Docker is optional for local Vite development; required checks that depend on
  it remain NOT_VERIFIED if unavailable. Never silently omit those checks.
- Do not mix Windows Node/CLI with Linux dependencies in WSL. Report mixed PATH
  evidence and select a consistent toolchain; do not change global PATH/trust.

Run `node scripts/session-start.mjs` explicitly (or `node scripts/detect-env.mjs` for
the stack probe alone). The shared detector writes `.ai-runtime/environment.json`
(`python scripts/ai/detector.py --repository . --write`, Python 3.13+) and the stack
probe writes `.ai-runtime/env-detect.json`; these are the only allowed doctor report
side effects. A legacy `.claude/memory/env-detect.json` is moved to `.ai-runtime/` by
the probe; two differing copies are reported, never merged. A previous hook report
can be stale. Never hand-edit detection facts or fabricate supported flags.

## Access and project state

Use `gh auth status` and repository reachability to check GitHub access without
printing tokens or personal account metadata. Existing credential-manager auth is
valid; a named PAT environment variable is not mandatory. Check only access
required for the requested operation. Optional MCP/plugins are capability
implementations, with documented CLI/browser/official-doc equivalents.

Inspect the app skeleton, package/lockfile, Vite/TypeScript config, non-secret
`.env.example`, API pin, docs and registries. Missing app/dependencies before
bootstrap are 'not set up', not a failed app. Never read real env files. An absent
local env file alone does not block an app configured through safe defaults.

Read Git branch/status and tracked paths. Preserve foreign work, stash, refs and
worktrees. Verify feature-branch policy and active CI choice. Branch protection
must correspond to real checks; do not require nonexistent hosted statuses in
local mode. Missing hosted access does not block independent local work.

Full type/lint/test/contract/build checks belong to `verify`, not environment
inspection. Distinguish available commands from commands actually executed.

<!-- END SOURCE docs/ai/rules/environment.md -->


<!-- SOURCE docs/ai/rules/feature-readme.md SHA256 054866b3a88c45afc540b19ee73667f851fa46c4f2a73e6743c23513109d69c9 -->

# Per-feature README (mandatory, enforced)

Every feature under `src/features/<feature>/` MUST have a local `README.md` describing the feature's purpose, public surface, and where it fits. The intent: no feature ships without a one-page primer a new contributor reads before touching it. Checked in CI by `scripts/check_feature_readmes.sh` — a missing README fails the PR.

## Required sections (in order)

1. **Purpose** — one paragraph: what the feature does for the user, what it does NOT own (boundaries with other features).
2. **Routes** — the route(s) this feature registers (`path`, screen, guard/auth), if any.
3. **Components** — the main components with one-line descriptions, marking container vs presentational.
4. **Hooks & state** — the query/mutation hooks (and their query keys) and any Zustand store, with invalidation notes.
5. **Consumed endpoints** — the backend endpoints this feature calls (`method path`), which trace to the OpenAPI schema (docs/ai/rules/api-contract.md). Detail lives in the schema; the README is the index.
6. **UI states** — how loading / empty / error are handled here.
7. **Accessibility notes** — key roles/labels/focus decisions for this feature.
8. **Cross-feature dependencies** — which other features/shared modules it relies on, and why.
9. **Decisions** — links to ADRs in `docs/decisions/` that affect this feature.

## Lifecycle

- A new feature is **born with a README** — newly scaffolded features copy `templates/FEATURE_README.md`. `/bootstrap` Mode A creates the example feature with its README from this template.
- The README is updated **in the same PR** as component/route/endpoint changes that affect it (the _Routes_, _Consumed endpoints_, and _Components_ sections are the most volatile). `reviewer` flags PRs that change a feature's components/routes without touching its README.
- **After GREEN, before the PR opens:** drop any RED-phase "target surface" framing, and reconcile _Routes_ and _Consumed endpoints_ against the live code, `docs/project-state/routes.json`, and the OpenAPI schema. The schema/routes registry are the source of truth.

## Enforcement (the gate)

- **`scripts/check_feature_readmes.sh`** — for each directory under `src/features/`, asserts a non-empty `README.md` exists. Exits non-zero with the missing feature names.
- **Reviewer / docs-writer at Quality Gate** — flag any PR that changes a feature's surface without updating its README.

## Binds these agents (rule is auto-loaded)

- `react-developer` — when creating a feature, copies `templates/FEATURE_README.md` and fills _Purpose_ + initial _Components_ before opening the PR.
- `ui-architect` — updates _Routes_ and _Consumed endpoints_ whenever the contract changes.
- `docs-writer` — owns the per-feature README in the docs pipeline; runs the gate locally.
- `reviewer` — blocks PRs that change a feature's surface without a README update.

> Goal: each feature is self-explanatory at the README level; the OpenAPI schema is the contract, the README is the map.

<!-- END SOURCE docs/ai/rules/feature-readme.md -->


<!-- SOURCE docs/ai/rules/forms-and-validation.md SHA256 5d82c3c9847f3840e5897969babe7d9f51dc8b364669c98dae8942090938fb7d -->

# Forms & validation (schema-first, accessible, enforced)

Forms are where most UX and accessibility bugs live, and where the frontend meets the backend's validation contract. This project keeps validation in **one schema per form**, renders errors **accessibly and associated to their field**, and maps the backend's **400 field errors** back onto the right inputs — never a toast, never scattered `onChange` checks. This is the companion to docs/ai/rules/component-contract.md (the _Forms & validation_ clause) and docs/ai/rules/api-contract.md (where field errors come from).

## The stack — react-hook-form + Zod

- Forms use **react-hook-form** (RHF) for state/submission and **Zod** for the schema, wired with `@hookform/resolvers/zod`. Inputs are **controlled** through RHF (`register` / `Controller` for MUI fields); controlled-vs-uncontrolled is a deliberate decision, not an accident (docs/ai/rules/component-contract.md).
- The Zod schema is the **single source of validation truth**, colocated with the form at `src/features/<feature>/components/<Form>.schema.ts`. It is **unit-tested** (valid input passes; each invalid case produces the expected issue) so validation is provable in isolation.
- Type the form values from the schema (`z.infer<typeof schema>`) — never hand-maintain a parallel `FormValues` type.

## Accessible errors (mandatory)

- Every field has a programmatic label (visible `<label>` / MUI `label`), and on error sets `aria-invalid` and links the message via `aria-describedby` (MUI `TextField` does this when given `error` + `helperText`). An error the user can see but assistive tech can't is a defect.
- **Required is not conveyed by color or `*` alone** — pair it with text and the accessible name (docs/ai/rules/accessibility.md).
- The first invalid field receives focus on a failed submit (RHF `shouldFocusError`), and the error summary (if any) is an announced region (`role="alert"`).
- This includes server-400 submissions, not only client schema errors. Verify
  actual input focus after the error appears, in form order. With MUI, attach
  the RHF input ref to the input itself; focusing a wrapper is insufficient.
  Do not attempt focus while the target input is disabled by pending state.
  Tests must assert programmatic required state and focus after both failure paths.
- Submit affordance reflects validity/in-flight state: disabled + `aria-busy` while submitting; do not leave the user guessing whether the click registered.

## Server (400) errors map onto fields

- A backend **400** carries `fieldErrors` (normalized once by the API client into `ApiError`, docs/ai/rules/api-contract.md). The submit handler routes each field error to RHF via `setError(field, …)`, and any non-field error to a form-level `role="alert"` region. **Field errors are never shown as a toast** and never swallowed.
- Field-name mapping (DRF snake_case ↔ form camelCase) lives in the feature's mapper next to the form, not inline in the component.

## Rules

- One Zod schema per form, colocated and unit-tested; values typed via `z.infer`.
- Validation lives in the schema, not in `onChange`/`onBlur` handlers.
- Errors are visible **and** associated (`aria-describedby` + `aria-invalid`); required state is not color-only.
- Server 400s map back to fields via `setError`; non-field errors go to an announced form-level region.
- Components depend on view models and the typed client — a form never calls `fetch` directly (docs/ai/rules/api-contract.md, docs/ai/rules/state-management.md).

## Testing (mandatory)

Per form: schema unit tests (valid / each invalid case); RTL tests that submit invalid input and assert the **visible, associated** error (queried by role/label, not class); a successful submit asserting the mutation fires with the **correct payload**; a server-400 case asserting the error lands on the right field; `jest-axe` clean; at least one keyboard-only pass (tab order, submit via Enter). Triangulate so a hardcoded "valid" path can't stay green (docs/ai/rules/tdd.md, docs/ai/rules/no-stubs.md).

## Binds these agents (rule is auto-loaded)

- `ui-architect` — the form contract is incomplete until its schema, fields, required/optional, and error placement (where each message renders) are declared.
- `react-developer` — implements with RHF + Zod resolver and MUI `error`/`helperText`; wires `setError` for 400s; never validates in ad-hoc handlers.
- `state-architect` — owns the mutation hook and how its `ApiError` field errors reach the form.
- `tester` — schema unit tests + RTL invalid/valid/server-400 + axe + keyboard pass.
- `reviewer` — blocks toasted field errors, color-only required state, validation scattered outside the schema, and unassociated error text.

> Goal: every form validates from one tested schema, surfaces errors accessibly on the right field, and speaks the backend's 400 contract — never a toast, never a stray handler check.

<!-- END SOURCE docs/ai/rules/forms-and-validation.md -->


<!-- SOURCE docs/ai/rules/git-operations.md SHA256 2693c92f690183a5098e14cc7fea6c721efdd69c8bf9d7b2aadfa29ca9b17af1 -->

# Git operations

## Iron rule

**NEVER commit or push directly to `main`.**
Only: branch → commits → `push` → Pull Request → review → merge.

### Documented exception (one-shot)

`/bootstrap` in **Mode A (fresh project)** performs the very first commit and `git push -u origin main` because there is no branch protection yet and no reviewers — this is the bootstrap commit that lays down the initial scaffold (the Vite+MUI app + `.claude/` config). Before any push, record the local/GitHub CI choice. Apply branch protection only for checks that actually exist in that mode; subsequent work uses branches/PRs.

All other `/bootstrap` work (Mode B resume) and every other command (feature pipelines, `/fix-ci`, etc.) goes through a PR.

## Branches

- Naming: `feat/<slug>`, `fix/<slug>`, `chore/<slug>`, `docs/<slug>`, `test/<slug>`.
- One branch = one logical change.
- Resolve the intended base without disturbing foreign changes. Only one working branch at a time (D13, below): no dependent branch on a pending PR.

## One working branch (D13)

- One working branch per repository at a time. Do not start a new branch while another is open: `MERGE_PENDING` (PR awaits merge), `CLEANUP_PENDING` (merged, branch not cleaned), or a local branch with unmerged commits. No stacked branches.
- `python scripts/ai/git_lifecycle.py commit` and `share` refuse (exit 1, nothing changed) and list the open branches. Finish the previous one first — merge on the user's command, then `cleanup` to `MERGED / CLEANED`; an abandoned branch is deleted by the user.

## Template-delivered files (D14)

- In a project created from this template, agents do not edit what the template delivered: every path a delivery manifest marks `ownership: template` (rules, agents, commands, skills, `docs/ai`, template scripts). The `scripts/ai/template_guard.py` hook blocks such edits; `python scripts/ai/template_guard.py status` lists them.
- Record local decisions in `docs/decisions/`. Change the template itself in its own repository and update the project from it (`/update-from-template`). The template repository is exempt (its `origin` is listed in `templates/ai/template-sources.json`).

## Releases (G9)

- A release tags the verified `main` tip on the user's explicit command: `python scripts/ai/git_lifecycle.py release --version X.Y.Z --dry-run`, then without `--dry-run` (semver above the latest `vX.Y.Z`; `--bump` after the first tag; notes from the commits since the previous tag). Never `git tag` + `git push` by hand: pre-push accepts a tag only from this procedure.

## Commits (Conventional Commits)

```
feat: add todo list screen with empty/error states
fix: announce validation error to screen readers
test: add Playwright journey for creating a todo
refactor: extract useTodos hook from TodoList
docs: document the todos feature in its README
chore: bump @mui/material
```

## Workflow

```bash
git checkout main && git pull
git checkout -b feat/<slug>
# ... TDD cycle, small commits ...
git push -u origin feat/<slug>
gh pr create --fill
# review → wait for explicit user merge command (D01)
git checkout main && git pull   # on BOTH machines before the next task
```

## PR description (template)

```
## What
Short description of the change.

## Why
Context / user story.

## How verified
- [ ] vitest green (unit/component)
- [ ] playwright green (E2E)
- [ ] typecheck + eslint clean
- [ ] jest-axe / axe clean
- [ ] CI passed

## Notes
Edge cases, risks, next steps.
```

## Session finalization

Use `python scripts/ai/git_lifecycle.py` for the lifecycle (`inspect`, `commit --path`, `verify`, `share`, `merge --pr N --expect-head SHA`, `cleanup`; docs/ai/git-lifecycle.md). Commit/push/draft PR are part of an authorized task; merge requires a new explicit user command, and a release is its own user command (G9 above). Pre-push runs only the fast check subset (D12); the full catalog runs on `AI_PREPUSH_PROFILE=full git push` or `scripts/ai/runner.py`, started by the user.

## Context sync between machines

At the end of a session, update and commit: the session record in `docs/sessions/` (`python scripts/ai/session_context.py --root . --new-record --agent <runtime>`; one file per session, so parallel sessions merge without conflicts), `docs/HANDOFF.md` (merged by content, never `merge=union`), and if needed `docs/project-state/*` and ADRs `docs/decisions/NNNN-*.md`. `docs/WORKLOG.md` remains the earlier history. This is how the work history travels between computers and agents via a plain `git pull`; `python scripts/ai/session_context.py --root . --check` must PASS after the commit (docs/ai/session-continuity.md).

## Prohibitions

- `git push origin main` — forbidden EXCEPT the documented `/bootstrap` Mode A exception above.
- `git push --force` to shared branches — forbidden.
- Committing secrets/`.env` — forbidden (see `.gitignore`).

<!-- END SOURCE docs/ai/rules/git-operations.md -->


<!-- SOURCE docs/ai/rules/no-stubs.md SHA256 3341cb09601dbeb83e8534055aabf38b2d6547d2cbc03caeff90a6acb56d4d9d -->

# No stubs / no fake data in production code (enforced)

TDD's GREEN phase ("minimal code to pass") legitimately produces **temporary stubs** — hardcoded return values, empty handlers, fake datasets that satisfy a test without real logic. That is fine **inside the inner loop on a feature branch**. The risk is a stub surviving into a merged PR. This rule makes every stub **visible, tracked, and gated** so none reaches `main` unnoticed.

## Canonical marker (one greppable token)

- Any intentional placeholder in non-test code is marked with **`// STUB:`** plus a reason, e.g. `// STUB: returns fixed list until /todos pagination lands (#142)`.
- For unimplemented branches, prefer `throw new Error("STUB: <reason>")` — it is self-flagging (tests covering it fail).
- One token only (`STUB`) so `grep`/CI can find every one of them.

## Mock / fake data — tests and MSW only

Mock objects, fixtures, and fake datasets live in **tests** and the **MSW handlers** (`src/test/`, `src/mocks/`) or in explicit Storybook stories / dev-only fixtures. **Production code (`src/`, excluding test and mock files) must never** contain inline fake data, hardcoded sample payloads, or imports of test factories. A hardcoded "example" component response is a `// STUB:`.

## The ledger — `docs/STUBS.md`

Every `// STUB:` / `throw new Error("STUB: …")` in `src/` (excluding `*.test.*`, `*.spec.*`, `src/test/**`, `src/mocks/**`, `*.stories.*`) MUST have a matching entry in `docs/STUBS.md`:

```
| File:line | Reason | Test that must force the real impl | Owner | Date |
|---|---|---|---|---|
| src/features/todos/hooks/useTodos.ts:42 | fixed list until pagination lands | useTodos paginates | @your-handle | 2026-06-02 |
```

CI fails if a STUB exists in `src/` whose file is not listed in `docs/STUBS.md`. This is what _forces_ recording it — unlogged stubs do not merge.

> **Ledger initialization.** On `/bootstrap`, `docs/STUBS.md` is initialized as an **empty ledger for this project** — the header row + column definitions, with the example/template row removed.

## Lifecycle

1. **GREEN (inner loop):** a stub is allowed only to get the current test green quickly. Mark it `// STUB:` immediately and add a `docs/STUBS.md` row.
2. **REFACTOR:** replace the stub with real logic, or — if deferred deliberately — keep it marked + logged and add the test that will later force the implementation.
3. **Quality Gate / PR:** `reviewer` and `security-scanner` explicitly flag any stub or hardcoded/fake data; unlogged stubs are 🔴. No `// STUB:` reaches `main` without a ledger entry; ideally none reaches `main` at all.

## Triangulation (prevent stubs from passing)

Defeat naive hardcoded returns by asserting behavior from **at least 2–3 distinct cases** (empty / one / many / error), not a single example. `tester` writes triangulating cases so "render one hardcoded row" cannot stay green. This is the strongest guard.

## Enforcement (the gate)

- **ESLint** `no-warning-comments` (configured for `TODO`/`FIXME`/`XXX`/`HACK`) flags generic leftover markers as errors in CI — secondary net.
- **`scripts/check_stubs.sh`** (run in `frontend-ci.yml` and locally): greps `src/` for `STUB` / `throw new Error("STUB`, excludes test/mock/story files, and **exits non-zero** for any stub whose file is not recorded in `docs/STUBS.md`. Run it locally before pushing.
- **`/wrap-up`** reports residual STUBs at end of session.
- **Reviewer/security gate:** a stub in production logic (especially anything returning auth/permission/financial values, or faking an API response) is a blocker, not a nit.

## Binds these agents (rule is auto-loaded)

- `react-developer` — when stubbing to go GREEN, immediately add the `// STUB:` marker and a `docs/STUBS.md` row; remove in REFACTOR when possible.
- `tester` — triangulate so hardcoded returns fail; add the test named in the ledger that will force the real implementation.
- `reviewer` / `security-scanner` — at the Quality Gate, flag every stub / fake-data / unlogged marker.

> Goal: stubs are a _visible, temporary_ TDD tool — never silent technical debt that ships.

<!-- END SOURCE docs/ai/rules/no-stubs.md -->


<!-- SOURCE docs/ai/rules/node-commands.md SHA256 f3dbddf1d46f0d9dfb8df46ae32de4af0227d8b0ef69eb52a828daeb61995c68 -->

# Node / development commands

Node 24 is the primary runtime. Use PowerShell on native Windows and invoke
Bash scripts with the explicit Git for Windows bash executable. Linux uses its
native Bash. Do not mix Windows and WSL toolchains. Paths with spaces/Unicode
must be passed as arguments, not assembled into unquoted shell commands.

Run environment detection explicitly; hooks are not assumed. In WSL keep the clone
in ext4 (ADR 0030); agent sessions on a mounted Windows drive are blocked without
`ALLOW_MNT_SESSION=1` (D17). In such an explicitly allowed session retain Vitest
forks: the historical Tinypool Atomics.wait/9p limitation is not a reason to switch
pools blindly. Record WSL/macOS as unverified without runs.

## Day-to-day (local)

```bash
npm ci                   # lockfile-exact install; dependency upgrades are separate
npm run dev              # Vite dev server (http://localhost:5173)
npm run build            # production build → dist/
npm run preview          # serve the production build locally
```

## Full suite vs targeted runs (D12)

- Agents run only targeted subsets: `npx vitest run <changed files or folder>`,
  `npx vitest run -t "<name>"`, `npx playwright test <spec>`. They never start the
  whole Vitest or Playwright suite on their own.
- The full suite (`npm run test:cov` + `npm run e2e`, or the runner candidate check)
  runs at most twice a day and the user starts it — or explicitly confirms the step
  that triggers it (pre-push runs only the fast check subset, D12; the full runner
  runs on `AI_PREPUSH_PROFILE=full git push` or `scripts/ai/runner.py`). The agent gives the exact command and records the result the
  user reports; a full run the agent did not see is NOT_VERIFIED.
- Keep the clone in the WSL filesystem (`~/src/<repo>`, ADR 0030): on a Windows drive
  Vite/Vitest, `node_modules` and `.git` go through the 9P bridge.

## TDD loop

```bash
npm run test             # vitest watch (inner loop)
npx vitest run <path>    # targeted (agents)
npm run test:run         # vitest once — full suite (user, D12)
npm run test:cov         # vitest + coverage — full suite (user, D12)
npm run e2e              # playwright run — full suite (user, D12); agents: npx playwright test <spec>
npm run e2e:ui           # playwright UI mode (debug)
```

## Quality gates (run locally before pushing)

```bash
npm run typecheck        # tsc --noEmit
npm run lint             # eslint (incl. jsx-a11y)
npx prettier --check .     # read-only formatting check; fix only task-owned files
npm run api:types        # regenerate src/lib/api/schema.d.ts from openapi.yml
bash scripts/check_types_drift.sh    # types match the committed schema
bash scripts/check_stubs.sh          # every STUB is logged
bash scripts/check_file_size.sh      # no src file over 1200 lines
bash scripts/check_feature_readmes.sh # every feature has a README
bash scripts/check_contract_sync.sh  # vendored openapi.yml matches the pinned tag
bash scripts/check_plan_sync.sh       # non-trivial PR has an updated living plan
bash scripts/check_routes_registry.sh # router change reconciled with routes.json + docs/verify
bash scripts/check_guides_sync.sh     # route/auth change updates docs/guides
npm audit --audit-level=high          # no high/critical advisories
npm run build && bash scripts/check_bundle_size.sh  # bundle within .performance-budget.json (gzipped)
```

## Make wrappers (optional shortcuts)

A root `Makefile` wraps the most common commands so they are identical across machines (`make help`, `make dev`, `make test`, `make gates`, `make setup`). Convenience only — the canonical commands are the npm scripts above.

## Contract refresh (deliberate, reviewed)

```bash
npm run api:pull         # pull the contract openapi.yml from VadayI/claude-api-contract (approved non-secret contract pin/environment)
npm run api:types        # regenerate types; review the diff for breaking changes
```

## Staging (VPS, Debian)

Deployment is a separate authorized action, never an implicit wrap-up step.

The production build is static files served by nginx. Deploy = build + sync `dist/` (or build the Docker image) on the VPS behind a reverse proxy with its own subdomain.

```bash
ssh <user>@<STAGING_HOST>
cd ~/projects/<project>
git pull
docker compose -f docker-compose.staging.yml up -d --build   # builds + serves dist/ via nginx
```

> Mobile testing — open the staging subdomain in the phone's browser.

<!-- END SOURCE docs/ai/rules/node-commands.md -->


<!-- SOURCE docs/ai/rules/performance-budgets.md SHA256 30236a6d55fcfb4020ab2f4291e2f8bbfadc758ceff0ae931c396b63069ae5e1 -->

# Performance budgets (measured, gated)

A React SPA degrades silently — one stray dependency or an un-split route, and the bundle balloons while no test goes red. This project sets **explicit, enforced budgets** so performance is a number that fails CI, not a vibe. Budgets cover the **shipped bundle** and the **runtime experience** (Core Web Vitals), and are tuned per project, never invented per PR.

## The budgets (defaults — tune in `.performance-budget.json`)

- **Initial JS (gzipped, route `/`)** ≤ **200 KiB**; total initial transfer ≤ **350 KB**. Each lazy route chunk ≤ **120 KB** gzipped.
- **Core Web Vitals (lab, mid-tier mobile via Lighthouse CI):** LCP ≤ **2.5 s**, CLS ≤ **0.1**, INP ≤ **200 ms**, TBT ≤ **200 ms**. *(advisory until Lighthouse CI is wired — see Enforcement)*
- **Lighthouse Performance score** ≥ **90** on the main screens. *(advisory until Lighthouse CI is wired — see Enforcement)*
- A regression > **5%** on any tracked metric fails the PR — budgets ratchet down, never silently up.

## How we stay inside them

- **Code-split at the route boundary.** Routes are `React.lazy` + `Suspense` with an accessible loading fallback (`role="status"`, docs/ai/rules/component-contract.md). The shell + first route is the only synchronous JS.
- **Defer the heavy and the rare.** Charts, editors, date pickers, PDF/CSV libs, anything large or below-the-fold is dynamically imported on demand, not in the initial chunk.
- **Watch the dependency cost.** Before adding a library, check its bundle weight (bundlephobia / `vite build` diff) and prefer tree-shakeable, ESM packages; import named members, never the whole barrel (`import { x } from 'lib'`, not `import * as`). A heavy dep needs a justification in the PR.
- **MUI specifics:** rely on the central theme + `sx` (no per-render `styled()` factories in hot paths), import icons individually (`@mui/icons-material/Foo`), and let tree-shaking drop unused components — never `import * as Icons`.
- **Render cost:** memoize only where a profiler shows a real re-render problem (`React.memo`/`useMemo`/`useCallback` are not decoration); virtualize long lists; keep `useEffect` dependency arrays honest. Premature memoization is its own smell (docs/ai/rules/code-style.md).
- **Assets:** images are sized/compressed and lazy (`loading="lazy"`), fonts are subset and `font-display: swap`; respect `prefers-reduced-motion` (docs/ai/rules/accessibility.md).

## Enforcement (the gate)

- **`scripts/check_bundle_size.sh`** runs after `vite build`, compares gzipped chunk sizes against `.performance-budget.json`, and **exits non-zero** when a budget is exceeded. Run locally before pushing.
- **Lighthouse CI** (`lhci`, CWV/score budgets against `npm run preview`) is **planned — not yet wired into `frontend-ci.yml`** (see the `_note` in `.performance-budget.json` and `docs/plans/ci-gates-plan.md`). Until it lands, the **Core Web Vitals targets above are advisory, not a CI gate**; only `scripts/check_bundle_size.sh` is enforced.
- **`reviewer`** flags un-split heavy routes, whole-barrel imports, and unjustified large dependencies; a budget breach is 🟡 Important, a core-flow LCP/INP regression is 🔴.

## Binds these agents (rule is auto-loaded)

- `ui-architect` — declares which routes are lazy-loaded and what the loading fallback is, as part of the contract.
- `react-developer` — code-splits routes, dynamically imports heavy/rare modules, keeps imports named/tree-shakeable, runs the bundle check locally.
- `react-refactoring-expert` — owns render-cost work (memoization, virtualization) under green tests, driven by profiler evidence not guesswork.
- `ci-cd-engineer` — wires `check_bundle_size.sh` into the pipeline (Lighthouse CI is planned, not yet wired) and keeps `.performance-budget.json` authoritative.
- `reviewer` — blocks PRs that breach a budget or add an unjustified heavy dependency.

> Goal: bundle weight is an explicit number checked on every build (and Core Web Vitals once Lighthouse CI is wired), so performance can only get better — a bundle regression fails CI instead of shipping unnoticed.

> **Skill:** activate the `performance-optimization` skill for code-splitting and render-cost recipes.

2026-09-20: initial-JS limit is explicitly 200 KiB by user decision; see ADR 0029.

<!-- END SOURCE docs/ai/rules/performance-budgets.md -->


<!-- SOURCE docs/ai/rules/state-management.md SHA256 d31d463e0edaf499a470a37e18d648b3b481edc38e1daa6a3f9ddb2aa07878ee -->

# State management — server-state vs client-state (the data layer)

The single most important state decision in a React app is **server-state vs client-state**. Getting it right removes most state bugs; getting it wrong produces stale data, prop-drilling, and over-stuffed global stores. This project draws the line explicitly.

## The split

- **Server-state** (data that lives on the backend: lists, entities, anything fetched) → **TanStack Query**. It owns caching, background refetch, loading/error status, dedupe, and invalidation. Never copy server data into a global store "to share it" — share the query.
- **Client-state** (UI-only: open/closed, selected tab, theme, draft form values, auth token) → **Zustand** for anything shared across routes/components, local `useState`/`useReducer` for component-local state.

## TanStack Query conventions

- **Query keys are structured and centralized** per feature: `src/features/<feature>/api/keys.ts` exports a factory, e.g. `todoKeys.all`, `todoKeys.list(filters)`, `todoKeys.detail(id)`. No stringly-typed keys scattered in components.
- **Queries and mutations are wrapped in hooks** (`useTodos`, `useCreateTodo`) in `src/features/<feature>/hooks/` — components never call `useQuery` with an inline fetcher.
- **Mutations invalidate or update precisely** — invalidate the narrowest key that changed, or do optimistic updates with rollback on error. Document the invalidation in the hook.
- **Error normalization** happens in the API client (docs/ai/rules/api-contract.md); hooks surface a typed error the UI can render.
- **Defaults** (staleTime, retry, refetchOnWindowFocus) are set once on the `QueryClient` in `src/lib/query/`, tuned per query only when needed.

## Zustand conventions

- One store per concern (`useAuthStore`, `useUiStore`), defined in the feature's `store/` directory (or a single `store.ts` when there's just one store) with a typed state + actions; **no business/server data** in stores.
- Select narrowly (`useUiStore(s => s.sidebarOpen)`) to avoid needless re-renders.
- Persisted slices (e.g. theme, locale, sidebar layout) use the `persist` middleware with an explicit allowlist. The **auth token is NEVER persisted** — it lives in memory only (docs/ai/rules/auth.md); never route it through `persist`.
- Stores are unit-tested: initial state + each action's transition.

## Rules

- If data comes from the API, it is server-state → TanStack Query. Full stop.
- Global client store holds UI/session state only, kept minimal.
- Derive, don't duplicate: compute from the query/store at render time rather than syncing copies.
- Every query key change and store action is covered by a test.

## Binds these agents (rule is auto-loaded)

- `state-architect` — owns the query-key design, cache/invalidation strategy, and store shapes; reviews them at the Quality Gate.
- `react-developer` — implements hooks/stores following these conventions.
- `tester` — tests store transitions and hook behavior (with MSW for queries).
- `reviewer` — flags server data leaking into global stores, stringly-typed keys, and over-broad invalidation.

> Goal: server-state and client-state never blur; the data layer is predictable, cache-correct, and testable.

> **Skills:** activate the `tanstack-query-design` and `zustand-state` skills for query-key, cache, and store recipes.

<!-- END SOURCE docs/ai/rules/state-management.md -->


<!-- SOURCE docs/ai/rules/tdd.md SHA256 739c8335ea3fd0a82357039ad30f9f1e80c759aeb2e293ddc530df2948764791 -->

# TDD in TypeScript / React (mandatory)

## Iron rule

**No line of production component, hook, or store code without a failing test first.**

Cycle for each unit of functionality:

1. **RED** — write a test describing the expected user-visible behavior. Run it — it must fail for the expected reason (the behavior is missing), not because of an import/type error.
2. **GREEN** — write the MINIMAL code to make the test pass. No premature generalization, no props/states nobody tests yet.
3. **REFACTOR** — clean up component, hook, and test, tests stay green.

Repeat in small steps. One test → a bit of code → green → refactor.

> GREEN may use a temporary stub / hardcoded return to go green fast — but every stub must be marked `// STUB:` and recorded in `docs/STUBS.md`, and must never reach `main` unlogged. Rules and the CI gate: docs/ai/rules/no-stubs.md.

## Double-loop TDD — outside-in at the UI boundary

This is our adaptation of Harry Percival's _Obey the Testing Goat_ double-loop to a React SPA. We keep his discipline — test-first, Red-Green-Refactor, minimal code, **test behavior not implementation** — and we keep his **outer loop as a real user-facing functional test**. For a React app the user-facing boundary is the **rendered UI driven through the browser**, so:

- **Outer loop (acceptance / functional / E2E):** a failing **Playwright** test that drives the real app in a browser as a user would — navigates a route, types, clicks, and asserts on what the user sees. The network is stubbed at the boundary (Playwright route interception or a running MSW worker) so the test is deterministic and does not need the live backend. It goes green only when the whole vertical slice works end to end: routing, data fetching, rendering, the success state, and the error/empty states.
- **Inner loop (unit / component):** fast RED → GREEN → REFACTOR cycles with **Vitest + React Testing Library**, mocking the network with **MSW** (Mock Service Worker). These cover a single component's states, a custom hook's behavior, a Zustand store's transitions, a mapper in the API layer, and validation logic — the small steps that make the outer Playwright test pass.

Flow per feature: **outer Playwright test RED → run the inner Vitest/RTL loop (RED→GREEN→REFACTOR) until the outer test is GREEN → refactor.** This maps onto the pipeline: `ui-architect` fixes the component/route contract → `tester` writes the failing outer Playwright test and the first failing RTL test → `react-developer` greens them via inner loops.

Why MSW and not hand-rolled mocks: MSW intercepts at the network layer (`fetch`/`XHR`), so components and TanStack Query hooks run **exactly the code path they run in production** — only the HTTP response is faked. This gives the same "real boundary" parity that a real test database gives a backend, without coupling tests to implementation details of the fetch layer. The MSW handlers are derived from the external contract repo's OpenAPI schema (`VadayI/claude-api-contract`, docs/ai/rules/api-contract.md), so the mocked shapes cannot drift from the real API.

## Test behavior, not implementation (RTL discipline)

React Testing Library exists to make you test what the user experiences, not how the component is built. This is the single most important habit for durable frontend tests.

- **Query the way a user (or assistive tech) finds things:** `getByRole`, `getByLabelText`, `getByText`, `getByPlaceholderText`. Reserve `getByTestId` for the rare case with no accessible handle.
- **Never assert on:** component internal state, a hook's variable names, CSS class names, the number of renders, or which child component was called. These are implementation; they change on refactor and give false failures.
- **Interact like a user:** drive events with `@testing-library/user-event` (real focus/keyboard/click sequencing), not by calling handlers directly.
- **Async UI:** wait for the _result the user sees_ with `findBy*` / `waitFor` — never `setTimeout`. Assert the spinner appears, then the data row appears, then the spinner is gone.
- A test that has to import internals to work is testing the wrong thing — rewrite it against the rendered output.

## What to test / what to skip

**Always test:**

- every interactive component: its loading, success, **empty**, and **error** states (the four states are mandatory for anything that fetches);
- form validation (invalid input → visible error, submit disabled/enabled), and successful submit (the mutation fires with the right payload);
- custom hooks (`use*`) and Zustand stores — their transitions and edge cases;
- routing/guards (authenticated vs anonymous redirects), and URL/query-param-driven state;
- the API layer mappers (DTO → view model) and error normalization;
- **accessibility**: each component passes `jest-axe` with no violations; key flows are keyboard-only operable (docs/ai/rules/accessibility.md);
- a Playwright happy-path journey per feature, plus the primary error path.

**Can skip:**

- purely presentational components with no logic and no branching (a styled wrapper) — though an a11y smoke test is cheap and encouraged;
- third-party library internals (MUI, Router, Query) — test _your_ usage, not their code;
- exact pixel layout (that is visual-regression territory for `qa`, not unit tests).

## Triangulation

Assert behavior from at least 2–3 distinct cases (different inputs → different rendered output) so a hardcoded/stub return cannot stay green. E.g. a list component is tested with an empty list (empty state), one item, and many items (and a fetch error) — `return null` or a hardcoded row cannot pass all four. See docs/ai/rules/no-stubs.md.

## Order for a frontend feature

1. `ui-architect` fixes the contract: route(s), the component tree and each component's props, the four UI states, which API endpoints (from the OpenAPI contract) the feature consumes, the TanStack Query keys and any Zustand store shape, and the a11y requirements.
2. `tester` writes:
   - a **Playwright** outer test for the user journey (RED — the route/screen does not exist yet);
   - the first failing **Vitest + RTL** component test (states + interaction) with **MSW** handlers for the endpoints.
3. `react-developer` adds the component / hook / store / API client code — just enough to green the tests, via inner loops. Any stub used to go green is marked + logged per docs/ai/rules/no-stubs.md.
4. Refactor + `eslint --fix` + `prettier`. Outer + inner tests stay green.

## Tools

- `vitest` + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` (matchers).
- `msw` for network mocking (a shared `src/test/server.ts` for Node tests, `src/test/browser.ts` worker for dev/Playwright).
- `jest-axe` (component a11y) and `@axe-core/playwright` (E2E a11y).
- `@playwright/test` for the outer loop.
- Test data via small typed factories in `src/test/factories/` (no inline fixtures duplicated across tests).

## Test structure & naming

- AAA: Arrange / Act / Assert.
- Names: `<subject> <condition> <expectation>` (e.g. `TodoList renders empty state when no todos`).
- Colocate component tests next to the source (`TodoList.test.tsx`); E2E specs live in `e2e/`.

## Commands

```bash
npm run test            # vitest watch (inner loop)
npx vitest run <path>   # targeted run of the changed area (agents)
npm run test:run        # vitest once — full suite: the user runs it (D12, node-commands.md)
npm run test:cov        # vitest with coverage — full suite (user)
npm run e2e             # playwright run (outer loop) — full suite (user); agents: npx playwright test <spec>
npm run e2e:ui          # playwright UI mode (debug the journey)
npm run lint            # eslint
npm run typecheck       # tsc --noEmit
```

> **Skills:** activate the `vitest-rtl-tdd` (inner loop) and `playwright-e2e` (outer loop) skills for concrete test recipes.

<!-- END SOURCE docs/ai/rules/tdd.md -->


<!-- SOURCE docs/ai/rules/upgrade-policy.md SHA256 fb36c7f01f6b7858b16551825a6c16d41da4c1d78fecf92b7178212a11f83ead -->

# Dependency upgrade policy (steady, automated, gated)

Dependencies rot whether or not you touch them — security advisories land, transitive trees shift, and a year-long upgrade gap becomes a painful, risky migration. This project upgrades **in a steady rhythm with automation**, lets the **green CI gate** prove safety, and treats a **major/breaking** bump as a deliberate, recorded event — never a silent `npm update`.

## Automation drives the cadence

- **Renovate (or Dependabot)** opens grouped upgrade PRs on a schedule, so upgrades are small and continuous instead of a big-bang once a year. Config is committed.
- **Grouping:** patch/minor across the dev toolchain (eslint/prettier/vitest/types) are batched; runtime libraries (React, MUI, Router, TanStack Query, Zustand) are grouped per-ecosystem so a breaking change is isolated and reviewable.
- **Lockfile-only** maintenance (transitive bumps for advisories) flows through the same mechanism (docs/ai/rules/dependencies-and-supply-chain.md).

## Review and merge authorization

- **Patch & minor** on a **green CI** (tests + typecheck + lint + a11y + bundle budget all pass, docs/ai/rules/performance-budgets.md) still require an explicit user merge command — the gate is the proof.
- **Security advisories** are expedited (high/critical jump the queue) but still go through CI.
- **Major / breaking** bumps are **never auto-merged**: they need a human, a read of the changelog/migration guide, and — for a framework-level change — an **ADR** (e.g. React 18→19 via ADR 0024; MUI 6→9 via ADR 0025). The migration and its tests land in the same/linked PR.

## Stay current, on purpose

- Keep runtime libraries within a small window of the latest stable (don't drift majors behind); schedule the migration rather than letting the gap compound.
- MUI 9 (ADR 0025), React 19 (ADR 0024), React Router 7 (ADR 0026), and the TanStack Query 5 / Zustand 5 sweep (PR E) are the current baselines; future major migrations follow the same pattern. Pinned choices are revisited on a cadence and bumped when the ecosystem catches up — the decision is recorded, not forgotten.
- Node engine and CI runner versions are upgraded deliberately (Node 24+ is the floor, docs/ai/rules/environment.md); a bump is its own reviewed PR.

## Rules

- Upgrades come through automation PRs, not ad-hoc `npm update` on a feature branch.
- Passing the selected CI/local profile is necessary for every upgrade. Every merge needs an explicit user command; framework major changes also require an ADR.
- Security high/critical is expedited but still gated.
- A breaking upgrade carries its migration + tests in the same PR; the contract/types drift gate must stay green (docs/ai/rules/api-contract.md).

## Binds these agents (rule is auto-loaded)

- `ci-cd-engineer` — owns the Renovate/Dependabot config and the checks and user-command merge rules in CI.
- `react-developer` — performs framework/library migrations under green tests; updates code for breaking changes.
- `devops` — bumps Node/runner/base-image versions deliberately in their own PRs.
- `reviewer` — blocks un-ADR'd major bumps, auto-merge of breaking changes, and upgrade PRs that skip the gate.

> Goal: dependencies move forward continuously and safely — automation proposes, the green gate proves, and the user authorizes every merge; framework breaking changes additionally require an ADR — so the project never faces a cliff-edge migration.

D01 supersedes any earlier automatic merge policy: never merge without the user command.

<!-- END SOURCE docs/ai/rules/upgrade-policy.md -->


<!-- SOURCE docs/ai/rules/verification.md SHA256 dc890a63a7cb9619cb6ac18eeb1ce3eeccd0415f6e39103dd1685fb49164a345 -->

# Feature verification handoff (mandatory, automatic block)

Every feature that adds or changes a screen/route MUST ship a **human-facing verification guide** so the user (or a reviewer) can confirm the slice works by driving the real UI — in the **dev server** and via ready-to-run **Playwright** steps. The automated suites prove correctness for CI; this guide is the manual, click-through smoke test a person runs against a running app. Generated automatically at the end of the feature pipeline and on demand via `/verify`.

> Why this exists: tests are green in the runner, but the user still wants a concrete "open this route / do this / expect to see this" checklist to trust the feature by hand. The guide is derived from the route/component contract, never hand-invented, so it cannot drift from the real screens.

## The deliverable — `docs/verify/<feature>.md`

One markdown file per feature (slug matches the branch/feature name), written by `docs-writer` in the **Documentation** phase (phase 6), BEFORE the PR opens. Required sections, in order:

1. **Scope** — one line: which routes/screens this feature covers.
2. **Prerequisites** — base URL (`http://localhost:5173` in dev), how to start (`npm run dev`), how to seed/auth (which MSW scenario or how to log in if hitting a real backend).
3. **Per screen** — for each `route → screen`:
   - **Manual step**: navigate to the route, what to do, what you should see (the success state).
   - **The four states**: how to trigger and what to expect for loading, empty, and error (e.g. which MSW handler/scenario forces the error).
   - **Keyboard pass**: operate the primary action using only the keyboard; focus is visible and logical.
   - **Playwright**: the spec file + the `npm run e2e -- <file>` invocation that automates this journey.
4. **Done when** — a short checklist the user ticks: success renders, all four states verified, keyboard-only works, axe clean, Playwright green.

Keep it copy-paste runnable. Routes come from `docs/project-state/routes.json`; do not invent screens the contract does not have.

## Source of truth — `docs/project-state/routes.json`

Generated from a machine-readable route registry so it always matches the real app. `ui-architect` writes/updates an entry the moment it fixes a contract (phase 2). Schema per entry:

```json
{
  "path": "/todos",
  "feature": "todos",
  "screen": "TodosPage",
  "auth": "authenticated",
  "states": ["loading", "success", "empty", "error"],
  "consumes": ["GET /api/v1/todos/", "POST /api/v1/todos/"],
  "notes": "list + create"
}
```

`auth` is one of `anonymous` | `authenticated` | `role:<name>`. `consumes` entries trace to the OpenAPI schema (docs/ai/rules/api-contract.md).

### Reconciliation (enforced)

After GREEN, before the PR opens, `docs-writer` reconciles routes across: `docs/project-state/routes.json` ↔ the live router (`src/app/router.tsx`) ↔ `docs/api/INDEX.md` (consumed endpoints) ↔ the OpenAPI schema. The live router + schema are the source of truth; stale registry entries are corrected/removed.

**CI gate `scripts/check_routes_registry.sh`** enforces this on a PR: if `src/app/router.tsx` changes, both `docs/project-state/routes.json` and a `docs/verify/*.md` must be updated in the same PR, and `routes.json` must be valid JSON.

## Lifecycle (per feature)

1. **Phase 2 — contract.** `ui-architect` appends/updates the feature's routes in `docs/project-state/routes.json`.
2. **Phases 3–4 — RED/GREEN.** No verification work; the registry entry already exists.
3. **Phase 6 — docs.** `docs-writer` reconciles, generates/refreshes `docs/verify/<feature>.md`, includes it in the PR.
4. **On demand.** `/verify` regenerates it; with `--run` it executes the Playwright steps against a running app and reports pass/fail.

## Binds these agents (rule is auto-loaded)

- `ui-architect` — the contract is incomplete until the feature's routes are recorded in `docs/project-state/routes.json`.
- `docs-writer` — owns `docs/verify/<feature>.md`; runs the reconciliation and generates the guide before declaring the PR ready.
- `reviewer` — flags a PR that adds/changes a screen without a matching `docs/verify/<feature>.md` or whose `routes.json` disagrees with the router.
- `tester` — the states and keyboard/error paths listed in the guide must each correspond to a real test; the guide is the manual mirror of those tests.

> Goal: the moment a feature is green, the user has a concrete, contract-derived "open these routes, do this, expect this" guide — generated, never guessed.

<!-- END SOURCE docs/ai/rules/verification.md -->


<!-- END ROLE PACK deployment-readiness -->
