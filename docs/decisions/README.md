# Architecture Decision Records (index)

ADRs are immutable, numbered decisions. Numbers are never reused; a superseded ADR stays on disk and
its successor references it.

## Reserved / skipped numbers

Some early numbers were reserved during planning and never published; they are intentionally absent
(not lost): **0004, 0006, 0010, 0012**. Do not reuse them — a new ADR takes the next free number after
the highest existing one.

## Index

| ADR | Title |
|-----|-------|
| 0001 | TDD double-loop at the UI boundary |
| 0002 | Node-based env detection |
| 0003 | Bootstrap command + resume mode |
| 0005 | Drop Windows-native shell (WSL2 required) (amended by 0028) |
| 0007 | Frontend as a separate repo |
| 0008 | Manual repo + fine-grained PAT |
| 0009 | `/mnt` working dir supported (superseded by 0030) |
| 0011 | Config baseline (plugins / MCP) |
| 0013 | File-size limit 400 (superseded by 0029) |
| 0014 | Update-from-template |
| 0015 | Stack: React + MUI + TanStack Query + Zustand (React pin superseded by 0024; MUI pin superseded by 0025; Router pin superseded by 0026) |
| 0016 | Accessibility mandatory |
| 0017 | Server- vs client-state |
| 0018 | Auth mode session/CSRF (superseded by 0021) |
| 0019 | Upgrade Vite 8 / Vitest 4 / Node 20 floor (Node floor superseded by 0023) |
| 0020 | External OpenAPI contract (Variant A) |
| 0021 | Auth Bearer/JWT default (supersedes 0018) |
| 0022 | Bump contract pin to v0.2.0 (auth path rename) |
| 0023 | Upgrade TS 6 / Node 24 floor / ESLint 10 |
| 0024 | Upgrade React 18.3 → 19 |
| 0025 | Upgrade Material UI 6 → 9 |
| 0026 | Upgrade React Router 6 → 7 (+ route-level code-splitting) |
| 0027 | Design reference: fidelity levels, live-URL inspection, and the stack-translation mandate |
| 0028 | Support native Windows via Git Bash (amends 0005) |
| 0029 | File-size limit 800 (supersedes 0013; superseded by 0031) |
| 0030 | WSL ext4 working clone; agent sessions on `/mnt` only with explicit permission (supersedes 0009) |
| 0031 | File-size limit 1200 (supersedes 0029) |
| 0032 | Plugin and MCP baseline (D24): github/context7/playwright committed, superpowers personal, pinned `.mcp.json`, context7 key through env |

> Index added in the 2026-06-16 template audit. Keep in sync when adding an ADR.
