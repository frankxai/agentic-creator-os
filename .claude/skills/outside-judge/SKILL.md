---
name: outside-judge
description: Decides whether work is actually done, using something other than the model that did it. Applies when a claim of "fixed", "done", "shipped", "passing" or "verified" is about to be made, before a merge or deploy, after any bug fix, or whenever the user asks "did you actually check", "prove it", "show me". Owns the evidence ladder, maker-not-checker rule, and refutation default. Supersedes verification-loop, verification-quality, prove-it-works, and officer-corps as the entry point.
metadata:
  derived_from: pstack principle-prove-it-works + officer-corps + verification-loop
  owner: Frank
  status: canonical
---

# Outside judge

The only sentence this skill exists to stop: *"I've fixed it."*

## The evidence ladder

Rank the proof. Use the highest rung you can reach, and say which rung you used.

| Rung | Proof | Trust |
|---|---|---|
| 5 | A held-out measurement that would fail if the work were wrong | Strong |
| 4 | A test or benchmark that fails before and passes after | Strong |
| 3 | A reproduction of the reported symptom, before and after | Good |
| 2 | Running the thing and reading real output | Acceptable |
| 1 | Reading the diff and reasoning about it | **Not evidence** |
| 0 | Confidence, or "should work" | **Never** |

If you are stuck at rung 1, say so in the claim. "I read it and it looks right; I did not run it" is
an honest rung-1 statement and is worth more than a fake rung 4.

## Maker is not checker

The agent that produced the work may not be the one that signs it off. In practice:

- If you wrote it, run the judge, do not reason as the judge.
- If a subagent wrote it, you are the judge — and you must try to break it, not confirm it.
- On anything irreversible or security-sensitive, spawn a fresh-context reviewer that never saw the
  reasoning, and give it the diff only.

## Refutation default

Start from "this is broken" and try to prove it. Concretely:

1. Name the strongest way the work could be wrong.
2. Build the smallest thing that would expose it.
3. Run it.
4. Only if the attempt fails twice do you accept.

A negative case you tried and passed is worth more than ten positive cases.

## Claim format

Every completion claim carries four parts:

```
Claim:    <what is now true>
Judge:    <rung number> - <the exact command, test, or measurement>
Result:   <the actual output, trimmed>
Gap:      <what this does NOT prove>
```

The `Gap` line is mandatory. Work without a stated gap reads as overselling, and overselling is the
failure mode this skill exists to prevent.

## When you cannot judge

Say the rung and the gap, then name the cheapest path to a real judge:

- No test harness → write the smallest failing test.
- No staging → use local with production data shape.
- No access → name the credential or dataset needed and stop. Do not simulate the result.
