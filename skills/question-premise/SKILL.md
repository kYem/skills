---
name: question-premise
description: "Use before planning a ticket or a multi-PR change, and when a review loop keeps fixing the same concept: list what the work takes for granted, test the cheap ones, and let the user keep, test or drop each before any plan exists. Triggers: /question-premise, 'question the premise', 'is this assumption right', starting a ticket, a plan, a redesign, or code-review-loop's premise gate."
user-invocable: true
---

# Question the premise

Plans and review loops inherit their assumptions. Each fix can pass its checks and still serve a premise that was wrong ("the AI interview is required", "status tracks AI progress"). This skill surfaces those premises before work builds on them.

## When it runs

- **Ticket or plan start:** before writing a plan, a spec or the first brief.
- **Premise gate:** `code-review-loop` sends you here when one concept keeps drawing findings. The fixes so far are evidence about the premise, not progress.
- **On request:** /question-premise, with or without a target.

## Steps

1. **Name the goal** in one sentence, in the user's terms: what someone can do afterwards that they can't do now. Leave out the mechanism.
2. **List the premises**: what the ticket, the plan or the current code takes for granted that the goal doesn't strictly need. Look for:
   - something special-cased ("X is always first", "only X can do Y");
   - something required or mandatory that could be optional;
   - state stored twice, or one rule with several owners;
   - a constraint inherited from an earlier ticket, the old code or a reviewer, not from the user or the product;
   - a fix that only exists because of an earlier fix.
   Write each as one sentence that could be false.
3. **For each premise**, give:
   - **Source:** who or what says so (the user, product docs, the code as it stands, an earlier ticket). "The code does it" is not a reason.
   - **If false:** what the work would look like instead, and how much smaller or larger it gets.
   - **Cheapest test:** a grep, a query, a prototype, a look at how competitors do it, or "only the user can say".
4. **Run the cheap tests now.** A test that takes minutes gets run, not proposed. Report what it showed.
5. **Present a table** of premise, source, what changes if it's false, evidence, and your pick: keep, test further or drop. Lead with the premise whose answer changes the most work.
6. **Stop.** Plan or fix nothing past this point until the user marks the premises. A premise only the product can settle is a question for the user, with what each answer means for users.

## Rules

- Short. Five sharp premises beat fifteen obvious ones. Leave out premises nobody would act on.
- Don't defend the current design because it exists, or because earlier PRs built it.
- When a premise is dropped, say which existing code, tickets or PRs it invalidates, including merged ones.
- Record the decisions where the work lives (the ticket or the plan), so the next session doesn't relitigate them.
