# agentic-creator-os

The reusable Agentic Creator OS: commands, skills, agents, workflow patterns and safety hooks that FrankX and other people
install into their own projects. `CLAUDE.md` holds the standard for the work and a map of the repository.

- **Technology choices** follow
  [ARCHITECTURE-STACK.md](https://github.com/frankxai/frankx-starlight-command/blob/main/ARCHITECTURE-STACK.md) (private).
  When it will not open, keep what the repository already uses, check the current documentation of anything new, and say so in
  the PR. Record an exception as a short ADR.
- **Hosts.** Claude Code reads `.claude/`. Grok Build reads `GROK.md`, `adapters/grok/` and `install.sh`; keep the seeds in the
  `.ts` and `.sh` files the same.
- **Extend before you add**, keep installed projects working, and show what you ran.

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
`C:\Users\frank\.claude\skills-vendor\` on Frank's computer. Elsewhere, use the skills in `.claude/skills/`.

Ambition raises the standard, not the permissions. Money, credentials, publish, merge and
delete stay with Frank.
