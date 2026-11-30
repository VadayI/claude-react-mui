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
