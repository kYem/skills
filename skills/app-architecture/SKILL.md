---
name: app-architecture
description: "Set up or review the architecture of a full-stack web app so it avoids mistakes that are expensive to undo later: where code lives, how routes, errors, background work, AI calls, permissions and tests are built, and which rules a machine enforces. Use when starting a new project or repo, choosing its folder structure, writing its first AGENTS.md or CLAUDE.md, adding its first API route, background job or AI call, or when the user asks 'is this architecture right', 'audit our architecture', 'what should we set up first' or 'how did we do this last time'. Not for reviewing one diff (use code-review-loop) or visual design (use design-taste)."
---

# App architecture

These rules come from about 1,000 commits and 250 fixes on one production app: TypeScript, React, Postgres, background jobs, AI calls, several organizations sharing one database. Most of the cost came from adding a boundary late. One week went to 46 refactors and 17 features, and nearly all of it was moving code to where it could have started.

So: **put the few cheap boundaries in on day one, and leave everything else until something needs it.**

## Pick the mode

- **New project:** ask only what the repo can't tell you (who uses it, whether customers share a database, whether it calls AI or takes money). Then do "Day one" and stop.
- **Existing project:** run the audit at the end. Don't restructure anything before the user picks from the findings.

Follow the project's own rules and stack where they differ. The rules are general; the examples are TypeScript.

## Day one

Each takes under an hour on an empty repo and days on a full one.

1. **Folders by feature.** `features/<noun>/` holds that noun's rules (pure, safe in the browser), data access, input schemas, services and components. `lib/` holds platform code and never imports a feature. Features reach each other through two or three named files, not any path.
2. **One wrapper for every route.** It authenticates, checks permission, applies the rate limit and turns thrown errors into responses. A test fails when a handler isn't wrapped. See `templates/route.ts`.
3. **One error type and one response shape.** Services throw it with a code and a reason, and one table maps codes to HTTP statuses. Choose the success shape now, because changing it later touches every client hook and test. See `templates/domain-error.ts`.
4. **Thin routes.** Parse, call a service, return. A service never sees a request or a response, so jobs, scripts and tests can call it too.
5. **Outside calls behind a port.** Email, storage, AI, payments, the job queue. Tests swap a port for a fake and never mock your own modules. See `templates/port.ts`.
6. **Tests against a real database** from the first query, on a throwaway container. Mocked database clients pass while the query is wrong, and every one gets rewritten.
7. **One settings module.** It reads the environment, and the app refuses to start when production is missing something. Nothing else reads environment variables.
8. **One command that runs every check**, the same one locally and in CI. Lint warnings fail it.
9. **Rules a machine checks.** See "Enforce it".

## Rules that prevent the common bugs

`references/mistakes.md` has the mistake behind each rule and the check that catches it. Read the section you're about to work in.

- **State:** each fact has one owner. Don't copy progress into a second status column; read it from the row that owns it.
- **Writes:** a status change names the status it expects, and handles matching no rows. Anything read before a slow call may be stale after it.
- **Retries:** webhooks, jobs, crons and clicks all arrive twice. Make the second one harmless before adding a retry. Never retry a write by default.
- **Failures:** never turn a failure into an empty result, a zero or a default. It gets saved, cached and charged for.
- **Access:** check who owns the row, not only who is signed in. Every ID in a request is untrusted, including those in the body. A row someone can't see answers exactly like one that doesn't exist.
- **Output:** select the fields a caller needs. Returning a whole row leaks the next column somebody adds.
- **AI calls:** one function makes them all, with a timeout, limited retries, a schema for the answer and a cost record. Users' text goes in as marked data, never as instructions.
- **Money:** reserve before slow work and charge in the transaction that saves the result.
- **Personal data:** keep one list of where it lives, and drive export and deletion from it. Keep it out of logs, analytics and job inputs.

## Enforce it

A written rule gets broken, by people and agents alike. When a mistake happens a second time, add a check, using the first of these that can catch it:

1. **A type**, so it doesn't compile. An `AuthorizedOrgId` that only the membership check can create stops a raw ID from the URL reaching a query.
2. **A lint rule**, for a pattern visible in one file. Its message says what to do instead.
3. **A test that reads the source**, for rules across files: every route wrapped, no import cycles.
4. **A ratchet**, when old code already breaks the rule. Pin today's count and fail on any change to it, so the count only goes down. See `templates/ratchet.test.ts`.
5. **A line in AGENTS.md**, only when nothing above can catch it. Say that it's a judgment call.

Test that each check fires: a pattern that stops matching passes forever. Delete the written rule once a check covers it, so the file stays short enough to be read.

## Wait until you need it

These can pay off later and are waste at the start:

- a separate worker service: run jobs in the web process until they compete with requests
- an audit log, custom roles, single sign-on, usage billing: wait for a customer or a law that asks
- an event bus, or one service per domain: a second service earns its place only when it needs another language or runtime
- a repository layer over the ORM: this app had one, and deleted it for plain query functions
- a service class for a route that makes one query: call the query

Before adding one, name who needs it this month. If nobody does, write down what would change that and move on.

## Audit an existing project

1. Read its AGENTS.md, folder layout, one typical route from request to database, and its last 100 fix commits. Group the fixes by cause. **Its own repeated bugs outrank this list.**
2. Check each day-one item and each rule above. Record `present`, `partial` or `missing`, with a file and line as proof.
3. Report the five gaps that matter most, ordered by damage and then by how fast the fix gets more expensive. For each: what goes wrong, the smallest fix, and the check that keeps it fixed.
4. Stop and let the user choose. Then make one change per PR: first the check with a ratchet, which stops new cases, then the cleanup.

## Finish

- **New project:** a request goes through the wrapper to a service and a real database in a passing test, an unwrapped route fails the checks, and AGENTS.md lists the rules next to what enforces each.
- **Audit:** every finding has proof, and nothing changed without a yes.
