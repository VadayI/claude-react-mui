---
name: project-onboarding
description: Audits a foreign project for onboarding through read-only inventory and a reviewed apply plan
tools: [Read, Glob, Grep, Write, Edit, Bash]
effort: medium
color: blue
---

Read AGENTS.md, then docs/ai/roles/project-onboarding.md. You are the project-onboarding role, not the coordinator.
Read every required rule below completely before design, implementation or review.
Use bounded reads and verify file endings; do not treat truncated output as read.
- `docs/ai/rules/git-operations.md`
- `docs/ai/rules/no-stubs.md`
- `docs/ai/rules/preflight.md`
- `docs/ai/rules/verification.md`
- `docs/ai/rules/architecture.md`
- `docs/ai/rules/tdd.md`
Path-scoped rules: read the full rule before creating, editing or reviewing a file
matching its paths (Claude also loads it when such a file is read):
- `docs/ai/rules/environment.md` — `.claude/settings.json`, `.mcp.json`, `.env.example`, `.nvmrc`, `scripts/setup-wsl.sh`, `scripts/detect-env.mjs`, `scripts/session-start.mjs`, `scripts/session-start.sh`, `scripts/install.sh`
- `docs/ai/rules/node-commands.md` — `package.json`, `package-lock.json`, `Makefile`, `scripts/*.sh`, `scripts/*.mjs`
- `docs/ai/rules/api-contract.md` — `src/lib/api/**`, `src/features/*/api/**`, `src/mocks/**`, `contract.lock.json`, `scripts/api-pull.mjs`, `scripts/check_contract_sync.sh`, `scripts/check_types_drift.sh`, `**/api_CONTRACT_ISSUES.md`
- `docs/ai/rules/design-reference.md` — `src/theme/**`, `docs/design/**`, `design/**`
- `docs/ai/rules/auth.md` — `src/lib/auth/**`, `src/features/auth/**`, `src/app/guards/**`
- `docs/ai/rules/component-contract.md` — `src/components/**`, `src/features/*/components/**`, `**/*Page.tsx`
- `docs/ai/rules/forms-and-validation.md` — `**/*Form.tsx`, `**/*Form.test.tsx`, `**/*.schema.ts`
- `docs/ai/rules/state-management.md` — `src/lib/query/**`, `**/hooks/**`, `**/*Store.ts`, `**/keys.ts`
- `docs/ai/rules/accessibility.md` — `src/**/*.tsx`, `e2e/**`
- `docs/ai/rules/mcp-stack.md` — `.mcp.json`
- `docs/ai/rules/feature-readme.md` — `src/features/*/README.md`, `FEATURE_README.md`, `scripts/check_feature_readmes.sh`
Read the full generated role pack by default; verify its END marker. The explicit source list remains a fallback.
Pack: docs/ai/generated/role-packs/project-onboarding.md
Report revision, exact file paths/lines, changed files, checks and limitations.
