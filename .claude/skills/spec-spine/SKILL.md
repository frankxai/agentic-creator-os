---
name: spec-spine
description: The single spec entry point. Turns a vague ask into a scope, a capability map and acceptance criteria that an outside judge can check. Use before writing code for any new project, feature, or significant change, when requirements are unclear, when one requirement spans several independently testable capabilities, or when evolving a shipped spec into a V1/V2 split. Supersedes spec-driven-development, source-command-spec, feature-dev and intent-driven-development as the entry point.
metadata:
  derived_from: addyosmani/agent-skills@0.6.19#spec-driven-development + local intent-driven-development, feature-dev
  owner: Frank
  status: canonical
---

# Spec spine

A spec exists to make the work checkable. If nobody can tell, from the document alone, whether the
result is correct, it is not a spec — it is a wish.

## Order

1. **Outcome.** What becomes true for whom. One paragraph, no implementation.
2. **Non-goals.** What this explicitly does not do. Cheaper to write now than to argue later.
3. **Capability map.** Split the requirement into independently testable capabilities. One
   requirement spanning several capabilities is not one capability, and must be decomposed before
   it is specified.
4. **Acceptance criteria.** Each criterion must be *checkable by someone who did not write the
   code*, with the check named. "Works well" fails this test; "`pnpm test:e2e auth` passes and a
   logged-out user hitting `/dashboard` gets 302 to `/login`" passes.
5. **Constraints.** Performance floor, accessibility floor, security posture, cost ceiling. Numbers,
   not adjectives. `constraint-driven-development` holds the enforced version of these.
6. **Open questions.** Anything you had to assume. An unanswered assumption is a future rework.

## V1 scoping

When the whole thing will not fit, scope explicitly instead of half-building all of it:

- **V1** — the smallest version whose acceptance criteria are fully met.
- **Deferred** — named, with the reason and the trigger that would pull it forward.
- **Delta specs** — a change to a shipped feature gets its own small spec with current behavior and
  new behavior side by side. Never edit the old spec to mean something new.

## The one test a spec must pass

Hand it to a competent agent that has never met you. It should be able to say, without asking
anything:

- what to build,
- what to leave out,
- and how it will be judged correct.

If it has to guess on any of the three, the spec is not done.

## Anti-patterns

- **The retrospective spec.** Written after the code to describe what was built. Useful as
  documentation, useless as a spec.
- **The checklist spec.** A task list wearing a spec's clothes, with no acceptance criteria.
- **The everything spec.** No non-goals, therefore no scope, therefore no end.

## Output

Write the spec to a file in the repo, not into chat: `docs/specs/<slug>.md`. Then state, in two
lines, the capability count and how many have a checkable criterion. That ratio is the spec's
health.
