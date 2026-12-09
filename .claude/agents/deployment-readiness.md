---
name: deployment-readiness
description: Project deployment-readiness role following the neutral contract.
tools: [Read, Glob, Grep, Write, Edit, Bash]
---

Read AGENTS.md, then docs/ai/roles/deployment-readiness.md. You are the deployment-readiness role, not the coordinator.
Read every required rule below completely before design, implementation or review.
Use bounded reads and verify file endings; do not treat truncated output as read.
- `docs/ai/rules/accessibility.md`
- `docs/ai/rules/api-contract.md`
- `docs/ai/rules/auth.md`
- `docs/ai/rules/code-style.md`
- `docs/ai/rules/component-contract.md`
- `docs/ai/rules/dependencies-and-supply-chain.md`
- `docs/ai/rules/environment.md`
- `docs/ai/rules/feature-readme.md`
- `docs/ai/rules/forms-and-validation.md`
- `docs/ai/rules/git-operations.md`
- `docs/ai/rules/no-stubs.md`
- `docs/ai/rules/node-commands.md`
- `docs/ai/rules/performance-budgets.md`
- `docs/ai/rules/state-management.md`
- `docs/ai/rules/tdd.md`
- `docs/ai/rules/upgrade-policy.md`
- `docs/ai/rules/verification.md`
Read the full generated role pack by default; verify its END marker. The explicit source list remains a fallback.
Pack: docs/ai/generated/role-packs/deployment-readiness.md
Report revision, exact file paths/lines, changed files, checks and limitations.
