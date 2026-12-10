---
model: haiku
---

Report installed vs expected Claude plugins and print paste-ready `/plugin install` commands for any that are missing.

## Log

```bash
node scripts/log-cmd.mjs /plugins "$ARGUMENTS"
```

## Steps

### 1. Required plugin baseline

The committed baseline (`.claude/settings.json` `enabledPlugins`, ADR 0032, D24):
| Plugin | Purpose |
|---|---|
| `playwright@claude-plugins-official` | E2e test integration, running design inspection |
| `github@claude-plugins-official` | GitHub MCP (PRs, reviews) |
| `context7@claude-plugins-official` | Up-to-date library docs |

Optional (personal/global, not committed):

- `superpowers@claude-plugins-official` — workflow skills (personal; report as personal, not missing).
- `claude-hud@claude-hud` — HUD UI for monitoring sessions.

Intentionally NOT in the baseline (covered by project agents):

- `code-review`, `code-simplifier` — replaced by `reviewer`, `security-scanner`, `react-refactoring-expert`.

### 2. Read installed plugins

Read `.claude/settings.json` `enabledPlugins`. Cross-reference against the baseline table above.

### 3. Check for MCP conflicts

Verify that `github` and `context7` are not enabled both via plugin AND via `.mcp.json` `enabledMcpjsonServers`. Dual registration causes duplicate tool names. Report any conflict and explain how to disable one path. The `.mcp.json` fallback servers are pinned (`github-mcp-server:v2.3.0`, `@upstash/context7-mcp@4.9.8`); context7 reads `CONTEXT7_API_KEY` from the environment, never from a command-line argument.

### 4. Report

Print a status table:
| Plugin | Expected | Installed | Status |
|---|---|---|---|

For each missing plugin, print the exact install command:

```
/plugin install <plugin-name>
```

### 5. Token reminder (no values)

Remind the user that even with plugins installed, the following env vars must be set:

- `GITHUB_PERSONAL_ACCESS_TOKEN` — GitHub MCP + `gh` CLI auth.
- `CONTEXT7_API_KEY` — Context7 library doc lookups.

Never print token values.

<!-- last reviewed: 2026-12-10 (P12 W1: D24 baseline, ADR 0032) -->
