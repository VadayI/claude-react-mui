---
paths:
  - ".claude/settings.json"
  - ".mcp.json"
  - ".env.example"
  - ".nvmrc"
  - "scripts/setup-wsl.sh"
  - "scripts/detect-env.mjs"
  - "scripts/session-start.mjs"
  - "scripts/session-start.sh"
  - "scripts/install.sh"
---

<!-- Generated path-scoped rule — do not edit. SOURCE docs/ai/rules/environment.md SHA256 f34cd466f9c6bd95d9584944aa10a720e00b7e8f86502587106268092eebff64 -->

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
implementations, with documented CLI/browser/official-doc equivalents. The
committed plugin baseline is `github`, `context7` and `playwright` from
`claude-plugins-official` (ADR 0032, D24); personal plugins such as `superpowers`
stay in user settings. The pinned `.mcp.json` servers are an alternative to a
plugin, never both; context7 reads `CONTEXT7_API_KEY` from the environment.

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
