# Design standard: agentic-creator-os

ACOS has no UI of its own, so design here means how agents, skills and commands are written. The authority is the `agent-hygiene` skill (`.claude/skills/agent-hygiene/SKILL.md`).

- Every agent file answers six questions: result, triggers, read and write scope, procedure, done condition, boundaries.
- No generated-prestige phrases and no cross-brand canon. A `model` tier is justified in one sentence.
- Lint before a PR: `python3 .claude/ci/agent-lint.py --changed`. CI runs the same ratchet.
- Copy follows `core/policies/human-writing-standard.v1.md` in `starlight-agent-config`.
- Any web surface built from ACOS follows its own repo's `DESIGN.md`.
