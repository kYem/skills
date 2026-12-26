---
name: code-review-loop
description: "Use when the user wants the current changes reviewed and fixed repeatedly until a review pass finds nothing left — e.g. the /code-review-loop command, \"review and fix until clean\", \"keep reviewing until no findings\", \"code review until nothing left\". Keywords: review loop, until clean, until nothing left, --fix, iterate, no findings remaining."
user-invocable: true
---

# Code Review Loop

## Overview
Review the current changes, fix what's confirmed, then **re-review**, repeating until a *fresh* review pass turns up **zero confirmed findings**. One command instead of re-typing "review and fix until there's nothing left." Fixing what you found is NOT the finish line — the finish line is a review round that comes back empty, followed by a `simplify` pass (up to two).

## Scope (from the invocation args)
- (none) → the current branch's work: `git diff <default-branch>...HEAD` (the default branch is usually `main`; use `master`/`develop` if that's what the repo uses), or the uncommitted/staged changes if already on the default branch
- a PR number, e.g. `123` → that PR's diff
- a branch name → that branch vs the default branch
- `staged` → `git diff --staged`

State the resolved scope in one line, then start. Don't ask again.

## The loop — repeat until the Stop condition, max **5 rounds**
1. **Review** — launch review subagents **in parallel, report-only** (they must NOT edit), one per dimension: always general correctness/bugs + error handling; add types if types changed, comments if comments changed, tests if test files changed. If the toolchain provides review agents (e.g. `pr-review-toolkit`), use those; otherwise use general review agents. Scope each to the current diff.
2. **Verify** — adversarially confirm each finding; drop false positives and anything already handled. Keep only CONFIRMED findings.
   **Premise gate** — tag each confirmed finding with the concept it touches (a rule, a state, a type, a flow: "AI round progress", not a file). Keep the tags across rounds. If a concept drew a confirmed finding in an earlier round too, or two findings in this round, **stop fixing that concept**: write the one assumption all its fixes share, run the `question-premise` skill on it, and bring the result to the user. Fix the round's other findings as usual. The loop resumes on that concept only after the user decides.
   **Impact gate** — a confirmed finding whose fix would add behaviour (a lock, a guard, a wait, a new state, a new request) is a candidate, not a task. Score it with the `change-impact` skill before fixing, and fix it only on a "ship" verdict. Any other verdict holds the finding: it goes in the report with its score for the user's call, and counts as handled in later rounds. A fix that only corrects or removes code skips the gate.
3. **Stop condition** — **zero** confirmed findings left to fix this round → go to **Simplify** below. This is the only exit besides the cap.
4. **Fix** — apply the confirmed fixes, following the repo's conventions (its `CLAUDE.md`/`AGENTS.md`, existing patterns, and existing utilities over new local ones).
5. **Gate** — run the repo's checks: type-check, lint, and tests (find them in `package.json` scripts, a `Makefile`/`justfile`, or the CI config). All green before continuing; if a fix breaks them, that's a finding too — fix it.
6. **Commit** — commit the round's fixes in the repo's commit style. If the branch already has an open PR, push the commit too (never to the default branch); otherwise don't push. Never merge; that stays an explicit user step.
7. Go to 1 and review the **new** state — fixes routinely surface new findings, which is the whole reason to re-review instead of stopping at "I fixed everything I found."

## Simplify — after the clean pass, at most **2** passes
1. Run the `simplify` skill on the same scope (it reviews reuse, simplification, efficiency and altitude, and applies the fixes).
2. Nothing applied → the loop is DONE. Report the clean review, the simplify result and every finding the impact gate held, with its score, and stop.
3. Something applied → run the **Gate**, **Commit**, then one fresh **Review** round (steps 1–3 above): simplify edits can introduce bugs. If that round finds confirmed issues, fix, gate and commit them, then run simplify once more (second and last pass) and finish with one more review round.
4. Skip any simplify finding that would change behaviour or reach well outside the diff; note it in the report instead.

Simplify passes and their follow-up review rounds don't count towards the 5-round cap; the second simplify pass is the hard stop for this phase.

## Stop only on a clean pass
The loop ends when a full review round finds **nothing** and the simplify phase is done, or at the 5-round cap — never because fixing "feels done."

| Rationalization to quit early | Reality |
|---|---|
| "I fixed everything I found — it's clean." | You haven't re-reviewed. Fixes cause new findings. Run another pass. |
| "What's left is minor." | Confirmed findings count. Fix them or the pass isn't clean. |
| "It's confirmed, so fix it." | A fix that adds behaviour has to earn its place. The impact gate scores it first. |
| "Round 2 found fewer, close enough." | Fewer ≠ zero. Loop until a round is empty. |
| "Each fix was right, so the design is fine." | Fixes that keep landing on one concept mean its premise is wrong. The premise gate stops them. |
| "This is dragging on." | That's what the 5-round cap is for — not an early exit. |

## Cap
If round 5 still has confirmed findings, STOP and report what remains, ranked most-severe first — don't spin forever. The user re-invokes `/code-review-loop` to continue.
