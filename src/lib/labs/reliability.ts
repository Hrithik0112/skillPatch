export const reliabilityIds = ["safe-migrations", "environment-config", "readiness", "graceful-shutdown", "cascading-failures", "observability"] as const;
export type ReliabilityId = typeof reliabilityIds[number];
type Scenario = { label: string; input: number; expected: number };
type Lesson = { number: string; title: string; description: string; metric: string; broken: string; fixed: string; code: [string, string]; concepts: string; scenarios: Scenario[] };
export const reliabilityLabs: Record<ReliabilityId, Lesson> = {
  "safe-migrations": {
    number: "49", title: "The schema changed before the fleet", description: "A rolling deployment leaves old and new instances running together. Expand the schema and keep both versions compatible through the rollback window.", metric: "Successful compatible reads", broken: "Rename the column before rollout", fixed: "Expand, backfill, roll out, then contract",
    code: ["ALTER TABLE profiles RENAME COLUMN name TO display_name;\n-- Old instances still read name during the rollout.", "-- 1. Add display_name; retain name.\n-- 2. Deploy compatible reads and dual writes.\n-- 3. Backfill existing rows and verify consistency.\n-- 4. Roll out new readers; keep rollback compatibility.\n-- 5. Drop the old field only after old readers/writers\n--    and the rollback window are retired."],
    concepts: "C1: rolling deploys run multiple application versions against one schema. C2: destructive schema changes can break old instances and rollback. C3: use expand/contract with compatible reads/writes and verified backfill. C4: contract only after old consumers and rollback requirements are retired; DDL locking and backfill load need separate planning.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Old instances still serving", "Mixed old and new fleet", "New fleet after backfill", "Rollback to old application"][input], input, expected: 2 })),
  },
  "environment-config": {
    number: "50", title: "Preview worked, production did not", description: "Production starts with missing or malformed service configuration. Validate required settings before routing traffic and report names rather than secret values.", metric: "Requests routed to invalid configuration", broken: "Start without validating configuration", fixed: "Validate before becoming ready",
    code: ["startServer();\n// Missing configuration fails only when requests arrive.", "const config = validateRequiredConfig(environment);\n// Require an HTTPS service URL and a nonempty private token.\n// On failure: stay unready and report setting names only.\nawait initializeDependencies(config);\nmarkReady();\n// Validation does not prove a dependency is healthy."],
    concepts: "C1: deployment environments have independent configuration. C2: missing or malformed settings can cause production-only failures. C3: validate required settings before accepting traffic. C4: report setting names without secret values and check runtime dependency health separately.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Valid production configuration", "Missing SERVICE_URL", "Malformed SERVICE_URL", "Missing SERVICE_TOKEN"][input], input, expected: 0 })),
  },
  readiness: {
    number: "51", title: "Running did not mean ready", description: "The process starts before its required dependency is initialized. Hold new traffic until readiness succeeds, while treating liveness as a separate question.", metric: "Requests served before ready", broken: "Route traffic as soon as the process starts", fixed: "Gate routing on readiness",
    code: ["listen();\nreportHealthy();\nawait initializeRequiredDependency();", "listenForHealthChecks();\nsetReady(false);\nawait initializeRequiredDependency();\nsetReady(true);\n// Router admits traffic only while ready.\n// Startup grace, liveness, and readiness have distinct roles."],
    concepts: "C1: a running process may not be ready for real requests. C2: routing before required initialization causes failures. C3: gate traffic on readiness and use suitable startup grace. C4: separate liveness from readiness to avoid restart loops during dependency outages; readiness routing depends on the platform integration.",
    scenarios: [0, 2, 5, 9].map(input => ({ label: `Dependency ready at model tick ${input}`, input, expected: 0 })),
  },
  "graceful-shutdown": {
    number: "52", title: "The deploy dropped a running job", description: "A worker acknowledges work before it finishes, then exits during deployment. Stop intake, drain within a deadline, and keep unfinished jobs available for redelivery.", metric: "Jobs lost during shutdown", broken: "Acknowledge on start, then exit immediately", fixed: "Drain and acknowledge only completed work",
    code: ["const job = await queue.take();\nawait queue.ack(job);\nrun(job);\n// SIGTERM immediately exits, losing unfinished work.", "onShutdown(async () => {\n  stopTakingJobs();\n  await drainUntilDeadline(5);\n  // Ack completed jobs only; unfinished jobs stay unacked.\n  // Broker visibility/lease expiry permits redelivery.\n  closeConnections();\n});\n// Redelivered work must be idempotent."],
    concepts: "C1: deployments can stop workers with in-flight jobs. C2: acknowledging before completion can lose work on termination. C3: stop intake and drain with a bounded grace period, acknowledging completed jobs only. C4: uncompleted jobs need durable redelivery and idempotent processing; graceful shutdown cannot guarantee all work finishes before forced termination.",
    scenarios: [1, 3, 8, 12].map(input => ({ label: `Active jobs take 1 and ${input} model ticks; grace 5`, input, expected: 0 })),
  },
  "cascading-failures": {
    number: "53", title: "Retries pulled the next service down", description: "A dependency can accept four concurrent calls. Bound admission and shed excess work explicitly instead of multiplying attempts during overload.", metric: "Dependency calls attempted", broken: "Send every request and immediately retry failures", fixed: "Admit up to four; reject excess explicitly",
    code: ["for (let attempt = 0; attempt < 3; attempt++) {\n  try { return await dependencyCall(); } catch {}\n}", "const slot = bulkhead.tryAcquire();\nif (!slot) return serviceUnavailable();\ntry { return await dependencyCallWithDeadline(); }\nfinally { slot.release(); }\n// Bound retries with backoff/jitter where appropriate.\n// Consider circuit breaking for persistent failures."],
    concepts: "C1: dependency capacity is finite and overload causes failures. C2: retries amplify traffic and can cascade failure across services. C3: bound concurrency and shed excess load explicitly. C4: preserve capacity with timeouts, bounded retry budgets/backoff, and possibly circuit breakers; rejected work is not a successful response.",
    scenarios: [1, 4, 6, 10].map(input => ({ label: `${input} simultaneous calls; dependency capacity 4`, input, expected: Math.min(input, 4) })),
  },
  observability: {
    number: "54", title: "The average hid the slow request", description: "An average response time cannot identify a slow dependency. Correlate one request's spans with latency percentiles and route information.", metric: "Slow stage correctly localized", broken: "Keep only an aggregate average", fixed: "Use correlated spans and latency distribution",
    code: ["metrics.recordAverage('request_ms', durations);\nlog('request complete');", "// Record route, status, latency histogram, and trace ID.\n// Create bounded-cardinality spans around dependencies.\n// Correlate logs using the request/trace ID.\n// Redact credentials and personal data; sample appropriately.\n// Compare p95/p99 with throughput and errors, not averages alone."],
    concepts: "C1: averages can hide slow requests. C2: aggregate latency does not identify which dependency caused delay. C3: correlate request IDs with dependency spans and latency distributions. C4: include route/status and use safe bounded-cardinality telemetry with redaction and suitable sampling; telemetry guides diagnosis rather than proving every root cause.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Slow database read", "Slow auth dependency", "Slow search dependency", "Slow serialization stage"][input], input, expected: 1 })),
  },
};
export type ReliabilityObservation = { value: number; correct: boolean; trace: string[]; preview: string[] };
export function simulateReliability(id: ReliabilityId, repaired: boolean, input: number): ReliabilityObservation {
  let value = 0;
  let correct = true;
  const trace: string[] = [];
  const preview: string[] = [];
  switch (id) {
    case "safe-migrations": {
      const schema: Record<string, string> = repaired ? { name: "Asha", display_name: "Asha" } : { display_name: "Asha" };
      const readers = [["old", "old"], ["old", "new"], ["new", "new"], ["old", "old"]][input];
      trace.push(repaired ? "Expand: add display_name while keeping name; deploy compatible dual writes, backfill, and verify both fields." : "Rename name to display_name; old field no longer exists.");
      for (const version of readers) { const field = version === "old" ? "name" : "display_name"; const result = schema[field]; if (result === "Asha") value++; trace.push(`${version} instance reads ${field}: ${result ?? "ERROR: column missing"}.`); }
      correct = value === readers.length;
      trace.push(repaired ? "Retain both fields through this deployment/rollback observation; contract only after retiring old consumers and rollback requirements." : "A rollback cannot read the renamed field without a compatibility migration.");
      preview.push(`Schema: ${Object.keys(schema).join(", ")}`, `Fleet: ${readers.join(" + ")}`, `Reads succeeded: ${value}/${readers.length}`); break;
    }
    case "environment-config": {
      // These fixtures never read process.env and contain no real service token.
      const fixtures = [{ url: "https://service.example.invalid", tokenPresent: true }, { url: "", tokenPresent: true }, { url: "not-a-url", tokenPresent: true }, { url: "https://service.example.invalid", tokenPresent: false }];
      const config = fixtures[input];
      const errors: string[] = [];
      try { const parsed = new URL(config.url); if (parsed.protocol !== "https:") errors.push("SERVICE_URL"); } catch { errors.push("SERVICE_URL"); }
      if (!config.tokenPresent) errors.push("SERVICE_TOKEN");
      const ready = !repaired || errors.length === 0;
      value = Number(ready && errors.length > 0); correct = value === 0;
      trace.push("Read fictional production settings (no actual environment access).", repaired ? `Validate required configuration: ${errors.length ? errors.join(", ") + " invalid or missing" : "valid"}.` : "Skip validation and mark instance ready.", value ? "First routed request fails due to invalid configuration." : ready ? "Configuration accepted; initialize dependencies before readiness." : "Do not route traffic; report invalid setting names without values.");
      preview.push(`Configuration: ${errors.length ? "invalid" : "valid"}`, `Eligible for initialization: ${ready ? "yes" : "no"}`, `Diagnostic fields: ${repaired ? errors.join(", ") || "none" : "not validated"}`); break;
    }
    case "readiness": {
      let completed = 0;
      const deferred: number[] = [];
      for (const at of [0, 1, 3, 6]) {
        const dependencyReady = at >= input;
        if (!dependencyReady && repaired) { deferred.push(at); trace.push(`Tick ${at}: unready; router holds request away from instance.`); }
        else if (!dependencyReady) { value++; trace.push(`Tick ${at}: routed request fails before dependency is ready.`); }
        else { completed++; trace.push(`Tick ${at}: ready; request succeeds.`); }
      }
      for (const at of deferred) { completed++; trace.push(`Request originally at ${at} retries against the ready instance at tick ${Math.max(at, input)}; succeeds.`); }
      correct = value === 0 && completed === 4;
      trace.push("Retries after readiness are an explicit assumption of this scenario, not a platform guarantee.");
      preview.push(`Dependency ready: tick ${input}`, `Early failures: ${value}`, `Successful responses after retries: ${completed}/4`); break;
    }
    case "graceful-shutdown": {
      const durations = [1, input];
      let completed = 0, redeliverable = 0;
      trace.push("Two durable queue jobs are in progress; shutdown requested at tick 0.");
      if (repaired) trace.push("Stop intake and allow 5 model ticks for draining.");
      durations.forEach((duration, i) => {
        if (!repaired) { value++; trace.push(`Job ${i + 1}: acknowledged at start; forced exit before completion loses work.`); }
        else if (duration <= 5) { completed++; trace.push(`Tick ${duration}: job ${i + 1} completes and is acknowledged.`); }
        else { redeliverable++; trace.push(`Tick 5: job ${i + 1} unfinished; leave unacknowledged for broker redelivery after lease expiry.`); }
      });
      correct = value === 0 && completed + redeliverable === durations.length;
      preview.push(`Completed before exit: ${completed}`, `Durably available for redelivery: ${redeliverable}`, `Lost: ${value}`); break;
    }
    case "cascading-failures": {
      let pending = input, completed = 0, rejected = 0;
      if (repaired) { const admitted = Math.min(input, 4); value = admitted; completed = admitted; rejected = input - admitted; trace.push(`Bulkhead admits ${admitted} requests; ${rejected} receive explicit 503 without calling the dependency.`); }
      else for (let round = 1; round <= 3 && pending > 0; round++) { value += pending; const accepted = Math.min(pending, 4); completed += accepted; pending -= accepted; trace.push(`Round ${round}: ${accepted + pending} calls; dependency handles ${accepted}, rejects ${pending}${pending ? "; retry immediately" : ""}.`); }
      if (!repaired) rejected = pending;
      correct = value <= 4 && completed + rejected === input && completed === Math.min(input, 4);
      preview.push(`Dependency calls: ${value}`, `Successful: ${completed}`, `Rejected explicitly or exhausted: ${rejected}`);
      trace.push("Simplified capacity model: four calls succeed per wave. Real overload may also slow or fail admitted calls; rejection is not success."); break;
    }
    case "observability": {
      const stages = ["database", "auth", "search", "serialization"];
      const spans = stages.map((stage, i) => ({ stage, duration: i === input ? 800 : 20 }));
      const slowRequest = spans.reduce((total, span) => total + span.duration, 0);
      const samples = [...Array<number>(9).fill(20), slowRequest].sort((a, b) => a - b);
      const average = samples.reduce((sum, n) => sum + n, 0) / samples.length;
      trace.push(`10 requests: nine at 20 model ms, one at ${slowRequest} model ms.`, `Average response latency: ${average} model ms.`);
      if (repaired) {
        const slowest = spans.reduce((a, b) => a.duration >= b.duration ? a : b);
        const p95 = samples[Math.ceil(samples.length * .95) - 1];
        trace.push(`Latency histogram p95: ${p95} model ms. Trace demo-request-1: GET /dashboard, status 200.`);
        spans.forEach(span => trace.push(`demo-request-1 / ${span.stage}: ${span.duration} model ms.`));
        value = Number(slowest.stage === stages[input]); preview.push(`Slow stage: ${slowest.stage}`, `p95: ${p95} model ms`, "Trace: demo-request-1; GET /dashboard; HTTP 200");
      } else { preview.push(`Average latency: ${average} model ms`, "Log: request complete", "No request correlation or stage durations available"); trace.push("An average alone cannot identify which stage was slow."); }
      correct = value === 1; break;
    }
  }
  return { value, correct, trace, preview };
}
export function reliabilityPassed(result: ReliabilityObservation, expected: number) {
  return result.correct && result.value === expected;
}
