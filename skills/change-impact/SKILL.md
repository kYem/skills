---
name: change-impact
description: "Use to explain a change and decide whether it earns its place: what a user sees before and after, who meets the problem and how often, what breaks without it, what it costs in code and moving parts, and a scored verdict of ship, shrink, defer or drop. Triggers: /change-impact, 'explain the change', 'why are we adding this', 'is this worth it', 'what's the impact', 'what are the trade-offs', a review finding whose fix adds behaviour, a PR that kept growing, or a yes/no question about a change the user has not seen."
user-invocable: true
---

# Change impact

Review loops and edge-case hunts add code one reasonable fix at a time. Each fix passes its checks, and afterwards nobody can say what the user got for it. This skill makes every change show its value and its cost before it stays.

## When it runs

- **On request:** for a diff, a PR, a commit or a proposed fix.
- **Before fixing a review finding that adds behaviour** (a lock, a guard, a wait, a new state). A finding is a candidate, not a task.
- **Before asking the user to approve a change.** The question comes with the brief, never in place of it.
- **Before a PR opens,** and whenever the work has grown past what it set out to do.

## Steps

1. **Split the work into changes a user could tell apart.** One row each, named by what the user gets, with no mechanism words (cache, lock, mutation, invalidate). Changes no user can see (refactors, deletions, tests) share one row at the end. Mark each row **goal** (what the work set out to do) or **follow-on** (added by review, or needed only because of an earlier change in the same work).
2. **Show it.** For each visible change, capture the same screen with the same data before and after, in the running app. Before is the merge base for a goal. For a follow-on it is the branch with only that change taken out, so it gets no credit for what an earlier change already fixed. A state that lasts a moment gets a clip or a screenshot taken with the request held, plus how long it lasts when nothing is held. If the problem can't be made to appear, say so: that is a result.
3. **Score the value** as reach × harm, each with the evidence behind it.

   | | Reach: who meets the problem | Harm: what happens to them without the change |
   |---|---|---|
   | 3 | Most users, in a flow they use every time | Saved data lost or wrong without the user being shown, money or access affected, or the task can't be finished |
   | 2 | Some users in a normal flow, or most users now and then | A wrong or confusing state they can see and recover from (retry, reload, delete the extra) |
   | 1 | Only after a failure, a race, a stale tab or an unusual order of steps | Cosmetic: a flicker, a value briefly out of date, wording |
   | 0 | Nobody through the product: API-only, theoretical, tests only | Nothing a user can see |

   Use real numbers for reach when they exist: analytics for the flow, counts in the database. When there are none, score from the flow and say so.

   Say how the problem is known: **seen** (it appears in the app without the change and is gone with it), **forced** (it appears only when a failure or a timing is forced), or **reasoned** (read from the code, never observed). Seen and forced name the capture that shows it; a passing test alone is reasoned. A state that appears for a moment with nothing held is seen, with how long it lasts. Try to see a reasoned problem before scoring it. If it still can't be shown, its reach is 1 at most.
4. **Count the cost.** Measure it, don't estimate it.
   - Production lines added and removed, with tests counted apart.
   - Moving parts added, each by name: a state, a flag, a lock, a wait, a cache rule, a special case, a new dependency between modules. One line is enough to add one. Reusing a state that already exists (disabling a form on a flag it already has) adds none.
   - New ways to fail that the change itself brings, and whether a user can get stuck in one.
   - What gets slower: requests, saves, tests.

   | Cost | |
   |---|---|
   | 0 | Removes code or moving parts, or changes at most 10 production lines and adds no moving part |
   | 1 | More than 10 production lines, with no new moving part and no new way to fail |
   | 2 | One new moving part, a save the user waits on made slower, or a new failure the user can recover from |
   | 3 | Several moving parts, a failure a user can get stuck in, or code that other work now has to know about |

5. **Give the verdict.**

   | Value | Verdict |
   |---|---|
   | 6 to 9 | Ship, in the cheapest form that fixes it |
   | 3 or 4 | Ship only at cost 0 or 1. Otherwise shrink it, or defer it to a ticket |
   | 1 or 2 | Ship only at cost 0. Otherwise drop it and note it |
   | 0 | Drop, unless the cost is 0: then it joins the row no user can see |

   The row of changes no user can see has no value score. It stays only at cost 0; anything in it that adds a moving part gets its own row and has to name the user it protects.
6. **Report.** One table: change, goal or follow-on, reach, harm, proof, cost, verdict. Put the rows that did not earn their place first, then the before/after for each visible change. End with the split: production lines that serve the goal against lines that serve follow-ons. Then stop for the user's call on every row that is not "ship".

## Rules

- **Score before fixing.** Work already done gets the same score it would have got as a proposal. Never raise reach or harm to justify it.
- **Chains count as one.** When a change exists only because of an earlier change in the same work, score the chain as one change with the costs added up. A chain of three is a design problem: stop and run `question-premise`.
- **Remove the cause before adding a guard.** If the same value can be had by deleting or simplifying, that form wins.
- **Dropping is a normal outcome.** Revert the change and leave one line under "left alone" with its score.
- **Plain words.** A reader who has not seen the code should understand each row.
- **Keep the scores where the work lives:** the PR body or the ticket, so the next session doesn't argue them again.
