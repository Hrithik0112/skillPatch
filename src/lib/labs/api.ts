export const apiIds = ["idempotent-retries", "timeouts", "retry-storms", "sequential-requests", "bounded-concurrency", "input-validation", "http-errors", "contract-drift", "response-limits", "distributed-rate-limits"] as const;
export type ApiId = typeof apiIds[number];
type Scenario = { label: string; input: number; expected: number };
type ApiLesson = { number: string; title: string; description: string; metric: string; inputLabel: string; broken: string; fixed: string; code: [string, string]; concepts: string; scenarios: Scenario[] };
export const apiLabs: Record<ApiId, ApiLesson> = {
  "idempotent-retries": {
    number: "08", title: "The retry placed two orders", description: "The server saves an order, but its response is lost. Retry the same operation without creating another order.", metric: "Orders created", inputLabel: "Attempts for the same operation", broken: "Create an order for every attempt", fixed: "Reuse an idempotency key",
    code: ["// Response lost after the server commits.\nawait createOrder(order);\nawait createOrder(order); // retry", "// Same key and payload for retries of one operation.\nawait createOrder(order, { idempotencyKey: operationId });\n// Server atomically stores the result with the key,\n// then returns that result on retries."],
    concepts: "C1: a timeout does not prove the side effect failed. C2: retries can duplicate an already committed operation. C3: retry the same logical operation using the same idempotency key. C4: the server must atomically deduplicate and preserve the result, checking payload compatibility.",
    scenarios: [1, 2, 3, 5].map(input => ({ label: `${input} attempts, first response lost`, input, expected: 1 })),
  },
  timeouts: {
    number: "09", title: "The dependency never answered", description: "A slow dependency occupies a request slot. Bound the wait and release the slot when the deadline expires.", metric: "Slot occupied (ms)", inputLabel: "Dependency delay (ms)", broken: "Wait indefinitely", fixed: "Apply a 1,000 ms deadline",
    code: ["const response = await fetch(dependencyUrl);", "const response = await fetch(dependencyUrl, {\n  signal: AbortSignal.timeout(1000)\n});\n// Handle timeout, release resources, report failure.\n// Cancellation does not undo a remote committed write."],
    concepts: "C1: a dependency can respond slowly or never respond. C2: waiting consumes request resources. C3: use a bounded timeout and handle cancellation with cleanup. C4: choose deadlines from latency needs; a timeout does not roll back remote side effects.",
    scenarios: [100, 800, 2000, 10000].map(input => ({ label: `Dependency takes ${input} ms`, input, expected: Math.min(input, 1000) })),
  },
  "retry-storms": {
    number: "10", title: "Everyone retried at once", description: "Clients receive a transient failure together. Spread their next retry so a recovering service is not hit by another burst.", metric: "Peak retries in a 100 ms bucket", inputLabel: "Retrying clients", broken: "Retry all clients after 100 ms", fixed: "Use bounded backoff with jitter",
    code: ["await sleep(100);\nreturn retry(); // all clients wake together", "// Retry transient errors only, within a retry budget.\nconst cap = Math.min(2000, 200 * 2 ** attempt);\nawait sleep(Math.random() * cap);\n// Limit attempts and honor Retry-After where supplied."],
    concepts: "C1: synchronized retries create another traffic burst. C2: retries can amplify overload. C3: exponential backoff with jitter spreads retry times. C4: cap attempts and total retry time, retry only suitable errors, and respect Retry-After.",
    scenarios: [4, 8, 12, 20].map(input => ({ label: `${input} clients retry after one failure`, input, expected: Math.ceil(input / 4) })),
  },
  "sequential-requests": {
    number: "11", title: "The dashboard waits in line", description: "Independent widgets each take 200 ms to load. Start them together to avoid adding their waiting times.", metric: "Dashboard ready (ms)", inputLabel: "Independent widgets", broken: "Await each widget in sequence", fixed: "Start independent reads together",
    code: ["for (const widget of widgets) {\n  results.push(await loadWidget(widget));\n}", "const results = await Promise.all(\n  widgets.map(widget => loadWidget(widget))\n);\n// Only parallelize independent work within capacity."],
    concepts: "C1: the reads are independent. C2: sequential awaits add latency. C3: starting independent reads together reduces critical path time. C4: manage capacity and failure behavior; dependent operations must retain their ordering.",
    scenarios: [1, 2, 3, 4].map(input => ({ label: `${input} widgets, 200 ms each`, input, expected: 200 })),
  },
  "bounded-concurrency": {
    number: "12", title: "A thousand requests at once", description: "An upstream accepts only three concurrent calls. Process a batch without overwhelming that limit.", metric: "Completed jobs", inputLabel: "Batch jobs", broken: "Start every job at once", fixed: "Use a pool of three workers",
    code: ["await Promise.all(jobs.map(callUpstream));", "// Workers claim the next job only after completion.\nawait runWorkerPool(jobs, { concurrency: 3 }, callUpstream);\n// runWorkerPool is a teaching helper, not a built-in API."],
    concepts: "C1: unbounded parallel calls can exceed dependency capacity. C2: excess concurrent requests can be rejected. C3: a worker pool bounds active work while processing the entire batch. C4: handle errors and cancellation without leaking worker slots.",
    scenarios: [1, 3, 6, 12].map(input => ({ label: `${input} jobs; upstream capacity 3`, input, expected: input })),
  },
  "input-validation": {
    number: "13", title: "The order with minus two items", description: "Validate quantity on the server before creating an order or changing inventory.", metric: "Accepted orders", inputLabel: "Submitted quantity", broken: "Trust the submitted quantity", fixed: "Require an integer from 1 to 10",
    code: ["await createOrder({ quantity: body.quantity });", "const quantity = z.number().int().min(1).max(10)\n  .parse(body.quantity);\nawait createOrder({ quantity });\n// Validate before side effects; return a useful 4xx."],
    concepts: "C1: request input is untrusted. C2: negative, fractional, or excessive quantities violate the business rule. C3: enforce type, integer, and range validation on the server. C4: reject invalid data before side effects and return a useful client error.",
    scenarios: [-2, 1, 2.5, 11].map(input => ({ label: `Quantity ${input}`, input, expected: Number(Number.isInteger(input) && input >= 1 && input <= 10) })),
  },
  "http-errors": {
    number: "14", title: "The failed save showed success", description: "Fetch resolves for HTTP errors too. Keep a rejected save from displaying a success state.", metric: "Success notifications", inputLabel: "HTTP status", broken: "Show success after fetch resolves", fixed: "Check response.ok before success",
    code: ["await fetch('/save', options);\nshowSuccess();", "const response = await fetch('/save', options);\nif (!response.ok) throw new Error('Save failed');\nshowSuccess();\n// Handle HTTP errors separately from network failures."],
    concepts: "C1: fetch does not reject solely for 4xx or 5xx status. C2: a resolved request may represent application failure. C3: check response.ok or status before a success state. C4: surface failure and preserve user input, also handling network exceptions.",
    scenarios: [200, 201, 400, 503].map(input => ({ label: `Server returns ${input}`, input, expected: Number(input >= 200 && input < 300) })),
  },
  "contract-drift": {
    number: "15", title: "The name field vanished", description: "A provider renames name to displayName. Normalize supported versions and reject unsupported response shapes.", metric: "Correct response handling", inputLabel: "Provider response variant", broken: "Assume name always exists", fixed: "Validate and normalize the contract",
    code: ["const label = response.name;\nrenderName(label);", "// Validate versioned response shapes at the boundary.\nconst user = parseSupportedUser(response);\nrenderName(user.displayName);\n// Adapter supports name or displayName as strings;\n// reject missing or malformed fields explicitly."],
    concepts: "C1: external response shapes can change. C2: unchecked field assumptions can silently break a client. C3: validate supported shapes and normalize through an adapter. C4: reject unknown shapes explicitly and coordinate version compatibility.",
    scenarios: [1, 2, 3, 4].map(input => ({ label: ["Legacy name field", "New displayName field", "Missing name fields", "Name has wrong type"][input - 1], input, expected: 1 })),
  },
  "response-limits": {
    number: "16", title: "The list that returned everything", description: "Bound list responses with a server-enforced page limit and a continuation cursor.", metric: "Rows in first response", inputLabel: "Available records", broken: "Return every record", fixed: "Return a page of at most 20",
    code: ["return db.items.findMany();", "const limit = Math.min(validatedLimit ?? 20, 20);\nconst rows = await db.items.findMany({\n  take: limit + 1, cursor: validatedCursor, orderBy: stableOrder\n});\n// Return at most limit rows and a next cursor."],
    concepts: "C1: unbounded list responses grow with dataset size. C2: large payloads cost memory, bandwidth, and latency. C3: enforce server page limits. C4: supply stable ordering and a continuation cursor so all records remain reachable.",
    scenarios: [0, 10, 50, 1000].map(input => ({ label: `${input} available records`, input, expected: Math.min(input, 20) })),
  },
  "distributed-rate-limits": {
    number: "17", title: "The limit reset on another server", description: "Requests rotate across two application instances. Enforce one shared quota per user and time window.", metric: "Accepted requests for one user", inputLabel: "Requests in the same window", broken: "Keep counters on each instance", fixed: "Use an atomic shared counter",
    code: ["if (localCounts[userId] < 3) {\n  localCounts[userId]++;\n  return accept();\n}", "// One atomic shared operation increments and sets expiry.\nconst count = await sharedWindowCounter(userId, windowId);\nif (count > 3) return tooManyRequests();\n// Key by authenticated identity and expire each window."],
    concepts: "C1: local counters are separate on different instances. C2: rotating requests can exceed the intended per-user limit. C3: use an atomic shared quota counter. C4: scope by user and window with expiry; separate users must not consume one another's quota.",
    scenarios: [2, 3, 4, 8].map(input => ({ label: `${input} requests across two instances`, input, expected: Math.min(input, 3) })),
  },
};

export type ApiObservation = { value: number; trace: string[] };
export function simulateApi(id: ApiId, repaired: boolean, input: number): ApiObservation {
  const trace: string[] = [];
  let value = 0;
  switch (id) {
    case "idempotent-retries": {
      const saved = new Map<string, number>();
      for (let i = 0; i < input; i++) {
        const key = repaired ? "operation-1" : `attempt-${i}`;
        if (!saved.has(key)) saved.set(key, saved.size + 1);
        trace.push(`Attempt ${i + 1}: order ${saved.get(key)}${i === 0 ? " committed; response lost" : repaired ? " returned from stored result" : " created again"}.`);
      }
      value = saved.size; break;
    }
    case "timeouts":
      value = repaired ? Math.min(input, 1000) : input;
      trace.push("Request starts at 0 ms.", repaired && input > 1000 ? "1,000 ms: deadline aborts the local wait; report timeout and release the slot." : `${input} ms: dependency responds; release the slot.`, "Remote work may continue after local cancellation."); break;
    case "retry-storms": {
      const buckets = [0, 0, 0, 0];
      for (let i = 0; i < input; i++) { const bucket = repaired ? i % 4 : 1; buckets[bucket]++; trace.push(`Client ${i + 1}: retry at ${bucket * 100 + (repaired ? 25 : 0)} ms.`); }
      value = Math.max(...buckets); trace.push("Illustrative first retry round: fixed jitter offsets make the example repeatable; real jitter is random and does not guarantee an even distribution."); break;
    }
    case "sequential-requests":
      for (let i = 0; i < input; i++) trace.push(`Widget ${i + 1}: ${repaired ? 0 : i * 200}–${repaired ? 200 : (i + 1) * 200} ms.`);
      value = repaired ? 200 : input * 200; break;
    case "bounded-concurrency":
      for (let i = 0; i < input; i++) {
        const accepted = repaired || i < 3;
        if (accepted) value++;
        trace.push(`Job ${i + 1}: ${accepted ? `completed in wave ${repaired ? Math.floor(i / 3) + 1 : 1}` : "rejected: upstream already has 3 active calls"}.`);
      } break;
    case "input-validation":
      value = Number(!repaired || (Number.isInteger(input) && input >= 1 && input <= 10));
      trace.push(`Input quantity = ${input}.`, value ? "Order created and inventory changed." : "400: invalid quantity; no order or inventory change."); break;
    case "http-errors":
      value = Number(!repaired || (input >= 200 && input < 300));
      trace.push(`fetch resolves with status ${input}.`, value ? "UI displays success." : "UI displays an error and keeps the draft."); break;
    case "contract-drift": {
      const payloads: Record<string, unknown>[] = [{ name: "Asha" }, { displayName: "Asha" }, {}, { name: 42 }];
      const body = payloads[input - 1];
      const label = repaired ? body.displayName ?? body.name : body.name;
      const valid = typeof label === "string";
      trace.push(`Provider: ${JSON.stringify(body)}.`, valid ? `Render ${label}.` : repaired ? "Reject unsupported contract and show a service error." : `Render ${String(label)} without a contract check.`);
      value = Number(valid || repaired); break;
    }
    case "response-limits":
      value = repaired ? Math.min(input, 20) : input;
      trace.push(`Dataset contains ${input} records.`, `First response contains ${value} records.`, input > value ? "Return a continuation cursor for the next page." : "All records fit in this response."); break;
    case "distributed-rate-limits": {
      const counters = new Map<string, number>();
      for (let i = 0; i < input; i++) {
        const server = i % 2;
        const key = repaired ? "user-1:window-1" : `server-${server}:user-1:window-1`;
        const count = (counters.get(key) ?? 0) + 1; counters.set(key, count);
        if (count <= 3) value++;
        trace.push(`Request ${i + 1} → server ${server + 1}: count ${count}, ${count <= 3 ? "accepted" : "429: quota exceeded"}.`);
      } break;
    }
  }
  return { value, trace };
}
