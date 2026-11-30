# 0031. File-size limit: 1200 lines for src/ (supersedes 0029)

Status: accepted · 2026-11-29 · supersedes [0029](0029-file-size-limit-800.md)

## Context

Decision D15 of the template plan (stage P08b): the 800-line ceiling still forced splits of cohesive units without improving readability. The limit is raised for both stacks (React and Django) at once.

## Decision

No file under `src/` may exceed **1200 lines** (`wc -l`). Generated files (`src/lib/api/schema.d.ts`, `*.d.ts`) stay exempt. `scripts/check_file_size.sh` and `templates/scripts/check_file_size.sh`: `MAX_LINES` default 800 → 1200. The ⚠️ "approaching" band of `/structure-audit` moves to 1100–1200. Split guidance is unchanged.

## Consequences

- Frontend and backend keep one shared ceiling (1200).
- 1200 is a hard ceiling, not a target; splitting stays driven by responsibility.

## Supersedes

- 0029 (800-line limit).
