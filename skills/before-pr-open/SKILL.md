---
name: before-pr-open
description: Use when work on a branch is finished and about to become a PR — "before PR", "get this ready for a PR", "run the review flow", "pre-PR checks", /before-pr-open. Runs the review loop, simplify, the PR review toolkit and a local test in order, then stops for the go-ahead to open the PR.
---

# Before PR Open

Takes a finished branch to "ready for a PR". Each step can change code, so the order matters: later steps check what earlier ones produced. Opening the PR is not part of this flow.

## Scope

The current branch against the repo's base branch (`git diff <base>...HEAD`; check the repo's CLAUDE.md for the base, it isn't always `main`). Commit any finished uncommitted work first so reviewers see one clean diff. State the scope in one line and start.

## Flow

1. **Review loop.** Run the `code-review-loop` skill. It repeats until a review round is empty, then runs `simplify`, so don't run `simplify` again afterwards.
2. **PR review.** Run the `pr-review-toolkit:review-pr` skill on the same scope, with its aspects in parallel. If simplify just changed code, this also counts as the fresh review round `code-review-loop` asks for. Verify each finding against the code before acting on it. Fix the confirmed ones, run the repo's type-check, lint and tests, and commit. If this changed non-test code beyond a trivial edit, do one more review round on the new state.
3. **Test locally.** Run the real app and exercise the change the way a user would, using the repo's local-verification skill if it has one. This goes last so it tests the final code. Cover the main path and each failure path the change touches, and re-check anything review fixes altered. If there is no runtime surface, say so and skip it.

   If the change alters something a user sees, capture a before/after: screenshot the same screen on the final code and on the branch's merge base (`git merge-base HEAD <base>`), then stitch them side by side, labelled Before and After. Use demo data, and skip it where the old screen can't be reached.
4. **Stop and report.**
   - What each step found and fixed
   - What was tested locally, as a table of scenario and result
   - The path to the before/after image, if there is one
   - What is still unproven, such as behaviour that only exists on staging or in production
   - Findings deliberately skipped, and why

   Then ask whether to push and open the PR. Don't push or open it unless the user already asked for that.

   On GitHub, once the PR exists, prefer a PR artifact for the verification evidence over images in the body: a Markdown report with the local test table, before/after and any video, published with `gh pr-artifact publish <pr-url> --name "UI walkthrough" --body-file report.md --attach ./before.png --attach ./after.png` (extension `github/gh-pr-artifact`; reference each attachment by relative path; the same `--name` updates it). It shows in the PR's Artifacts tab, tied to the head commit. Fall back to `gh pr edit --attach` if publishing fails.

## Rules

- A failing step stops the flow: fix it and rerun that step, don't carry on past it.
- New findings from local testing go back through the fix, check and commit steps. Re-run step 1 only if the fix was substantial.
- Clean up what local testing started: servers, browser, your own temporary files.
- Keep the repo's rules on commits, branches and PR scope. Findings outside the ticket's scope become a note or a new ticket, not a bigger diff.
