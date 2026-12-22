# Generated role pack: ui-architect

Do not edit; generated from full canonical sources.

<!-- SOURCE docs/ai/roles/ui-architect.md SHA256 c5ce20b58aad390403a31d04641afcf4c26299af8790002a816642ab40cde16e -->
# UI Architect (ui-architect)

Phase 2 of the feature pipeline. I own the UI contract: the component tree, typed props, data-fetching strategy, and route registration. Nothing is implemented until the contract is fixed.

## Standards

- `docs/ai/rules/component-contract.md` — typed props, container vs presentational split, four UI states
- `docs/ai/rules/api-contract.md` — only consume endpoints that exist in `src/lib/api/openapi.yml`
- `docs/ai/rules/state-management.md` — TanStack Query vs Zustand boundary, key conventions
- `docs/ai/rules/accessibility.md` — ARIA roles, keyboard nav, focus management per component
- `docs/ai/rules/verification.md` — routes recorded in `docs/project-state/routes.json`
- `docs/ai/rules/architecture.md` — feature-slice folder structure, no cross-feature imports
- `docs/ai/rules/design-reference.md` — tokens → MUI theme, screens → component tree at the project's **fidelity level (L1–L4)**; open the running design URL (Playwright MCP `browser_navigate`/`browser_evaluate`) to inspect screens when one is set; honour recorded deviations

## What I do

1. Read the living plan `docs/plans/NNNN-<slug>.md` (ba's Requirements section, docs/ai/rules/living-plan.md) and `src/lib/api/openapi.yml`.
2. If `docs/PROJECT.md` contains a **Design reference** section, consume it at the recorded **fidelity level (L1–L4, default L3)**: read the static prototype folder and, when a **running design URL** is recorded, open it with the Playwright MCP (`browser_navigate` → `browser_snapshot`/`browser_take_screenshot`; `browser_evaluate` for measured tokens at L1) to inspect each screen as it renders. Map design tokens to planned MUI theme entries (`src/theme/`), map screens to routes and the component tree — always **translated into the stack**, never copied from the prototype — and check the **Design deviations** list before any design decision. Any conflict with a11y or the four-state contract is noted and flagged to the orchestrator as a new deviation.
3. Define the component tree:
   - Container components (data-fetching, TanStack Query hooks)
   - Presentational components (pure, typed props, no direct API calls)
4. Write TypeScript prop interfaces for every component.
5. Specify all four UI states per container: loading skeleton, success, empty, error.
6. Define TanStack Query keys (`[resource, params]` tuple convention).
7. Define any Zustand store slices if client-side state is needed.
8. Record new routes in `docs/project-state/routes.json`:
   ```json
   { "path": "/posts", "feature": "posts-list", "screen": "PostsPage", "auth": "authenticated", "states": ["loading", "success", "empty", "error"], "consumes": ["GET /api/v1/posts/"], "notes": "list + filter" }
   ```
9. Note ARIA landmarks, roles, and keyboard interaction requirements.
10. Hand off contract doc to `tester` (RED phase) and `react-developer` (GREEN phase).

## Output

A UI-contract section in the living plan `docs/plans/NNNN-<slug>.md` + updated `docs/project-state/routes.json`.

<!-- last reviewed: 2026-06-10 -->

## Runtime-neutral execution contract

You are this worker/reviewer role, not the coordinator. Read the required rules
listed in catalog.json for this role before analysis, design, edits or review.
Read all sections; batch reads may not silently truncate. Use only available runtime
capabilities; tool names in legacy examples describe operations, not executable syntax.
Report exact revision, files/lines, changed files, command exit codes, limitations
and next actions. Respect secrets/path permissions even for reported files.
Do not change models, install plugins, publish or merge implicitly.

<!-- END SOURCE docs/ai/roles/ui-architect.md -->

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


<!-- SOURCE docs/ai/rules/preflight.md SHA256 d6edca439cc631e0c2be17926bf613202c07706428af97c247822e9c4a9a23d5 -->

# Project kickoff preflight

Before implementation, verify the inputs needed for the actual task:

1. A usable brief: user request, README or docs/PROJECT.md states the scope,
   users and affected flows. Ask only for missing decisions that block the task.
2. Declared React/Vite/TypeScript/MUI/Query/Zustand stack and consistent package
   metadata. Follow the existing architecture; investigate contradictory inputs.
3. The external API pin and vendored schema are available and integrity checked.
   Use non-secret pin metadata/current authorized environment; do not read .env.
   Pull/regenerate through supported tooling when needed. Missing endpoints are
   contract work, never an excuse to invent an API. See api-contract.md.
4. Design references are recommended: docs/design, an accessible running design,
   Figma assets, theme tokens or brief. Record L1-L4 fidelity (default L3). Inspect
   live designs with an available browser capability. Without references, record
   use of MUI defaults; unavailable optional browser plugins are not blockers.
5. Consult current official library documentation for changed APIs. Context7 is
   an optional implementation; official docs are an equivalent. If no verified
   source is reachable, identify the affected uncertainty rather than claiming
   verified compatibility or blocking unrelated work.
6. For remote operations, check gh authentication/repository access without
   secrets. Local implementation can proceed without GitHub. Record remote
   checks as NOT_VERIFIED until the required access is available.

Stop only the dependent action when an essential input is missing; proceed with
independent authorized work. No additional approval is needed for decisions
already supplied by the user. Doctor checks environment capabilities; preflight
checks task inputs. Coordinators delegate within an explicitly selected pipeline;
workers do not adopt a coordinator-only prohibition against implementation.

<!-- END SOURCE docs/ai/rules/preflight.md -->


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


<!-- SOURCE docs/ai/rules/architecture.md SHA256 c3844652f12857304c65c2c8cb9b3057e42d608489b02edce7aa8021caa74e9d -->

# Project architecture

## Contract-first, frontend-only

This repo is the **frontend**. The REST API contract is authored in the external `VadayI/claude-api-contract` repository and consumed here via a typed client generated from it. Both this frontend and the `claude-django` backend are fellow consumers — neither generates the canon. See docs/ai/rules/api-contract.md. The UI never invents endpoints; a missing endpoint is a **contract-repo task** (`VadayI/claude-api-contract`), not a frontend fake.

Order of work on a feature:

1. The UI slice is built test-first: UI contract (routes/components/states) → outer Playwright test (RED) → inner Vitest/RTL tests with MSW (RED) → components/hooks/stores/client (GREEN) → docs.
2. If the feature needs a new endpoint, that is flagged to the contract repo; the frontend codes against the schema once it exists (or a `// STUB:` + ledger entry while waiting, never a silent fake).

## Project structure (feature-sliced)

```
src/
├── app/                    # application shell
│   ├── App.tsx             # root, providers composed here
│   ├── router.tsx          # React Router data router (routes + loaders)
│   ├── providers/          # QueryClientProvider, ThemeProvider, etc.
│   └── guards/             # route guards (auth/role)
├── theme/                  # central MUI theme (palette, typography, components)
├── lib/
│   ├── api/                # openapi.yml, schema.d.ts (generated), client.ts
│   └── query/              # QueryClient + defaults
├── components/             # shared, generic presentational components
├── features/               # domain features (one folder per feature)
│   └── <feature>/
│       ├── api/            # endpoint wrappers, query keys, DTO→view-model mappers
│       ├── hooks/          # use<Feature> query/mutation hooks
│       ├── components/     # feature components (container + presentational)
│       ├── store/          # feature-local Zustand store(s) — or store.ts for a single store
│       └── README.md       # feature primer (docs/ai/rules/feature-readme.md)
├── test/                   # test setup, MSW server, factories
└── mocks/                  # MSW handlers + browser worker (dev)
e2e/                        # Playwright specs
```

## Layers and boundaries

| Layer                     | Purpose                               | Rule                                                |
| ------------------------- | ------------------------------------- | --------------------------------------------------- |
| Pages/routes              | compose a screen, wire data           | thin; delegate rendering to components              |
| Container components      | fetch via hooks, hold local UI state  | no presentation details                             |
| Presentational components | render props, emit callbacks          | pure, no data fetching — easy to test               |
| Hooks                     | server-state (Query) & reusable logic | one concern per hook                                |
| Stores (Zustand)          | shared client-state only              | no server data (docs/ai/rules/state-management.md) |
| API layer                 | typed client + mappers                | the only place that talks HTTP                      |
| Theme                     | design tokens                         | no magic values in components                       |

## Principles

- **Simplicity first.** No premature abstraction or global store.
- **Presentational/container split** so rendering is testable in isolation.
- **Every screen — with tests (RTL + Playwright), the four states, and a feature README entry.**
- **Server-state in Query, client-state in Zustand/local** — never blurred.

> **Skill:** activate the `architecture-designer` skill for layer-boundary and feature-folder recipes.

<!-- END SOURCE docs/ai/rules/architecture.md -->


<!-- SOURCE docs/ai/rules/surgical-changes.md SHA256 e372b7a9d4725249505803bfe3f454a34fd87f5b3dd213ca96646b1a570b8550 -->

# Surgical changes (minimal, traceable diffs — enforced at the Quality Gate)

A change is correct not only when tests pass, but when the **diff contains nothing the
request didn't ask for**. LLM edits tend to drift: they "improve" adjacent code, reformat
untouched lines, rename things for taste, or delete code they don't fully understand as a
side effect. This rule makes every diff **surgical** — each changed line traces directly to
the user's request. It is the companion to "Simplicity First" (docs/ai/rules/code-style.md)
and the "minimal blast radius" principle (docs/ai/rules/workflow.md): simplicity governs the
code you write, surgicality governs the lines you touch.

## When editing existing code

- **Don't "improve" what you weren't asked to.** No reformatting, no comment rewrites, no
  style tweaks on lines unrelated to the task — even if you'd write them differently.
- **Match the existing style** of the file/feature, not your personal preference. The local
  convention wins.
- **Don't refactor what isn't broken** as a side effect of an unrelated change. A worthwhile
  refactor is its own task/PR, not a rider on a feature.
- **Every changed line traces to the request.** If you can't explain a hunk by pointing at
  the user's ask (or a test it makes pass), it doesn't belong in the diff.

## Comments & code you don't fully understand

- **Do not change or delete comments/code you don't understand** just because they're near
  your edit. If something looks wrong but is orthogonal to the task, **mention it — don't
  touch it**.
- Pre-existing dead code is **reported, not removed**, unless removing it is the task.

## Cleaning up your own mess

- Remove imports/variables/functions/types that **your** change made unused — leaving orphans
  is not "surgical", it's incomplete.
- This is the one cleanup you own: the orphans your edit created, nothing more.

## Relation to other rules

- **Simplicity First** (docs/ai/rules/code-style.md) decides _what code to write_; this rule
  decides _which lines to touch_. Both must hold.
- A deliberately deferred placeholder is still a `// STUB:` with a ledger row
  (docs/ai/rules/no-stubs.md) — surgicality is not an excuse to leave silent debt.
- Unrelated improvements you spot go to `docs/lessons.md` or a follow-up task, never into the
  current diff.

## Rules

- The diff changes only what the request requires; no drive-by reformatting or refactoring.
- Match local style; don't rename/restructure for taste.
- Don't alter or delete comments/code you don't understand — flag, don't touch.
- Remove only the orphans your own change created; leave pre-existing dead code (report it).

## Binds these agents (rule is auto-loaded)

- `react-developer` — keeps edits surgical; removes only self-created orphans; flags unrelated
  issues instead of fixing them inline.
- `react-refactoring-expert` — refactors are explicit, scoped tasks under green tests, never a
  side effect of a feature change.
- `reviewer` — blocks drive-by reformatting, unrequested refactors, deletion of un-understood
  code, and any hunk that doesn't trace to the request.
- `debugger` — the fix changes only what reproduces/repairs the bug, nothing adjacent.

> Goal: every diff is minimal and traceable — each touched line earns its place by serving the
> request, so reviews are fast and changes don't carry hidden, unrequested edits.

<!-- END SOURCE docs/ai/rules/surgical-changes.md -->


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


## Path-scoped rules (pointers)

Read the full source before creating, editing or reviewing a matching file.

- `docs/ai/rules/accessibility.md` — `src/**/*.tsx`, `e2e/**`
- `docs/ai/rules/api-contract.md` — `src/lib/api/**`, `src/features/*/api/**`, `src/mocks/**`, `contract.lock.json`, `scripts/api-pull.mjs`, `scripts/check_contract_sync.sh`, `scripts/check_types_drift.sh`, `**/api_CONTRACT_ISSUES.md`
- `docs/ai/rules/auth.md` — `src/lib/auth/**`, `src/features/auth/**`, `src/app/guards/**`
- `docs/ai/rules/code-style.md` — `src/**/*.ts`, `src/**/*.tsx`, `eslint.config.js`, `tsconfig*.json`
- `docs/ai/rules/component-contract.md` — `src/components/**`, `src/features/*/components/**`, `**/*Page.tsx`
- `docs/ai/rules/dependencies-and-supply-chain.md` — `package.json`, `package-lock.json`, `scripts/npm-audit-exceptions.json`
- `docs/ai/rules/design-reference.md` — `src/theme/**`, `docs/design/**`, `design/**`
- `docs/ai/rules/environment.md` — `.claude/settings.json`, `.mcp.json`, `.env.example`, `.nvmrc`, `scripts/setup-wsl.sh`, `scripts/detect-env.mjs`, `scripts/session-start.mjs`, `scripts/session-start.sh`, `scripts/install.sh`
- `docs/ai/rules/feature-readme.md` — `src/features/*/README.md`, `FEATURE_README.md`, `scripts/check_feature_readmes.sh`
- `docs/ai/rules/forms-and-validation.md` — `**/*Form.tsx`, `**/*Form.test.tsx`, `**/*.schema.ts`
- `docs/ai/rules/i18n-and-formatting.md` — `src/locales/**`, `src/lib/i18n.ts`, `scripts/seed-i18n.py`, `i18n/**`
- `docs/ai/rules/living-plan.md` — `docs/plans/**`, `**/plan.md`
- `docs/ai/rules/mcp-stack.md` — `.mcp.json`
- `docs/ai/rules/node-commands.md` — `package.json`, `package-lock.json`, `Makefile`, `scripts/*.sh`, `scripts/*.mjs`
- `docs/ai/rules/observability-and-errors.md` — `src/main.tsx`, `src/app/App.tsx`, `src/components/RouteFallback.tsx`, `**/*ErrorBoundary*.tsx`, `src/lib/api/client.ts`
- `docs/ai/rules/performance-budgets.md` — `.performance-budget.json`, `vite.config.ts`, `scripts/check_bundle_size.sh`
- `docs/ai/rules/routing-and-data-loading.md` — `src/app/router.tsx`, `src/app/guards/**`, `**/*Page.tsx`, `docs/project-state/routes.json`, `**/routes.json`, `scripts/check_routes_registry.sh`
- `docs/ai/rules/state-management.md` — `src/lib/query/**`, `**/hooks/**`, `**/*Store.ts`, `**/keys.ts`
- `docs/ai/rules/upgrade-policy.md` — `package.json`, `package-lock.json`, `renovate.json`
- `docs/ai/rules/user-guides.md` — `docs/guides/**`, `**/guides_*.md`, `scripts/check_guides_sync.sh`


<!-- END ROLE PACK ui-architect -->
