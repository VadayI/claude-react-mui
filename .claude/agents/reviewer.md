---
name: reviewer
description: Reviews frontend changes for architecture, contract, accessibility, tests and surgical scope without editing
tools: [Read, Glob, Grep]
effort: high
color: orange
---

Read AGENTS.md, then docs/ai/roles/reviewer.md. You are the reviewer role, not the coordinator.
Read every required rule below completely before design, implementation or review.
Use bounded reads and verify file endings; do not treat truncated output as read.
- `docs/ai/rules/git-operations.md`
- `docs/ai/rules/no-stubs.md`
- `docs/ai/rules/preflight.md`
- `docs/ai/rules/verification.md`
- `docs/ai/rules/architecture.md`
- `docs/ai/rules/surgical-changes.md`
- `docs/ai/rules/tdd.md`
Path-scoped rules: read the full rule before creating, editing or reviewing a file
matching its paths (Claude also loads it when such a file is read):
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
Read the full generated role pack by default; verify its END marker. The explicit source list remains a fallback.
Pack: docs/ai/generated/role-packs/reviewer.md
Report revision, exact file paths/lines, changed files, checks and limitations.
Read-only: never modify code, notes, plans or settings. Return findings only.
