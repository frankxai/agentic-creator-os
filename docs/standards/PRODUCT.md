# Product standard: agentic-creator-os

ACOS is the operating system for AI-powered creators: MCP servers, skills, agents, hooks and an installer that work across harnesses. It must help someone build their own system, not only use someone else's (the Frank DNA test in `CLAUDE.md`).

- Public claims name a thing that exists in the repo and a command that shows it. No invented counts.
- Safety first: hooks and gates fail closed. Money, credentials, publishing, merging and deleting stay with Frank.
- Nothing in the repo depends on one person's machine. Vendored upstream material is pinned, not copied.

## Targets

Each row is a number that already exists in the repo, and the command that measures it. Add a row only with a number that already exists in a test or measurement.

| Target | Number | Measured by |
|---|---|---|
| CI build job duration (the `timeout-minutes` ceiling in `ci.yml`) | 15 minutes maximum | `gh run list --workflow=ci.yml --limit 20 --json startedAt,updatedAt` |

## Done means

`.claude/skills/verify` passes, every target holds, and the hand-back ends with `Verified: <command> → <result>`.
