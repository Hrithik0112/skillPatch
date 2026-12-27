import { frontendIds, frontendLabs, type FrontendId } from "./labs/frontend";
import { databaseIds, databaseLabs, type DatabaseId } from "./labs/database";
import { apiIds, apiLabs, type ApiId } from "./labs/api";
import { performanceIds, performanceLabs, type PerformanceId } from "./labs/performance";
import { distributedIds, distributedLabs, type DistributedId } from "./labs/distributed";
import { securityIds, securityLabs, type SecurityId } from "./labs/security";
import { reliabilityIds, reliabilityLabs, type ReliabilityId } from "./labs/reliability";
import { aiIds, aiLabs, type AiId } from "./labs/ai";

export const references = {
  reactEffects: { label: "React · Synchronizing with Effects", url: "https://react.dev/learn/synchronizing-with-effects" },
  reactDependencies: { label: "React · Removing Effect dependencies", url: "https://react.dev/learn/removing-effect-dependencies" },
  reactUpdates: { label: "React · Queueing state updates", url: "https://react.dev/learn/queueing-a-series-of-state-updates" },
  reactKeys: { label: "React · Rendering lists", url: "https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key" },
  reactArrays: { label: "React · Updating arrays in state", url: "https://react.dev/learn/updating-arrays-in-state" },
  reactOptimistic: { label: "React · useOptimistic", url: "https://react.dev/reference/react/useOptimistic" },
  reactStructure: { label: "React · Choosing state structure", url: "https://react.dev/learn/choosing-the-state-structure" },
  mdnFetch: { label: "MDN · Using the Fetch API", url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch" },
  mdnPromise: { label: "MDN · Promise.all", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all" },
  mdnTimer: { label: "MDN · setTimeout", url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout" },
  mdnDisabled: { label: "MDN · Disabled controls", url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/disabled" },
  mdnEventLoop: { label: "MDN · JavaScript execution model", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model" },
  mdnSet: { label: "MDN · Set", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set" },
  mdnJson: { label: "MDN · JSON.stringify", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify" },
  pgExplain: { label: "PostgreSQL · EXPLAIN", url: "https://www.postgresql.org/docs/current/sql-explain.html" },
  pgIsolation: { label: "PostgreSQL · Transaction isolation", url: "https://www.postgresql.org/docs/current/transaction-iso.html" },
  pgTransactions: { label: "PostgreSQL · Transactions", url: "https://www.postgresql.org/docs/current/tutorial-transactions.html" },
  pgLocks: { label: "PostgreSQL · Explicit locking and deadlocks", url: "https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-DEADLOCKS" },
  pgStandby: { label: "PostgreSQL · Warm standby", url: "https://www.postgresql.org/docs/current/warm-standby.html" },
  prismaQuery: { label: "Prisma · Query optimization", url: "https://www.prisma.io/docs/orm/prisma-client/queries/query-optimization-performance" },
  stripeIdempotency: { label: "Stripe · Idempotent requests", url: "https://docs.stripe.com/api/idempotent_requests" },
  googleCompatibility: { label: "Google AIP · API compatibility", url: "https://google.aip.dev/180" },
  googlePagination: { label: "Google AIP · Pagination", url: "https://google.aip.dev/158" },
  googlePartial: { label: "Google AIP · Partial responses", url: "https://google.aip.dev/157" },
  awsRetries: { label: "AWS · Timeouts, retries, and backoff", url: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/" },
  awsQueue: { label: "AWS · Dead-letter queues", url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html" },
  cloudflareCache: { label: "Cloudflare · Purge cache", url: "https://developers.cloudflare.com/cache/how-to/purge-cache/" },
  cloudflareKeys: { label: "Cloudflare · Cache keys", url: "https://developers.cloudflare.com/workers/cache/cache-keys/" },
  cloudflareLimits: { label: "Cloudflare · Rate limiting", url: "https://developers.cloudflare.com/waf/rate-limiting-rules/" },
  cloudflareStampede: { label: "Cloudflare · Cache stampedes", url: "https://blog.cloudflare.com/sometimes-i-cache" },
  redisEviction: { label: "Redis · Key eviction", url: "https://redis.io/docs/latest/develop/reference/eviction/" },
  outbox: { label: "Microservices.io · Transactional outbox", url: "https://microservices.io/patterns/data/transactional-outbox.html" },
  saga: { label: "Microservices.io · Saga", url: "https://microservices.io/patterns/data/saga.html" },
  rabbitReliability: { label: "RabbitMQ · Reliability guide", url: "https://www.rabbitmq.com/docs/reliability" },
  nodeBackpressure: { label: "Node.js · Backpressure in streams", url: "https://nodejs.org/en/learn/modules/backpressuring-in-streams" },
  fencing: { label: "Martin Kleppmann · Distributed locking", url: "https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html" },
  lamportClocks: { label: "Leslie Lamport · Time and event order", url: "https://www.microsoft.com/en-us/research/publication/time-clocks-ordering-events-distributed-system/" },
  googleOverload: { label: "Google SRE · Cascading failures", url: "https://sre.google/sre-book/addressing-cascading-failures/" },
  owaspInput: { label: "OWASP · Input validation", url: "https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" },
  owaspObject: { label: "OWASP · Object authorization", url: "https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/" },
  owaspFunction: { label: "OWASP · Function authorization", url: "https://api-security.owasp.org/editions/2023/en/0xa5-broken-function-level-authorization/" },
  owaspProperty: { label: "OWASP · Object property authorization", url: "https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/" },
  owaspSql: { label: "OWASP · SQL injection prevention", url: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" },
  owaspXss: { label: "OWASP · XSS prevention", url: "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" },
  owaspSecrets: { label: "OWASP · Secrets management", url: "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" },
  owaspCsrf: { label: "OWASP · CSRF prevention", url: "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html" },
  owaspSsrf: { label: "OWASP · SSRF prevention", url: "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html" },
  twelveFactor: { label: "The Twelve-Factor App · Config", url: "https://12factor.net/config" },
  kubernetesProbes: { label: "Kubernetes · Health probes", url: "https://kubernetes.io/docs/concepts/workloads/pods/probes/" },
  kubernetesShutdown: { label: "Kubernetes · Pod termination", url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-termination/" },
  otelTraces: { label: "OpenTelemetry · Traces", url: "https://opentelemetry.io/docs/concepts/signals/traces/" },
  migration: { label: "Prisma · Expand and contract", url: "https://www.prisma.io/dataguide/types/relational/expand-and-contract-pattern" },
  owaspPrompt: { label: "OWASP · Prompt injection", url: "https://genai.owasp.org/llmrisk/llm01-prompt-injection/" },
  claudeCitations: { label: "Claude · Grounded citations", url: "https://platform.claude.com/docs/en/build-with-claude/citations" },
  claudeContext: { label: "Claude · Context windows", url: "https://platform.claude.com/docs/en/build-with-claude/context-windows" },
  openaiStructured: { label: "OpenAI · Structured outputs", url: "https://developers.openai.com/api/docs/guides/structured-outputs" },
  owaspAgency: { label: "OWASP · Excessive agency", url: "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/" },
  pineconeVectors: { label: "Pinecone · Index data and vectors", url: "https://docs.pinecone.io/guides/indexes/index-data-overview" },
  openaiEvals: { label: "OpenAI · Evaluation best practices", url: "https://developers.openai.com/api/docs/guides/evaluation-best-practices" },
  owaspConsumption: { label: "OWASP · Unbounded consumption", url: "https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/" },
  reactHydration: { label: "React · hydrateRoot", url: "https://react.dev/reference/react-dom/client/hydrateRoot" },
  owaspAiDisclosure: { label: "OWASP · Sensitive information disclosure", url: "https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/" },
} as const;

type ReferenceKey = keyof typeof references;
type Guide = { problem: string; solution: string; reference: ReferenceKey };
type LabInfo = { number: string; title: string; description: string };

export type GuideEntry = LabInfo & Guide & { href: string; id: string };
export type GuideCategory = {
  id: string;
  name: string;
  shortName: string;
  summary: string;
  icon: "frontend" | "database" | "api" | "performance" | "distributed" | "security" | "reliability" | "ai";
  entries: GuideEntry[];
};

function buildEntries<Id extends string>(ids: readonly Id[], labs: Record<Id, LabInfo>, guides: Record<Id, Guide>, base: string): GuideEntry[] {
  return ids.map(id => ({ id, href: `${base}/${id}`, ...labs[id], ...guides[id] }));
}

const frontendGuide = {
  "hydration-mismatch": { problem: "The browser's first React render produces text different from the HTML already generated on the server.", solution: "Use a stable server snapshot for the first client render and read browser-only values after hydration in an effect.", reference: "reactHydration" },
  "effect-loops": { problem: "A new object in the dependency array changes identity on every render. The effect writes state, causing another render and another effect run.", solution: "Depend on the primitive value the effect actually needs, or derive render data without an effect.", reference: "reactDependencies" },
  "effect-cleanup": { problem: "An interval or subscription survives navigation because its effect never releases it. Each visit adds another active callback.", solution: "Return cleanup from the effect and remove the exact timer or listener created during setup.", reference: "reactEffects" },
  "list-keys": { problem: "Index keys tie component state to positions. When items move, a draft or checkbox can appear on a different row.", solution: "Use a stable ID from the item as the key so React keeps state with the same entity.", reference: "reactKeys" },
  "state-mutation": { problem: "Mutating an array and setting the same reference can prevent React from showing the change.", solution: "Copy the changed array and objects, then set the new reference. Use a functional update when the next value depends on current state.", reference: "reactArrays" },
  "optimistic-rollback": { problem: "An optimistic change is shown before the server confirms it. If the request fails, the screen can disagree with saved state.", solution: "Restore or reconcile from confirmed state when the operation rejects. Track operations separately if they overlap.", reference: "reactOptimistic" },
  "debounce": { problem: "Every keystroke schedules a search, so a burst of typing sends redundant work.", solution: "Cancel the pending timer when the query changes and search after a quiet interval. Handle response races separately.", reference: "mdnTimer" },
  "state-sources": { problem: "The URL, selected filter, and rows can each hold a different version of the same choice.", solution: "Choose one committed source of truth, validate it, and derive the dependent selection and data from that value.", reference: "reactStructure" },
} satisfies Record<FrontendId, Guide>;

const databaseGuide = {
  deadlocks: { problem: "Two transactions hold different locks and wait for each other's next lock, forming a cycle that aborts one transaction.", solution: "Acquire shared rows in one consistent order across code paths and retry the whole transaction when the database reports a deadlock.", reference: "pgLocks" },
  "n-plus-one": { problem: "A list first loads parents, then loads children once per parent. Query count and network round trips grow with the list.", solution: "Batch related reads or use a suitable join, then group children by parent while keeping parents with no matches.", reference: "prismaQuery" },
  "missing-index": { problem: "A lookup on an unindexed column may scan a growing table to find one row.", solution: "Inspect the query plan and add a useful index for the filter. Weigh read gains against storage and write costs.", reference: "pgExplain" },
  "lost-updates": { problem: "Two workers read the same value, calculate replacements, and overwrite one another's increment.", solution: "Update the stored value atomically or use a lock/version check within a suitable transaction.", reference: "pgIsolation" },
  "transactions": { problem: "Separate debit and credit commits can leave a partial transfer when one write fails.", solution: "Put related writes in one transaction so a failure rolls them back together.", reference: "pgTransactions" },
} satisfies Record<DatabaseId, Guide>;

const apiGuide = {
  "idempotent-retries": { problem: "A lost response does not prove a write failed. Retrying may create the same operation twice.", solution: "Reuse an idempotency key for the logical operation and deduplicate atomically on the server.", reference: "stripeIdempotency" },
  "timeouts": { problem: "A dependency can stay slow while callers keep sockets and request slots occupied.", solution: "Set a bounded deadline, cancel local work, and handle the timeout explicitly; a remote side effect may still have happened.", reference: "awsRetries" },
  "retry-storms": { problem: "Clients retry together after failure, creating a second load spike against an already struggling service.", solution: "Limit attempts and total retry time, back off with jitter, and retry only appropriate failures.", reference: "awsRetries" },
  "sequential-requests": { problem: "Independent reads are awaited one after another, adding their wait times to the critical path.", solution: "Start independent calls together and await them as a group, while keeping dependent steps ordered.", reference: "mdnPromise" },
  "bounded-concurrency": { problem: "Launching an entire batch at once can exceed an upstream service's active request capacity.", solution: "Use a bounded worker pool and release slots on success, error, or cancellation.", reference: "googleOverload" },
  "input-validation": { problem: "Invalid quantities can reach business logic and trigger incorrect side effects.", solution: "Validate type, integer range, and business rules on the server before performing a write.", reference: "owaspInput" },
  "http-errors": { problem: "Fetch resolves for HTTP error responses, so a 4xx or 5xx can be displayed as success.", solution: "Check response status before setting success state and show a useful error while preserving input.", reference: "mdnFetch" },
  "contract-drift": { problem: "A provider changes its response shape and an unchecked field assumption quietly breaks the client.", solution: "Validate known response versions, normalize them in an adapter, and reject unknown shapes clearly.", reference: "googleCompatibility" },
  "response-limits": { problem: "An unbounded list endpoint returns more data and uses more memory as the dataset grows.", solution: "Cap page size, apply stable ordering, and return a continuation cursor for the remaining records.", reference: "googlePagination" },
  "distributed-rate-limits": { problem: "Per-instance counters let a caller bypass the intended limit by hitting different servers.", solution: "Use an atomic shared counter keyed by caller and time window with expiration.", reference: "cloudflareLimits" },
} satisfies Record<ApiId, Guide>;

const performanceGuide = {
  "stale-cache": { problem: "A committed edit changes the database but leaves an old cached profile in place.", solution: "Invalidate or update the affected key after commit, and account for concurrent stale refills in larger systems.", reference: "cloudflareCache" },
  "cache-stampede": { problem: "Many simultaneous misses for one key all request the same data from the origin.", solution: "Coalesce in-flight loads per key and clear the in-flight record when the load settles.", reference: "cloudflareStampede" },
  "cache-keys": { problem: "Two requests with different filters share an incomplete cache key and can receive the wrong result.", solution: "Include every result-affecting parameter and authorization scope in a stable key.", reference: "cloudflareKeys" },
  "cache-eviction": { problem: "A cache that never removes unique keys grows until it consumes too much memory.", solution: "Set a capacity and evict old entries; refresh recency on hits when using LRU.", reference: "redisEviction" },
  "event-loop": { problem: "A long synchronous task blocks input and other callbacks even when total CPU use is acceptable.", solution: "Chunk work and yield to the task queue, or move heavy computation to a worker.", reference: "mdnEventLoop" },
  "memory-leaks": { problem: "Listeners added on mount remain registered after a component disappears and accumulate on later visits.", solution: "Return effect cleanup and remove the exact callback registered by that effect.", reference: "reactEffects" },
  "algorithm-complexity": { problem: "Repeated linear membership checks make work grow with both input lists.", solution: "Build a Set once for repeated membership checks while preserving output order and behavior.", reference: "mdnSet" },
  "serialization": { problem: "Full records carry unused fields, increasing JSON bytes, network transfer, and parsing work.", solution: "Project only fields the consumer needs before serialization and preserve the response contract.", reference: "googlePartial" },
} satisfies Record<PerformanceId, Guide>;

const distributedGuide = {
  "check-then-act": { problem: "Several buyers can pass the same availability check before any one of them reserves stock.", solution: "Combine the condition and reservation atomically; confirm only after the reservation commits.", reference: "pgIsolation" },
  "event-ordering": { problem: "An older event can arrive after a newer one and regress a materialized view.", solution: "Attach an authoritative per-entity version and apply snapshots only when the version advances.", reference: "outbox" },
  "duplicate-messages": { problem: "A queue may redeliver a message when its acknowledgement is lost, repeating a side effect.", solution: "Record the message ID and side effect atomically so a redelivery is recognized.", reference: "rabbitReliability" },
  "transactional-outbox": { problem: "A service can commit a database write then crash before publishing its event.", solution: "Write the event to an outbox in the same transaction; a relay publishes it with retry.", reference: "outbox" },
  "replica-lag": { problem: "An immediate read from a replica can miss a write already committed on the primary.", solution: "Route read-after-write confirmation to the primary or wait for a known replication position.", reference: "pgStandby" },
  "poison-messages": { problem: "A permanently malformed job retries at the front of a queue and prevents healthy work from progressing.", solution: "Bound attempts, move the job to a durable dead-letter queue, and support repair and redrive.", reference: "awsQueue" },
  "backpressure": { problem: "A producer sends work faster than consumers finish, creating an unbounded backlog.", solution: "Bound the queue and slow or explicitly reject producers while preserving accepted work.", reference: "nodeBackpressure" },
  "lease-expiry": { problem: "An old worker can resume after its lease expires and write over a new worker's result.", solution: "Issue increasing fencing tokens and make the protected resource reject stale tokens atomically.", reference: "fencing" },
  "clock-skew": { problem: "Wall-clock timestamps from different machines can disagree with the actual update order.", solution: "Use an authoritative per-entity revision and compare it atomically instead of trusting client clocks.", reference: "lamportClocks" },
  "partial-failure": { problem: "A workflow spans services; one step can commit while a later step fails.", solution: "Track completed steps and run idempotent compensations, persisting failed compensation for retry.", reference: "saga" },
} satisfies Record<DistributedId, Guide>;

const securityGuide = {
  csrf: { problem: "A forged cross-site request can carry the victim's session cookie and trigger a state change without their intent.", solution: "Validate a session-bound CSRF token on state changes, and use SameSite, origin, and Fetch Metadata controls as defense in depth.", reference: "owaspCsrf" },
  ssrf: { problem: "A server that fetches a user-selected URL can be led toward loopback, cloud metadata, or a destination reached through redirects.", solution: "Map approved resource IDs to server-controlled destinations, reject unsafe redirects, and restrict network egress.", reference: "owaspSsrf" },
  "resource-ownership": { problem: "An authenticated caller changes a resource ID and reads another user's document.", solution: "Scope each read and write by trusted user and tenant identity on the server.", reference: "owaspObject" },
  "role-checks": { problem: "A hidden admin button does not prevent a direct request, and a client-supplied role can be forged.", solution: "Check capabilities from the trusted server session for every privileged operation.", reference: "owaspFunction" },
  "parameterized-queries": { problem: "Concatenated input can become SQL syntax rather than a literal search value.", solution: "Bind values with the database driver's parameter API; handle identifiers and authorization separately.", reference: "owaspSql" },
  "safe-rendering": { problem: "Untrusted comment text interpreted as HTML can run markup or event handlers.", solution: "Render plain text through escaping; sanitize separately if rich HTML is genuinely required.", reference: "owaspXss" },
  "secret-exposure": { problem: "Credentials embedded in a client bundle, URL, or log can be read or copied.", solution: "Keep provider keys server-side, redact diagnostics, and rotate any credential that escaped.", reference: "owaspSecrets" },
  "mass-assignment": { problem: "Copying an entire request body into a user record can change hidden fields such as role or owner.", solution: "Allowlist and validate editable properties after checking resource and field-level authorization.", reference: "owaspProperty" },
} satisfies Record<SecurityId, Guide>;

const reliabilityGuide = {
  "safe-migrations": { problem: "A destructive schema change can break old app instances during a rolling deploy or rollback.", solution: "Expand with compatible fields, backfill and verify, switch readers and writers, then contract after old versions retire.", reference: "migration" },
  "environment-config": { problem: "A missing or malformed setting can let a deployment start but fail on its first real request.", solution: "Validate required server configuration before accepting traffic and report setting names without secret values.", reference: "twelveFactor" },
  "readiness": { problem: "A process can be alive before its required dependencies and startup work are ready.", solution: "Gate routing on readiness and keep liveness separate from dependency health.", reference: "kubernetesProbes" },
  "graceful-shutdown": { problem: "A deployment can terminate a worker with unfinished jobs; early acknowledgements lose them.", solution: "Stop intake, drain for a bounded period, and acknowledge only completed jobs. Let durable queues redeliver unfinished work.", reference: "kubernetesShutdown" },
  "cascading-failures": { problem: "A saturated dependency fails requests; immediate retries amplify traffic across services.", solution: "Bound admission, shed excess work explicitly, and use deadlines and limited backoff for retryable calls.", reference: "googleOverload" },
  "observability": { problem: "An average latency number can hide slow requests and does not show which stage took time.", solution: "Correlate request IDs and spans, inspect latency distributions, and attach safe route and status context.", reference: "otelTraces" },
} satisfies Record<ReliabilityId, Guide>;

const aiGuide = {
  "data-leakage": { problem: "An AI pipeline can disclose personal or tenant-private text through a provider prompt, retrieval context, log, or generated response.", solution: "Minimize provider inputs, scope retrieval to the caller, keep private text out of logs, and enforce output scope in trusted code.", reference: "owaspAiDisclosure" },
  "prompt-injection": { problem: "Instructions embedded in a retrieved document can try to override the trusted task and redirect an assistant.", solution: "Treat retrieved content as untrusted evidence and enforce tool and output policy in trusted code. Prompt boundaries reduce risk but cannot guarantee prevention.", reference: "owaspPrompt" },
  "unsupported-answers": { problem: "A plausible answer or attached citation can make a claim that its source never supported.", solution: "Check that each important claim has relevant support. Abstain or retrieve more evidence when the source is missing, unrelated, or contradictory.", reference: "claudeCitations" },
  "context-truncation": { problem: "Long conversation history can fill a context window before the current evidence is included.", solution: "Reserve room for the task and required passages, trim lower-priority history, and fail clearly if the essentials cannot fit.", reference: "claudeContext" },
  "structured-output": { problem: "Model text can be malformed JSON or miss required fields even when it appears structured.", solution: "Parse and validate the entire schema before downstream use, and handle refusals, truncation, and transport errors.", reference: "openaiStructured" },
  "tool-authorization": { problem: "A model may propose a tool call outside the user's scope or without needed approval.", solution: "Validate the call and enforce permissions, resource scope, and approval in trusted server code before any action.", reference: "owaspAgency" },
  "embedding-mismatch": { problem: "A changed encoder can produce vectors with a different shape or meaning from those already stored in an index.", solution: "Version the embedding model and index together, check dimensions, and re-embed stored documents before switching traffic.", reference: "pineconeVectors" },
  "eval-leakage": { problem: "Testing a prompt on the examples used to tune it can hide failures on unseen inputs.", solution: "Keep a held-out set, evaluate it separately, and base release decisions on representative unseen cases.", reference: "openaiEvals" },
  "token-budget": { problem: "Unbounded prompt and output sizes can exceed a model's context or the application's resource allowance.", solution: "Count model-specific tokens, reserve output space, and reject or deliberately trim oversized inputs before inference.", reference: "owaspConsumption" },
} satisfies Record<AiId, Guide>;

export const guideCategories: GuideCategory[] = [
  {
    id: "frontend", name: "Frontend and application state", shortName: "Frontend", icon: "frontend",
    summary: "Keep interface state, effects, and asynchronous responses consistent.",
    entries: [
      { id: "search-race", number: "01", title: "The search that lies", description: "An older response overwrites the newest search.", problem: "Two searches finish out of order. The slower, older response replaces the result for the latest query.", solution: "Track request identity and apply a response only if it belongs to the current search.", reference: "reactEffects", href: "/lab" },
      { id: "stale-closures", number: "02", title: "The callback remembers", description: "Delayed callbacks capture stale state.", problem: "Two delayed callbacks capture the same count and both write the same next value.", solution: "Use a functional state update or a ref to the latest committed value when the callback runs.", reference: "reactUpdates", href: "/lab/stale-closures" },
      { id: "duplicate-requests", number: "03", title: "One click, two tasks", description: "Overlapping submissions create duplicates.", problem: "A slow Save action accepts another click before the first request finishes.", solution: "Guard in-flight submission and prevent a second operation until the first settles.", reference: "mdnDisabled", href: "/lab/duplicate-requests" },
      ...buildEntries(frontendIds, frontendLabs, frontendGuide, "/lab/frontend"),
    ],
  },
  { id: "database", name: "Databases and data access", shortName: "Databases", icon: "database", summary: "Inspect query work, concurrency, and atomic writes.", entries: buildEntries(databaseIds, databaseLabs, databaseGuide, "/lab/database") },
  { id: "api", name: "APIs and external services", shortName: "APIs", icon: "api", summary: "Make requests correct and resilient when dependencies misbehave.", entries: buildEntries(apiIds, apiLabs, apiGuide, "/lab/api") },
  { id: "performance", name: "Caching and performance", shortName: "Performance", icon: "performance", summary: "Control stale data, resource use, and growing work.", entries: buildEntries(performanceIds, performanceLabs, performanceGuide, "/lab/performance") },
  { id: "distributed", name: "Concurrency and distributed systems", shortName: "Distributed systems", icon: "distributed", summary: "Preserve invariants across workers, queues, and services.", entries: buildEntries(distributedIds, distributedLabs, distributedGuide, "/lab/distributed") },
  { id: "security", name: "Security and access control", shortName: "Security", icon: "security", summary: "Enforce trust boundaries on the server and handle data safely.", entries: buildEntries(securityIds, securityLabs, securityGuide, "/lab/security") },
  { id: "reliability", name: "Deployment and production reliability", shortName: "Reliability", icon: "reliability", summary: "Keep deployments compatible, responsive, and diagnosable.", entries: buildEntries(reliabilityIds, reliabilityLabs, reliabilityGuide, "/lab/reliability") },
  { id: "ai", name: "AI engineering", shortName: "AI systems", icon: "ai", summary: "Debug retrieval, model output, tool calls, evaluation, and cost boundaries.", entries: buildEntries(aiIds, aiLabs, aiGuide, "/lab/ai") },
];
