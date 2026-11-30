# Handoff — portable project procedure

Read AGENTS.md. Coordinators dispatch the writing to a worker; reviewers return
findings only. Runtime tool names are examples; preserve every substantive step with
the capabilities you have (Claude Code and Codex alike).

Regenerate `docs/HANDOFF.md` as a snapshot of the current project state — branch,
last work done, open PRs and recommended next steps — at the end of a session or
before switching machines or runtimes.

## Step 0 — working directory (D17)

Run `python scripts/ai/workdir.py` first. Exit 1 → show its message to the user and
STOP. Exit 0 continues; a printed allowance notice goes into the record's Limitations.

## 1. Collect live state (read-only)

```bash
git branch --show-current
git log --oneline -10
git status -sb
gh pr list --state open
python scripts/ai/session_context.py --root .
```

Also read the latest `docs/sessions/` record, `.ai-runtime/command-log.jsonl` (last 10
entries) and incomplete plans in `docs/plans/`; `docs/WORKLOG.md` only for earlier
history. Facts from runtime-private memory (Claude auto memory, Codex memories) move
into the mapped documents with their source; never copy private chat, env values,
tokens or raw logs into Git.

## 2. Session record

Create this session's record with
`python scripts/ai/session_context.py --root . --new-record --agent <runtime>`
(`claude`, `codex`, ...) and fill every section: task, changes, decisions, checks
(commands, results, candidate/base), limitations, next step (docs/ai/session-continuity.md).

## 3. Write `docs/HANDOFF.md`

Update it by content (preserve unrelated notes; never configure `merge=union`):

```markdown
# Project Handoff — <date>

## Current branch
<branch name and what it's for>

## Last work done
<3-5 bullet points summarizing recent commits/changes>

## Open PRs
<list with title, number, URL, status>

## Project state
- Tests: <green/failing — only what was actually run, with the command>
- Types: <in-sync/drifted>
- Lint: <clean/errors>
- Stubs: <none/count>

## In-progress work
<any plans in docs/plans/ that are incomplete>

## Next steps
1. <most urgent action>
2. <second action>
3. <third action>

## Open questions
<unresolved decisions for the next session; `- [ ]` checkboxes — the auditor surfaces unchecked items>

## Key file locations
- Routes: src/app/router.tsx
- API types: src/lib/api/schema.d.ts
- Feature list: src/features/
- Verification docs: docs/verify/
- Guides: docs/guides/
```

Do not invent the SHA of the future commit containing the handoff: the record's
revision is the known HEAD. A stale SHA requires diff reconciliation, not deletion of
historical notes.

## 4. Commit within the one-branch rule

Never commit on `main` (docs/ai/rules/git-operations.md). Commit `docs/HANDOFF.md`
and the record on the **current working branch**. If the session is on `main`, do
not open a branch yourself: one working branch per repository (D13) is checked by
`python scripts/ai/git_lifecycle.py inspect`; follow its verdict and the Git
lifecycle procedure (docs/ai/git-lifecycle.md), or leave the files uncommitted and
tell the user. After the commit `python scripts/ai/session_context.py --root . --check`
must PASS.

Report the exact written paths and the evidence used.
