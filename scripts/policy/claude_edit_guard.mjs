// PreToolUse early feedback for the vendored contract artifact (Claude Code and Codex CLI).
// Arbitrary shell writes bypass this parser; Git and CI drift gates remain required.
// Claude: exit 2 with the reason on stderr. Codex (`--runtime codex`): JSON decision on
// stdout and exit 0 — PowerShell on Windows reports exit 2 as 1, which Codex lets through
// (D19, docs/ai/hooks.md).
import { readFileSync } from 'node:fs';
import path from 'node:path';

const runtime = process.argv.includes('--runtime') ? process.argv[process.argv.indexOf('--runtime') + 1] : 'claude';
let eventName = 'PreToolUse';

const protectedSuffix = 'src/lib/api/openapi.yml';
const pathKeys = new Set(['file_path', 'notebook_path', 'path', 'old_path', 'new_path', 'source_path', 'destination_path']);
const patchKeys = new Set(['patch', 'diff', 'patch_text']);

function fail(reason) {
  const text = `[protected-edits] ${reason}`;
  if (runtime === 'codex') {
    // Codex: decyzja w JSON (tylko ASCII), kod 0; pola continue/stopReason są tu zabronione.
    const decision = eventName === 'PreToolUse'
      ? { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: text } }
      : { decision: 'block', reason: text };
    process.stdout.write(`${JSON.stringify(decision).replace(/[\u007f-\uffff]/g, c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)}\n`);
    process.exitCode = 0;
    return;
  }
  process.stderr.write(`${text}\n`);
  process.exitCode = 2;
}

function matchesSuffix(normalized) {
  return normalized === protectedSuffix || normalized.endsWith(`/${protectedSuffix}`);
}

// Ścieżka względna liczy się od bieżącego katalogu sesji (pole cwd payloadu), nie od korzenia:
// po `cd src/lib` patch na `api/openapi.yml` to nadal chroniony plik (D18).
function isProtected(value, cwd) {
  if (typeof value !== 'string') return false;
  const normalized = path.posix.normalize(value.trim().replace(/^['"]|['"]$/g, '').replaceAll('\\', '/'));
  if (matchesSuffix(normalized)) return true;
  if (normalized.startsWith('/') || /^[A-Za-z]:\//.test(normalized)) return false;
  return matchesSuffix(path.posix.normalize(`${cwd}/${normalized}`));
}

function patchPaths(patch) {
  const paths = [];
  let sawPatch = false;
  for (const line of patch.split(/\r?\n/)) {
    if (line === '*** Begin Patch' || line.startsWith('diff --git ')) sawPatch = true;
    const match = line.match(/^(?:\*\*\* (?:Add File|Delete File|Update File|Move to): |\+\+\+ |--- |rename from |rename to )(.+)$/);
    if (match && match[1] !== '/dev/null') {
      const name = match[1].replace(/^[ab]\//, '').trim();
      if (name) paths.push(name);
    }
  }
  if (sawPatch && paths.length === 0) throw new Error('patch has no recognized file path');
  return paths;
}

function collectPaths(value, paths) {
  if (Array.isArray(value)) {
    for (const item of value) collectPaths(item, paths);
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (pathKeys.has(key) && typeof child === 'string') paths.push(child);
      if ((key === 'file_paths' || key === 'paths') && Array.isArray(child)) {
        paths.push(...child.filter(item => typeof item === 'string'));
      }
      if (patchKeys.has(key) && typeof child === 'string') paths.push(...patchPaths(child));
      if (typeof child === 'object') collectPaths(child, paths);
    }
  }
}

try {
  const payload = JSON.parse(readFileSync(0, 'utf8'));
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('invalid payload object');
  if (typeof payload.hook_event_name === 'string' && payload.hook_event_name) eventName = payload.hook_event_name;
  const name = payload.tool_name;
  const input = payload.tool_input;
  if (typeof name !== 'string' || !input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('missing tool name/input');
  }
  const editTools = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit']);
  let paths = [];
  if (editTools.has(name)) {
    collectPaths(input, paths);
    if (paths.length === 0) throw new Error('edit payload has no recognized file path');
  } else if (name === 'apply_patch') {
    // Codex: osobne narzędzie apply_patch, patch w tool_input.command (D19).
    if (typeof input.command !== 'string') throw new Error('apply_patch payload has no patch');
    paths = patchPaths(input.command);
    if (paths.length === 0) throw new Error('apply_patch command has no recognized file path');
  } else if (name === 'Bash' || name === 'PowerShell') {
    // PowerShell jak Bash: rozpoznawany jest tylko apply_patch; dowolne zapisy z powłoki pokrywają deny i sandbox.
    const command = input.command;
    if (typeof command !== 'string') throw new Error(`${name} payload has no command`);
    if (!/\bapply_patch\b/.test(command)) process.exit(0);
    paths = patchPaths(command);
    if (paths.length === 0) throw new Error('apply_patch command has no recognized file path');
  } else {
    process.exit(0);
  }
  const cwd = (typeof payload.cwd === 'string' && payload.cwd ? payload.cwd : process.cwd()).replaceAll('\\', '/');
  if (paths.some((item) => isProtected(item, cwd))) fail('BLOCKED direct edit of src/lib/api/openapi.yml; use npm run api:pull.');
} catch (error) {
  fail(`Cannot verify edit payload: ${error.message}`);
}
