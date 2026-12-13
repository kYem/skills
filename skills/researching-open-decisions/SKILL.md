---
name: researching-open-decisions
description: Use when facing a decision with no clear right answer — a deferred design question, a "should we A or B" ticket, two approaches with plausible arguments both ways, a spike, or a choice where no convention or precedent has been established yet.
---

# Researching Open Decisions

## Overview

An open decision is a **research task, not a reasoning task**. Someone has already shipped every option
you are weighing. Find out what it cost them.

Reasoning from the arguments already written in the ticket produces a confident-sounding both-sides
survey and no decision. The arguments in the ticket are a hypothesis about the problem — not its boundary.

## When to Use

- A ticket labelled `decision`, `spike`, or "deferred from review"
- "Should we include X?", "A or B?", "is this worth doing?"
- Two options where both arguments sound right
- Any choice where you notice yourself about to write "it depends"

**Not for:** decisions with an established convention in the codebase (follow it), reversible
one-liners (just pick), or questions only the user can answer — budget, appetite, risk tolerance.

## The Deliverable

Produce these parts, in this order. The recipe *is* the output shape.

**1. The question, with its premises checked.**
State the decision as a question with falsifiable answers. Then verify its premises still hold.
Deferred tickets rot: the constraint that forced the question may be gone, the two options may not be
mutually exclusive, and a fact asserted when it was filed may since have become false.

**2. A taxonomy, not a list of examples.**
Find the *distinct patterns* that exist in the world, then name who ships each. Three products doing
the same thing is one data point. Aim for 3+ genuinely different approaches, in a table.

**3. Each option's cost, in the vendor's own words.**
The highest-value evidence is a vendor documenting the limits of their own approach — a support page
warning what their option cannot do. It is un-arguable in a way your analysis never is. Go looking
for it specifically.

**4. The empty cells.**
An option nobody ships is a finding. An option whose single mainstream adopter documents it as the
restricted version is your answer arriving early. Say so explicitly.

**5. The local facts.**
What does our own system already do that changes the analysis? An adjacent endpoint, an existing
setting, a shipped feature. This step routinely dissolves the question — and skipping it is the most
common way a well-researched answer is still wrong.

**6. The strongest case against your answer, unsoftened.**
State it plainly, then say why you are shipping anyway — or change your mind. A counter-argument that
cannot survive being stated in full means the recommendation is wrong.

**7. One recommendation, with a trip-wire.**
Commit to a single answer. Name the specific future condition that would flip it, and wire that into
the design now if it is cheap to do so.

**8. Sources.** Markdown links to everything load-bearing.

## Signals and What They Mean

| Signal | Reading |
|---|---|
| Every comparable product does the same thing | Strong default. Deviating needs a stated reason. |
| Vendors split cleanly into 2-3 camps | A real tradeoff. Find which camp shares your constraints. |
| One adopter, who documents it as limited | Near-decisive against. |
| Nobody ships it | Either it is wrong, or nobody has your constraint. Establish which. |
| The best products ship *both* options | The question was a false dichotomy. Say that instead of choosing. |

## Common Mistakes

**A both-sides survey.** If the output has no recommendation, you did research and skipped the
decision. Part 7 is not optional.

**A taxonomy of one.** Three examples of the same pattern feels like breadth and is not.

**Staying inside the ticket's framing.** The ticket's arguments are where you start, never where you
stop. The framing is often the thing that turns out to be wrong.

**Skipping the local check.** Correct research, wrong answer, because something the system already
does had settled it all along.

**Softening the counter-argument** so the recommendation survives. The counter-argument is load-bearing;
a decision that only holds when the objection is stated weakly is not a decision.
