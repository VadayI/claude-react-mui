# 0032. Plugin and MCP baseline (D24)

Status: accepted · 2026-12-10 (P12 W1, plan v2) · family decision D24; contract — ADR 0012, Django — ADR 0031

## Context

The React template never committed a plugin baseline: `.claude/settings.json` had no
`enabledPlugins`, while `/plugins` and `/config-check` expected
`superpowers@superpowers-marketplace`, `playwright`, `github` and `context7`. The
`.mcp.json` note referred to "ADR 0011", which in this repository is the config
baseline ADR, not a plugin decision. The MCP servers in `.mcp.json` had no version
pins, and context7 received its key as a command-line argument (visible in process
listings and logs).

The family decision D24 (implementation plan §21.1, variant B) sets one plugin and MCP
policy for all three templates.

## Decision

1. **Committed baseline:** `github@claude-plugins-official`,
   `context7@claude-plugins-official` and `playwright@claude-plugins-official` in
   `.claude/settings.json` `enabledPlugins` (`playwright` — the template has browser
   E2E and running-design inspection).
2. **Personal plugins:** `superpowers`, `claude-hud` and other workflow plugins belong to
   user settings. They are never committed; `/plugins` and `/config-check` report them as
   personal, not as missing.
3. **`.mcp.json` is a pinned fallback, never enabled together with the plugin for the same
   MCP:** `ghcr.io/github/github-mcp-server:v2.3.0`, `@upstash/context7-mcp@4.9.8`. Pins
   move only with a template release (reviewed diff; Renovate may propose the bump).
4. **Secrets through the environment:** `GITHUB_PERSONAL_ACCESS_TOKEN` and
   `CONTEXT7_API_KEY` come from the environment; context7 reads `CONTEXT7_API_KEY` from
   `env`, no `--api-key` argument.
5. **No session model:** `.claude/settings.json` has no `model` key (D22.3); roles
   declare `effort` (`docs/ai/model-effort.md`, core ADR 0004).
6. **Local plugin-independent core:** every gate, workflow and role works without any
   plugin (`docs/ai/rules/mcp-stack.md` lists the CLI and documentation equivalents).

## Consequences

- **+** One baseline in three repositories; settings, `.mcp.json`, `/plugins`,
  `/config-check`, `environment.md` and `mcp-stack.md` agree.
- **+** Reproducible MCP servers; no key in process arguments.
- **−** Pins age; they are refreshed with template releases.
- **NOT_VERIFIED:** a fresh derived project shows the D24 baseline in `/plugin`, and
  context7 starts with the key from `env` — manual acceptance W1 (e).
