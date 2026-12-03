# Deployment readiness — portable React procedure

Read AGENTS.md. Coordinators delegate; an assigned worker executes within its scope. Runtime tool names are examples; preserve all substantive steps using available capabilities.

Decide whether one exact frontend revision, artifact and configuration may be
deployed for one saved deployment profile, and afterwards whether
the deployed state holds. Readiness **never deploys**. Logic, statuses and limits
are defined in `docs/ai/readiness.md` and ADR 0003
(`docs/ai/decisions/0003-deployment-readiness.md`); this procedure orders the
steps and maps them onto this template. Role: `deployment-readiness`
(`docs/ai/roles/deployment-readiness.md`).

## Step 0 — this session (D17)

Run `python scripts/ai/workdir.py`. Exit 1: show its message and move checklist
to the user and STOP. For Codex start with `--no-daemon` from a normal clone,
never from a linked worktree.

## Rules for the whole procedure

- You never run `docker`, `ssh`, `curl` against a target or the full runner
  yourself. You render commands; the user runs them and shows
  the output; you record it.
- Never read a real `.env` and never print secret values; notes hold non-secret
  output only (`add-evidence` refuses secret patterns).
- Never invent a PASS. A rule without shown output stays NOT_VERIFIED.
- The user's machine runs other projects. Never suggest commands that stop
  containers you did not start or the whole runtime (`docker stop`/`rm` of
  foreign containers, restarting Docker Desktop, `wsl --shutdown`). Never assume a
  fixed host port is free: publish targets as `-p 127.0.0.1::<container port>`
  and read the address with `docker port`, or let a script pick a free port.
- Run/stop evidence must show the stop: after stopping, the address refuses
  connections and nothing listens on the port. Stop by the port or the container
  name, not only a wrapper process (`npx`, shell).
- Writes: only `.ai-runtime/readiness/**`, `docs/deploy/evidence/**`,
  `docs/deploy/readiness/**`, and `deployment.<name>` in
  `docs/project-state/project.json` after the user agreed to the shown diff. No
  application code, nginx, Dockerfile or environment changes.

## React specialization

- Artifact: `git-tree` by default (the image builds from the revision), or
  `--artifact dir:dist` after `npm run build` of the exact revision (digest of
  the emitted files), or `--artifact image:sha256:<digest>` when the user gives
  the built image digest. `config_files`: for example `Dockerfile`,
  `deploy/nginx.conf`, `docker-compose.staging.yml`, `.env.example` — never a
  real `.env*`. `VITE_*` values are public by construction; secrets never
  belong in them.
- Runner bindings: `templates/ai/readiness-bindings.json` (`full_profile`,
  `build`, `contract_integrity`, `react_bundle_secrets`, `react_critical_e2e` →
  `templates/ai/checks/react.json`). `react.bundle-secrets` builds the exact
  candidate and scans `dist/` for secret-named files and narrow secret
  patterns, never printing a match.
- Manual evidence: `react_api_target` (the target API URL from non-secret
  config plus the contract-sync result), `react_spa_routing` (nginx
  `try_files` in `config_files`), `react_cache_assets` (cache headers and hashed
  asset names), `react_previous_build` (where the previous build or image is
  kept and the restore command), `run_stop`, `startup_health`.
- Target evidence (post-deploy, `--source target`): `target_smoke` — `curl -fsS
  https://<STAGING_HOST>/` plus a deep link (SPA fallback) and the deployed
  revision (TTL one hour); `react_auth_cors` — a login in the browser or a
  `curl -i -X OPTIONS` CORS preflight against the API with the frontend origin;
  `tls_ingress` when the profile is public.
- A frontend profile never proves the backend; the API it calls has its own
  Django readiness profile.

## Input

Ask, without defaults, for:

1. the saved profile name (or the data to create one: target, exposure, data,
   non-secret `config_files`);
2. the phase: `pre_deploy` or `post_deploy`;
3. for `post_deploy`, the deployed address (`<STAGING_HOST>`), the API origin
   and how the deployed revision is shown.

## Steps

1. **Project and maturity.** Read `docs/project-state/project.json`. If `plan`
   stops for maturity, run `python scripts/ai/readiness_run.py migrate-maturity`,
   show the proposal (stage plus `legacy` floor) and write it into
   `project.json` only after the user agreed. If the profile is missing:
   `readiness_run.py save-profile --name <n> --target … --exposure … --data …
   --config-file …`, show the diff, rerun with
   `--yes` only after explicit consent.
2. **Plan.** On a clean checkout of the exact revision:
   `python scripts/ai/readiness_run.py plan --profile <n> --phase <phase> [--artifact …]`.
   A modified tracked file or another `HEAD` is a STOP: ask the user to commit or
   check out the revision. Show the run ID and the commands files.
3. **Runner (D12).** Give the user the runner command from `commands.sh` /
   `commands.ps1` (or ask for the GitHub Actions artifact of the same commit:
   `gh run download`). Then
   `readiness_run.py ingest-runner --run <run> --result <file> --source local|github`.
   A result for another commit or catalog is refused; ask for the right one.
4. **Manual and target evidence.** For each remaining rule give the user the
   concrete command from the specialization above (for example the nginx
   configuration excerpt, the previous build location, a `curl` of a deep link);
   save the non-secret
   output as `docs/deploy/evidence/<n>/<rule>.md`; record it with
   `add-evidence --source manual|target --status … --recorded-by deployment-readiness`.
   Without access to the target the rule stays NOT_VERIFIED with its command.
5. **Verdict and report.** `readiness_run.py verdict --run <run>` then
   `readiness_run.py report --run <run>`. Fill only the agent sections of
   `docs/deploy/readiness/<n>.md` (run/stop/rollback with the previous build or
   image, risks,
   recommendations), in English; never edit generated blocks. Exit 1 from
   `report` means an edited block: show `<n>.md.readiness-proposed`.
6. **Handoff (P11-12).** Pre-deploy READY/READY_WITH_LIMITATIONS: `devops` may
   deploy this exact revision and config; otherwise list the blockers and
   NOT_VERIFIED items and STOP. After the user deployed: rerun this procedure
   with `--phase post_deploy` and record the smoke and CORS output.
7. **Summary.** Reply in the user's language: profile, run ID, verdict per
   phase, blockers, NOT_VERIFIED items with their commands, the report path and
   the next step. State that nothing was deployed.

<!-- last reviewed: 2026-12-02 (P11: deployment-readiness workflow, D25.4) -->
