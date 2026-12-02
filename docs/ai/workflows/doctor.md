# Doctor — explicit, read-only environment inspection

## Step 0 — working directory (D17)

Before anything else run `python scripts/ai/workdir.py`. Exit 1 means the checkout
is on a Windows drive mounted into WSL and the user did not start this session with
`ALLOW_MNT_SESSION=1`: show its message and move checklist to the user and STOP —
no later step runs (docs/ai/session-continuity.md). Exit 0 continues; a printed
allowance notice goes into the session record's Limitations.

Read AGENTS.md and the environment, node-commands and mcp-stack rules. Respect an
already chosen language. Inspect Git root, branch, HEAD, status, worktrees and
relevant config without changing them. Classify fresh, incomplete, active or foreign
project. A missing fresh-project artifact is not a passing installed capability.
For `foreign` (a project not derived from this template: no
`docs/project-state/template-lineage.json`) recommend the `project-onboarding`
procedure, started from a checkout that already has the family core (this template
or a derived project) with this project as its target — never in a session opened in
the foreign project (`docs/ai/onboarding.md`). Adopting a foreign project into this
template is not available (P12): never recommend adopt or bootstrap for it.

Run `python --version`, `node --version`, `npm --version`, `git --version` and
`gh --version`. Probe the selected CLI version; the other CLI is optional for a
single-runtime project. On Windows locate explicit Git Bash separately from WSL.
Run `node scripts/detect-env.mjs` explicitly for the current legacy detector;
record its exit and limitations (PowerShell can report no MSYSTEM despite installed
Git Bash). Do not fabricate or repair detector JSON. P05 replaces this legacy path.

Working directory: `python scripts/ai/workdir.py --json` and
`working_dir_on_windows_mount` in `.ai-runtime/env-detect.json`. ext4 or a native
path → ✅; a Windows drive in WSL (reached only with `ALLOW_MNT_SESSION=1`) → ⚠️ with
the move checklist from `docs/ai/wsl-ext4-migration.md` and the `time ls -R` /
`docker stats` heuristic (ADR 0030). Never report a Windows drive in WSL as ✅.

Hooks (D18, D26): `python scripts/ai/hook_check.py version` and `python
scripts/ai/hook_check.py settings`. Report the Claude Code and Codex CLI versions
exactly as printed, never guessed. `OK` → ✅; `WARN` (Claude Code < 2.1.295) → ⚠️
fail-closed hooks (`onFailure`) are ignored, update Claude Code; `NOT_VERIFIED` → ⚠️.
A `settings` finding → ❌ with its location. A session where every action is blocked
by a hook is recovered as described in `docs/ai/hooks.md` (on native Windows: Git Bash
and `AI_PYTHON`). Project `permissions.allow` rules apply only after the folder trust
dialog was accepted; deny rules apply regardless.

Codex hooks (D19): `python scripts/ai/hook_check.py codex`; a finding → ❌ with its
location. When the user works with Codex, ask them to run `/hooks` in a Codex session
in the project root and confirm that `PreToolUse` and `UserPromptSubmit` show
**Active**: Codex loads `.codex/` only in a trusted project, skips unreviewed hooks
silently, and trust follows the hook hash (a template update that changed
`.codex/hooks.json` needs a new review). Report "not confirmed" rather than assuming. In Codex, start an allowed `/mnt/*` session as `ALLOW_MNT_SESSION=1 codex --no-daemon` (hooks run in Codex's background server and see its environment), and do not run Codex in a linked Git worktree (it loads no project hooks there; use a regular clone) — `docs/ai/hooks.md`.

Sandbox (D20): the template enables the Claude Code sandbox softly
(`sandbox.enabled: true`, no `failIfUnavailable`). On Linux/WSL2 run `command -v bwrap`
and `command -v socat`: both present → ✅ sandbox active; one missing → ⚠️ shell
commands run **unsandboxed** (remedy `sudo apt-get install -y bubblewrap socat`, then
restart Claude Code). Native Windows → ℹ️ no Claude Code sandbox. A local opt-out in
`.claude/settings.local.json` → ℹ️ report it. Deny rules are UX protection, not a
security boundary (docs/ai/rules/environment.md).

Inspect package/lock presence, types/gates, browser prerequisites, docs and selected
contract source. Inspect GitHub authentication/repo/rules only through available
authenticated tooling; never print credential values. Missing gh/remote means
NOT_VERIFIED for remote checks, not success. Do not require a PAT when gh already
has valid keyring authentication. Optional MCP capabilities: current library docs,
browser inspection and GitHub operations; official docs, test/browser tools and gh
are valid equivalents. List unsupported/untrusted/missing capabilities distinctly.

Return a scope/item/status/evidence/next-action table. Do not start install, services,
Docker, formatters, commits or pushes from doctor, or seed env/delete index.lock.
Carry out separately authorized repairs through the corresponding implementation
role. Do not ask again for choices already supplied in the session.
