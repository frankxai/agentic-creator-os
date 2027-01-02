---
name: verify
description: Proves a change in agentic-creator-os works by running the same checks CI runs, plus the agent-hygiene and estate-guard scans. Use before saying a change is done, before marking a PR ready, and whenever someone asks "did you check it".
metadata:
  owner: Frank
  status: active
  defers_to: outside-judge
---

# Verify agentic-creator-os

This is the repo-specific half of `outside-judge`. `outside-judge` says what counts as proof; this file says which commands produce it here. Report the evidence rung you reached. Reading the diff is rung 1 and is not evidence.

ACOS ships MCP servers, skills, agents, hooks and an installer. There is no web UI, so "see it running" means running the code path over its real interface.

## 1. Static checks (always)

```
npm ci --no-audit --no-fund
npm run verify:public-surface
npm run lint
npm run typecheck:all
```

## 2. Build and tests (what CI runs)

```
npm run build:all
node --test test/*.test.mjs
npm run observatory:test
npm run test:receipt
```

For an agent, skill or command file, also run the checks CLAUDE.md names:

```
python3 .claude/ci/agent-lint.py --changed
npm run agents:check
node .claude/ci/estate-guard-scan.mjs --root .
```

Run the estate-guard scan whenever the change touches workflows, hooks, settings, MCP configs, skills or API routes. It must report no high finding.

## 3. See it running

`node --test test/*.test.mjs` starts every MCP server over stdio and calls it, so a green run is the live check for server changes. For packaging changes also run `node --test test/package-pack.test.mjs`. For installer changes, run `./install.sh` against an empty temporary directory, then read what it wrote. Say which of these you ran.

## 4. Measure the targets

Run each command in the Targets table of `docs/standards/PRODUCT.md` and paste the number next to its target. A missed target is a failed verification even when every test is green.

## 5. Report

One block, in this order: what changed, commands run with results, evidence rung, targets measured, what was not checked. Anything not run is named as not run. Finish with `Verified: <command> → <result>`, which the agent-hygiene Stop hook looks for.

## When verification fails

Fix the cause and run the failing step again. After two failed fixes for the same step, stop and report what is known. For every piece of context that would have prevented the miss, propose one line for `CLAUDE.md`.
