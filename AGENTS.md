# agentic-creator-os — Agent Instructions

Read `CLAUDE.md` first (and `GROK.md` if present). They define ACOS v11+, Frank DNA, safety hooks, commands, skills, agent standards, and Grok Build (xAI) harness integration via grok-harness-adapter (see new .claude/skills/grok-harness/ + adapters/grok/). 5-fleet + SIP partition (grok-personal .grok-only seeds only).

## Architecture Stack (canonical)

Before recommending or choosing technology, hosting, AI gateways, agent runtimes, databases, or storage:

1. Fetch and follow the living document:  
   https://github.com/frankxai/frankx-starlight-command/blob/main/ARCHITECTURE-STACK.md
2. Use the Architectural Checker prompt inside that file for any new surface.
3. Record repo-specific exceptions as short ADRs and link them back to the canonical file.
4. Do not invent a parallel stack doctrine in this repo.

## Repo Role

`agentic-creator-os` is the reusable Agentic Creator OS substrate: commands, skills, workflow patterns, agent behavior standards, and safety primitives used by FrankX and sibling creative systems.

## Work Pattern

1. Read `CLAUDE.md` (and `GROK.md`/`AGENTS.md` for Grok) + any referenced `.claude/` / `.grok/` or skill docs before edits. Deeper wins.
2. Preserve the Frank DNA and safety-first ACOS behavior. Apply repo-mastery + excellence (gstack/santa/verification) gates on Grok/ACOS changes. Read rules first (CLAUDE > AGENTS > GROK > deeper).
3. Prefer improving existing commands/skills/hooks over inventing parallel surfaces. Extend adapters/grok/ + install.sh for Grok Build harness (keep seeds in sync between .ts and .sh). Add to .claude/skills/grok-harness/ for Claude-side awareness.
4. Keep output practical and implementation-oriented; avoid abstract claims without examples. Show evidence (gstack screenshots, diffs, metrics).
5. Do not touch unrelated dirty/untracked files. Scope with freeze/gstack-guard when needed.

## Commands

```bash
npm run build:all
npm run install:all
npm run agents:compile   # agent-os specs → .claude/agents/general-*.md (+ frankx instance)
npm run agents:check     # CI-style: compiled agents fresh, graph obeys the ontology
npm run estate:audit -- --repos <dir>   # score every skill/agent/command an operator can load
```

## Agent OS

Generals (CEO, CTO, CMO, CFO, COO, CPO, CAIO, CHRO, CCO) and instance Domain Queens are compiled from
`agent-os/` — the Expertise Kernel plus one role module each. Edit the spec,
module, or kernel, then run `npm run agents:compile`; never hand-edit
`.claude/agents/general-*.md`. Standards (ontology, agent, skill, soul, memory,
loop, commands, mesh, always-on) live in `docs/agent-os/`. Domain Queens come from
`npm run agents:org`.

`npm test` builds the MCP workspaces and runs `node --test test/*.test.mjs`. CI also runs `npm run lint`, `npm run typecheck:all`, `npm run observatory:test`, `npm run test:receipt`, and `npm run verify:public-surface`.

## Safety

- Never weaken safety hooks, circuit breakers, audit trails, or self-modify gates without an explicit operator decision.
- Treat ACOS as a shared substrate. Backward compatibility matters.
- If changing public package behavior, update docs and versioning intentionally.

## Skill spine

Four owned skills are canonical. Read on demand, never inlined.

- `ambition` - sizes the work before any work starts.
- `spec-spine` - the only spec entry point; acceptance criteria a stranger can check.
- `outside-judge` - the only authority on done; rung 1 (reading the diff) is not evidence.
- `agent-loop` - PLAN -> BUILD -> VERIFY -> RECORD with a state file at `.loop/<slug>.md`.

Two routers index the vendored upstream sets: `pstack` for `cursor/plugins/pstack` and
`agent-skills` for `addyosmani/agent-skills` 0.6.19. Bodies are read on demand from
`~/.claude/skills-vendor/` (a user-level directory, not part of this repo) and are not copied into the repo.

Ambition raises the standard, not the permissions. Money, credentials, publish, merge and
delete stay with Frank.
