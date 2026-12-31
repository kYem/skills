# Mistakes, and what stops them

Each row comes from a real fix, or from a rule added after a near miss, on one production app. Checks marked "judgment" have no reliable automatic form.

Contents: [Structure](#structure) · [State and writes](#state-and-writes) · [Retries and jobs](#retries-and-jobs) · [Failures](#failures) · [Access](#access) · [API and client](#api-and-client) · [AI calls](#ai-calls) · [Money](#money) · [Personal data](#personal-data) · [Tests](#tests) · [Deploys and settings](#deploys-and-settings)

## Structure

| Mistake | Instead | Check |
|---|---|---|
| Domain code piled up in `lib/`, then moved out feature by feature over weeks | Start it in `features/<noun>/` | Import ban from `lib/` to features; test on new `lib/` folders |
| One storage class held every query, and every test mocked it | Plain query functions per feature, taking the database client first so they work inside a transaction | Judgment |
| Features imported each other's internals and formed cycles | Allow only named entry files (`rules`, `data`, client hooks) | Test for deep imports and cycles |
| Business logic in route handlers, so jobs and scripts copied it | Services that know nothing about HTTP | Import ban on the web framework in feature code; ratchet on database calls in routes |
| The same visibility rule written in several queries, which then disagreed | One exported filter per rule | Judgment; ban the raw field outside its owner |
| Two arguments of the same type swapped by a caller | One object parameter | Judgment |
| Code left behind when its last caller went | Delete it in the same change | Lint for unused imports and exports |

## State and writes

| Mistake | Instead | Check |
|---|---|---|
| One status column tracked both the outcome and the progress of a sub-step, so each update broke the other | One column per fact; read progress from the row that owns it | Judgment |
| A write set a status without naming the expected one, undoing a change made since the read | `updateMany({ where: { id, status: from }, data })`, then handle a count of 0 | Lint rule |
| Read, call something slow, write back the whole stale object | Write only the changed fields; lock or re-read inside the transaction | Judgment |
| Find-or-create with an empty upsert, where two first calls race and one throws | Insert and skip duplicates, then read | Lint rule |
| A query inside a transaction used the outer client, so it ran outside it | Pass the transaction client to every helper | Lint rule |
| Two code paths locked the same rows in a different order | Choose one order (parent, then child) and write it down | Judgment |
| Deleted the row before its file; when the file delete failed, nothing pointed to the file | Delete the outside thing first and the row last, so a retry can find it | Judgment |
| Editing a shared template through a page meant for one copy | Copy on assignment; the edit route refuses rows without the owner's ID | Database test |

## Retries and jobs

| Mistake | Instead | Check |
|---|---|---|
| The client retried every failed write once, so a lost reply applied it twice | No default retry for writes; opt in per idempotent call | Test on the client's defaults |
| A webhook delivered twice, or late from an earlier attempt, was processed again | Send an attempt ID, lock the row, ignore any attempt that isn't current | Database test with two deliveries |
| A resumed job sent the email again | Claim the send in the database first, and pass the provider an idempotency key | Database test |
| Parent jobs filled the queue their own children needed, and deadlocked | Separate queues for parents and children | Test on queue names |
| A running job's steps changed in a deploy, and resumed runs broke | Never change a live workflow's steps; register a new name | Judgment |
| Outside calls had no timeout and held a queue slot forever | A timeout on every client | Judgment |
| Jobs stuck without anyone noticing | A sweep that restarts stale runs, gives up after a few tries and reports failure | Database test |

## Failures

| Mistake | Instead | Check |
|---|---|---|
| A failed AI read returned a blank result, which was cached for that file and charged for | Let the error through; validate before caching or charging | Lint on swallowed errors |
| Missing data shown as a 0% score or a made-up evaluation | Show that it's missing | Judgment |
| The client dropped the HTTP status, so refused requests were retried and messages were wrong | One client error type that keeps status and reason | Lint on `new Error` for responses |
| "Not found" shown while data was still loading | Treat loading, empty and failed as three states | Judgment |
| A scheduled job failed part-way and still answered 200 | Isolate each step, then answer 500 if any failed | Test |
| Expected refusals logged as errors, which buried the real ones | Refusals with a known reason are warnings; the unexpected are errors | One place that logs |

## Access

| Mistake | Instead | Check |
|---|---|---|
| Routes checked that someone was signed in, not that the row was theirs | Load through a helper that takes the verified owner ID | A branded ID type only the guard creates |
| An ID in the body (template, file, stage) was trusted | Check ownership of every ID, wherever it arrives | Database test with another customer's ID |
| "Forbidden" for a real ID and "not found" for a fake one let outsiders probe | The same answer for both | Test comparing the two |
| The auth library had its own endpoints that skipped the app's rules | List what a library exposes; disable or guard each one | Test on those endpoints |
| Rate limits trusted a header the client can set | Use the header your host sets, and warn if it's missing | Startup setting |
| Files shared between users because their contents matched | Key by owner and hash; share only derived results | Database test |
| No limit on string or list sizes | A bound on every input field | Test that reads the schemas |
| Permission hidden in the UI only | The server decides and the UI hides | A required permission argument on the wrapper |

## API and client

| Mistake | Instead | Check |
|---|---|---|
| Whole database rows returned, internal columns included | Select fields per audience, with a separate public shape | Judgment |
| Response types claimed dates that JSON had turned into strings | A type that converts dates to strings, applied to everything read from the API | Types |
| Success bodies came in several shapes | One envelope and one reader function | Lint on raw JSON responses |
| Data fetched in effects: races, flashes, no cache | Server-render the first paint; a query library for the rest | Lint rule |
| A background refresh wiped unsaved edits | Keep edits apart from server data and merge them on render | Test |
| Dates and signed-in state differed between server and browser render | Render in one known zone or after load; reserve the space | Page test that fails on console errors |
| Late content pushed the page down | Reserve its size | Page test that fails on layout shift |

## AI calls

| Mistake | Instead | Check |
|---|---|---|
| Each feature called the model its own way, with its own retries | One function with use case, prompt, untrusted input and schema | Import ban on the model client |
| Users' documents could steer the prompt | Fence them in tags unique to the call and say they're data | Prompt-injection eval |
| Model output trusted: wrong counts, invented quotes | Validate with a schema, then check facts against the source in code | Unit tests on the checks |
| Work went on after the user closed the tab | Pass the request's abort signal | Judgment |
| Prompt changes judged by eye | A small eval set, run when a prompt or model changes | Opt-in, because it costs money |
| Development and tests called the paid model | A stub, refused outside localhost | Startup check |

## Money

| Mistake | Instead | Check |
|---|---|---|
| Charged after the work, in a separate write, so one could happen without the other | Hold first; charge in the transaction that saves the result | Database test |
| A failed run never released its hold | Give every hold an expiry and a release on each way out | Database test |
| Several places decided what the billing mode meant | One module decides | Import ban |

## Personal data

| Mistake | Instead | Check |
|---|---|---|
| New tables missed by export and deletion | One policy entry per table that drives both | Test that fails on a table without an entry |
| Names and emails in logs, error reports and audit records | Log IDs only; scrub again at the edge | Lint rule and a scrubber |
| Free text accepted where a fixed reason would do, and copied into permanent records | A fixed set of reasons | Types |
| Personal data in job inputs, which cleanup never reached | Pass IDs and load the rest inside the job | A type for job inputs |

## Tests

| Mistake | Instead | Check |
|---|---|---|
| Mocked database clients and internal modules hid real bugs and broke on every refactor | A real database, and fakes only at ports | Ratchet on mocks |
| The same behaviour tested in the route, the service and the browser | One layer per behaviour | Judgment |
| Tests shared rows, or depended on the time of day or on order | Each test creates its own data and fixes the clock | Run in parallel and in random order |
| Every new parameter meant editing dozens of tests | Helpers and factories that fill in the defaults | Judgment |
| Two services drifted apart on the messages between them | One file of example messages that both test suites check | Contract test on each side |
| Slow checks that people skipped | Run in parallel, only what changed, and watch the total time | A time budget |

## Deploys and settings

| Mistake | Instead | Check |
|---|---|---|
| A missing setting fell back silently: links to localhost, files on a disk that vanishes | Refuse to start in production | Startup check |
| Links and redirects built from the request's host, which was the container's name | One configured app address | Lint rule |
| Worked with the development server, failed as a production build | End-to-end tests against the production build, copied outside the repo | CI |
| Every instance and bundle opened its own database pool and hit the limit | One pool per process; instances × pool size below the database's limit | Test on the settings |
| Infrastructure created by hand couldn't be rebuilt | Declare it from the first resource; scripts only ship code | Test that scripts create nothing |
| Migrations from two branches applied out of order | A new migration must sort after main's newest | CI script |
| A vendor's free-plan limit blocked a deploy | Know the limits; send one generic type rather than ten | Judgment |
| Deployed from a dirty or outdated checkout | The script refuses anything but a clean main | Deploy script |
