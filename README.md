# SkillPatch

SkillPatch is an interactive debugging practice room. Each lab lets learners reproduce a bug, inspect what happened, explain it to the coach, choose a patch, and verify the fix against deterministic scenarios.

## Labs

- **The search that lies:** an older search result overwrites the newest result; repair it with a request identity guard, then transfer the idea to profile switching.
- **The callback remembers:** delayed React callbacks capture old state and lose an increment; compare captured values, functional updates, and a ref to the latest value.
- **One click, two tasks:** overlapping Save requests create duplicates after a double-click; prevent repeated in-flight submissions.

## Run locally

Use Node.js 22 or newer and npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000/lab. Set `SARVAM_API_KEY` in `.env.local` to enable the optional live features. Without a key, the simulation, patch verification, and transfer exercise still work.

- **Saaras v4** transcribes a microphone clip of up to 25 seconds into editable text.
- **Sarvam 105B** reviews the explanation in English or Hindi and asks a follow-up question.
- **Bulbul v4 Flash** prepares audio of that question on request.

Recording requires localhost or HTTPS and microphone permission. The recording is sent to Sarvam for transcription. SkillPatch stores the completion flag in the browser and does not persist raw recordings or explanations. The coach is advisory. Patch results come from the simulator's observed commits and errors.

## Deploy on Vercel

Set `SARVAM_API_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` as server environment variables in each applicable environment. Set `SARVAM_DAILY_REQUEST_LIMIT` to the daily request allowance if you want to change the default of 100. The allowance is shared across coaching, transcription, and speech. Each route also has its own per-client minute limit. Deployments sharing the same Redis store share the daily allowance.

A deployed instance requires Redis for live calls. For a preview protected by Vercel Authentication, you can explicitly set `ALLOW_IN_MEMORY_QUOTA=1` without Redis. The in-memory allowance is per instance and does not enforce the shared daily limit.

## Verification and demo

Use `npm test`, `npm run lint`, and `npm run build`. The [coach evaluation](docs/coach-evaluation.md) includes the measured results and rerun command.

For a 60–90 second final demo, start in the lab and run the searches. Show how Delhi replaces Mumbai, then record or type a brief explanation and show the coach's question. Try the debounce patch, show a failing case, switch to the request identity guard, and show all seven checks passing. Finish by answering the profile-switching exercise. Include the working deployment URL and repository link with the video.

## Database labs

The Databases and data access category at `/labs#database-category` contains four browser simulations:

- `/lab/database/n-plus-one`: compare one related query per parent with a batched read.
- `/lab/database/missing-index`: compare a sequential scan with a simplified sorted-index lookup.
- `/lab/database/lost-updates`: reproduce overlapping read/modify/write operations and compare atomic increments.
- `/lab/database/transactions`: inject a credit failure and compare independent commits with transaction rollback.

Each includes configurable inputs, execution evidence, repair snippets, four verification scenarios, and a dedicated Sarvam coaching rubric. These are deterministic teaching models, not live database benchmarks. The index model uses binary search; actual database plans and costs vary.

## APIs and external services labs

Find ten API labs at `/labs#api-category`, with routes under `/lab/api/`:

- `idempotent-retries`: duplicate operations after a response is lost.
- `timeouts`: bound dependency waits and release local resources.
- `retry-storms`: spread synchronized retries using illustrative jitter.
- `sequential-requests`: parallelize independent widget reads.
- `bounded-concurrency`: limit active upstream requests.
- `input-validation`: reject invalid quantities before side effects.
- `http-errors`: check HTTP status before displaying success.
- `contract-drift`: normalize supported response shapes and reject malformed data.
- `response-limits`: bound page size and return continuation cursors.
- `distributed-rate-limits`: share quota counters across instances.

Each has four configurable scenarios, execution traces, original and repaired snippets, verification, and a dedicated Sarvam rubric. Simulations do not call external services. Retry jitter uses fixed offsets to make observations reproducible; actual random jitter does not guarantee even spreading. Snippets illustrate patterns and may use named teaching helpers, rather than runnable provider SDKs.

## Caching and performance labs

The category at `/labs#performance-category` contains eight routes under `/lab/performance/`:

- `stale-cache`: invalidate a profile cache after committed edits.
- `cache-stampede`: coalesce simultaneous successful loads for one key in one process.
- `cache-keys`: isolate cached category filters with complete keys.
- `cache-eviction`: enforce capacity and refresh LRU recency on hits.
- `event-loop`: model task yields during CPU work, preserving total work.
- `memory-leaks`: clean up exact listener identities after unmount.
- `algorithm-complexity`: compare repeated scans with a Set while preserving results.
- `serialization`: compare actual UTF-8 JSON bytes for full records and projected summaries.

Each includes four scenarios, traces, repair snippets, verification, and a Sarvam rubric. These browser models do not run CPU-intensive benchmarks or real service loads. Event-loop milliseconds and algorithm work units are illustrative; serialization counts encoded bytes. Singleflight is scoped to one process and successful loads; cleanup on failure and distributed coordination are explained as additional requirements. Cache capacity uses entry count, not a byte-size bound.

## Concurrency and distributed systems labs

The category at `/labs#distributed-category` contains ten routes under `/lab/distributed/`:

- `check-then-act`: prevent overselling with an atomic conditional reservation.
- `event-ordering`: ignore stale versioned order snapshots.
- `duplicate-messages`: atomically deduplicate a credit and its message ID.
- `transactional-outbox`: recover publishing after a crash or broker outage.
- `replica-lag`: route immediate confirmation reads to the primary.
- `poison-messages`: quarantine a malformed head job after bounded retries.
- `backpressure`: bound queued work without dropping jobs.
- `lease-expiry`: reject an old lease holder's writes using resource-side fencing.
- `clock-skew`: order updates with authoritative entity revisions.
- `partial-failure`: compensate completed workflow steps and retry a failed refund.

Each has four deterministic scenarios, traces, original and repaired snippets, invariant checks, and a dedicated Sarvam rubric. These models do not run actual services, queues, or distributed locks. Events are full snapshots, not deltas; the backpressure example permits the producer to wait; lock fencing assumes reliably ordered tokens enforced atomically by the resource. Outbox and deduplication do not promise exactly-once external effects. Compensation models eventual recovery with durable pending state, not a global atomic transaction.

## Frontend and application state labs

The category at `/labs#frontend-category` groups the three original labs (search races, stale closures, duplicate submissions) with seven new routes under `/lab/frontend/`:

- `effect-loops`: unstable object dependencies and repeated state writes.
- `effect-cleanup`: clear intervals across repeated visits and navigation.
- `list-keys`: keep local drafts with their item IDs through reordering, insertion, and removal.
- `state-mutation`: compare same-reference state mutations with immutable updates.
- `optimistic-rollback`: reconcile sequential optimistic operations after rejection.
- `debounce`: cancel superseded timers while preserving searches after pauses.
- `state-sources`: keep URL, selected filter, and loaded rows consistent.

Each new lab includes four scenarios, an illustrative UI-state preview, traces, repair choices, verification, and its own Sarvam rubric. These are deterministic models of React behavior and event scheduling; they do not trigger real render loops, leaked intervals, or network requests. Effect counts assume committed renders without development Strict Mode replays. Mutation models a same-reference setter bailout without unrelated rerenders. Optimistic mutations are sequential; overlapping operations require operation-aware reconciliation. Debouncing does not itself solve races between requests that have already started.

## Security and access control labs

The category at `/labs#security-category` contains six routes under `/lab/security/`:

- `resource-ownership`: scope document reads by trusted user and tenant identity.
- `role-checks`: enforce server roles and ignore request-body role claims.
- `parameterized-queries`: compare concatenated SQL with bound literal values.
- `safe-rendering`: render untrusted comments as text, not raw HTML.
- `secret-exposure`: inspect fictional client/config/log/URL artifacts for a demo marker.
- `mass-assignment`: validate and allowlist profile fields after resource authorization.

Each has four scenarios, inert result previews, traces, repair snippets, verification, and a Sarvam rubric. All data is fictional; no real credentials, database queries, raw-HTML sinks, or admin operations are used. The SQL scenario recognizes four fixed fixtures; it is not a SQL parser or injection detector. Markup examples are always rendered through escaped React text. The exposure marker `DEMO_NOT_A_REAL_CREDENTIAL` is intentionally public fictional data. These lessons model defensive policies and do not introduce authentication or authorization for the application itself.

## Deployment and production reliability labs

The category at `/labs#reliability-category` contains six routes under `/lab/reliability/`:

- `safe-migrations`: preserve old/new reads and rollback compatibility with expand/contract.
- `environment-config`: validate fictional required configuration before readiness.
- `readiness`: gate traffic until dependency initialization completes.
- `graceful-shutdown`: drain a worker and preserve unfinished queue jobs for redelivery.
- `cascading-failures`: compare immediate overload retries with bounded admission and explicit rejection.
- `observability`: correlate request spans with latency distributions to localize a slow stage.

Each has four scenarios, result previews, execution traces, repair choices, verification, and a Sarvam rubric. All run as browser models with no actual deployments, migrations, shutdown signals, configuration access, or telemetry export. Migration fixtures assume compatible writes and a verified backfill; they do not model DDL locking. Readiness scenarios explicitly assume deferred requests retry when ready. Shutdown models a durable queue with lease-based redelivery and idempotent jobs; it does not promise long jobs finish within the grace period. Overload uses four successful calls per wave with excess calls rejected; real capacity behavior varies. Observability uses serial stage durations and nearest-rank p95 over ten synthetic samples.
