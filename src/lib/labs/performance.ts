export const performanceIds = ["stale-cache", "cache-stampede", "cache-keys", "cache-eviction", "event-loop", "memory-leaks", "algorithm-complexity", "serialization"] as const;
export type PerformanceId = typeof performanceIds[number];
type Scenario = { label: string; input: number; expected: number };
type Lesson = { number: string; title: string; description: string; metric: string; budget?: boolean; broken: string; fixed: string; code: [string, string]; concepts: string; scenarios: Scenario[] };
export const performanceLabs: Record<PerformanceId, Lesson> = {
  "stale-cache": {
    number: "18", title: "Saved, but showing yesterday", description: "A profile write succeeds while a cached read keeps returning the old revision. Invalidate that entry after the write commits.", metric: "Profile revision displayed", broken: "Keep the cached profile", fixed: "Invalidate after a committed write",
    code: ["await db.updateProfile(id, changes);\nreturn cache.get(`profile:${id}`);", "await db.updateProfile(id, changes);\nawait cache.delete(`profile:${id}`);\n// Next read loads the committed profile from the database.\n// Concurrent readers may need version-aware coordination."],
    concepts: "C1: the database and cache hold separate copies. C2: a committed write does not automatically refresh a cache entry. C3: invalidate or update the relevant cache after commit. C4: concurrent readers can refill stale data; versioning or coordination may be needed beyond this sequential example.",
    scenarios: [1, 2, 5, 10].map(input => ({ label: `${input} committed profile edits`, input, expected: input + 1 })),
  },
  "cache-stampede": {
    number: "19", title: "Everyone missed the cache", description: "Several callers miss the same entry before its first load finishes. Share one pending load instead of flooding the origin.", metric: "Origin loads", broken: "Load independently on every miss", fixed: "Share the in-flight load per key",
    code: ["if (!cache.has(key)) {\n  cache.set(key, await loadOrigin(key));\n}", "// Singleflight: all callers for a key await one promise.\nif (!pending.has(key)) {\n  pending.set(key, loadAndCache(key)\n    .finally(() => pending.delete(key)));\n}\nreturn pending.get(key);\n// A local map coordinates only this process."],
    concepts: "C1: concurrent misses happen before the cache is populated. C2: each independent miss can start duplicate origin work. C3: coalesce in-flight work by key and clean up on settlement. C4: local singleflight covers one process; distributed coordination and failure handling require additional design.",
    scenarios: [1, 2, 8, 20].map(input => ({ label: `${input} simultaneous callers, same key`, input, expected: 1 })),
  },
  "cache-keys": {
    number: "20", title: "The wrong filter came from cache", description: "Two category filters share one cache key. Include the parameters that determine the response so results cannot collide.", metric: "Correct filtered results", broken: "Use one key for every filter", fixed: "Include the normalized category",
    code: ["const key = 'products';\nreturn cached(key, () => loadProducts(category));", "const key = JSON.stringify(['products', category]);\nreturn cached(key, () => loadProducts(category));\n// Include every response dimension, including tenant\n// or permission scope when those affect the result."],
    concepts: "C1: different request parameters can produce different results. C2: a shared incomplete cache key causes collisions. C3: include normalized result-affecting parameters in a stable key. C4: scope keys by tenant or authorization where relevant, avoiding data leakage.",
    scenarios: [1, 2, 3, 4].map(input => ({ label: `${input} distinct filters, then repeat them`, input, expected: input * 2 })),
  },
  "cache-eviction": {
    number: "21", title: "The cache that never stopped growing", description: "Unique reads keep adding entries to a cache. Bound its capacity and evict the least recently used entry.", metric: "Entries retained", broken: "Keep every entry forever", fixed: "Limit the cache to three entries",
    code: ["cache.set(key, value); // no capacity policy", "// Map insertion order tracks recency.\ncache.delete(key);\ncache.set(key, value);\nif (cache.size > 3) cache.delete(cache.keys().next().value);\n// On a hit, also move the entry to the newest position.\n// Production limits may need bytes and TTL, not just count."],
    concepts: "C1: unique keys grow an unbounded cache. C2: retained entries consume memory. C3: enforce a capacity with an eviction policy such as LRU. C4: refresh recency on hits; entry count alone does not bound bytes when values differ in size.",
    scenarios: [1, 3, 5, 12].map(input => ({ label: `${input} distinct keys inserted`, input, expected: Math.min(input, 3) })),
  },
  "event-loop": {
    number: "22", title: "One calculation froze every request", description: "CPU work blocks a queued interaction. Yield between small chunks so the event loop can service other work.", metric: "Queued interaction delay (model ms)", broken: "Run all CPU work synchronously", fixed: "Yield to the event loop every 5 units",
    code: ["for (const item of items) expensiveStep(item);", "for (let i = 0; i < items.length; i++) {\n  expensiveStep(items[i]);\n  if ((i + 1) % 5 === 0) {\n    await new Promise(resolve => setTimeout(resolve, 0));\n  }\n}\n// Microtask-only yields may still starve tasks.\n// Consider a worker for substantial CPU work."],
    concepts: "C1: synchronous CPU work occupies the event loop. C2: unrelated callbacks wait until the task yields. C3: chunk work and yield to the task queue or offload to a worker. C4: yielding improves responsiveness rather than reducing total CPU work; microtask-only yields can starve other tasks.",
    scenarios: [1, 5, 10, 25].map(input => ({ label: `${input} work units; interaction queued at start`, input, expected: Math.min(input, 5) })),
  },
  "memory-leaks": {
    number: "23", title: "The listener outlived the screen", description: "Repeated mount and unmount cycles leave listeners holding screen state. Remove the exact handler during cleanup.", metric: "Listeners retained after unmount", broken: "Register without cleanup", fixed: "Remove the same handler on unmount",
    code: ["useEffect(() => {\n  window.addEventListener('resize', onResize);\n}, []);", "useEffect(() => {\n  const handler = () => updateSize();\n  window.addEventListener('resize', handler);\n  return () => window.removeEventListener('resize', handler);\n}, []);\n// Cleanup must use the same function identity."],
    concepts: "C1: registering a listener creates a retained reference. C2: unmounting a component does not automatically remove external listeners. C3: return effect cleanup to remove subscriptions. C4: remove the exact same function identity and account for repeated mount/unmount cycles.",
    scenarios: [1, 2, 5, 20].map(input => ({ label: `${input} mount/unmount cycles`, input, expected: 0 })),
  },
  "algorithm-complexity": {
    number: "24", title: "The nested loop that grew too fast", description: "Repeated membership scans revisit the same IDs. Build a lookup set once while preserving the matched results.", metric: "Membership work units", budget: true, broken: "Scan the allowed IDs for every item", fixed: "Build a Set once, then check membership",
    code: ["const visible = items.filter(item =>\n  allowedIds.includes(item.id)\n);", "const allowed = new Set(allowedIds);\nconst visible = items.filter(item => allowed.has(item.id));\n// Extra memory buys average constant-time membership.\n// Preserve the original matching and ordering semantics."],
    concepts: "C1: repeated linear membership scans can create quadratic work. C2: cost grows with both input sizes. C3: build a Set once for average constant-time membership checks. C4: preserve result correctness and ordering while trading extra memory for fewer lookups.",
    scenarios: [1, 5, 20, 100].map(input => ({ label: `${input} items and matching allowed IDs`, input, expected: input * 2 })),
  },
  serialization: {
    number: "25", title: "The tiny list carried a huge payload", description: "A list needs only IDs and names, but the response serializes large detail fields too. Project the fields the list consumes.", metric: "UTF-8 response bytes", broken: "Serialize complete records", fixed: "Project only list fields",
    code: ["return JSON.stringify(records);\n// Includes large detail fields unused by the list.", "const summaries = records.map(({ id, name }) => ({ id, name }));\nreturn JSON.stringify(summaries);\n// Prefer projecting at the data source as well.\n// Preserve all fields required by the response contract."],
    concepts: "C1: full records may contain large unused fields. C2: serialization and transfer costs grow with payload size. C3: project the fields required by the consumer before serialization. C4: preserve the response contract and consider source-level projection; byte count is not a timing benchmark.",
    scenarios: [0, 1, 5, 20].map(input => ({ label: `${input} records with 1,000-character details`, input, expected: new TextEncoder().encode(JSON.stringify(Array.from({ length: input }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` })))).length })),
  },
};
export type PerformanceObservation = { value: number; trace: string[]; correct: boolean };
export function simulatePerformance(id: PerformanceId, repaired: boolean, input: number): PerformanceObservation {
  const trace: string[] = [];
  let value = 0;
  let correct = true;
  switch (id) {
    case "stale-cache": {
      let stored = 1;
      let cached: number | undefined = stored;
      trace.push("Read profile: cache revision 1.");
      for (let i = 0; i < input; i++) { stored++; if (repaired) cached = undefined; trace.push(`Commit database revision ${stored}${repaired ? "; invalidate cache" : "; cache unchanged"}.`); }
      if (cached === undefined) { cached = stored; trace.push(`Cache miss: load committed revision ${stored}.`); }
      value = cached; correct = value === stored; trace.push(`Read returns revision ${value}; database holds ${stored}.`); break;
    }
    case "cache-stampede": {
      let pending = false;
      for (let i = 0; i < input; i++) { if (!repaired || !pending) { value++; pending = true; trace.push(`Caller ${i + 1}: cache miss; start origin load.`); } else trace.push(`Caller ${i + 1}: await the existing load for this key.`); }
      trace.push(`Origin returns; cache populated; all ${input} callers receive the value.`, "Model covers successful loads in one process. Pending entries must also be cleared after failures."); break;
    }
    case "cache-keys": {
      const cache = new Map<string, number>();
      for (let round = 0; round < 2; round++) for (let filter = 1; filter <= input; filter++) {
        const key = repaired ? `products:${filter}` : "products";
        const hit = cache.has(key);
        if (!hit) cache.set(key, filter);
        const result = cache.get(key);
        if (result === filter) value++;
        trace.push(`Filter ${filter} → ${key}: ${hit ? "hit" : "miss"}, returned category ${result}.`);
      }
      correct = value === input * 2; break;
    }
    case "cache-eviction": {
      const cache = new Map<number, string>();
      for (let i = 1; i <= input; i++) {
        cache.set(i, `item-${i}`);
        if (repaired && cache.size > 3) { const oldest = cache.keys().next().value!; cache.delete(oldest); trace.push(`Insert ${i}; evict least recent key ${oldest}.`); }
        else trace.push(`Insert ${i}; retain ${cache.size} entries.`);
      }
      if (repaired && input >= 3) {
        const touched = input - 2, payload = cache.get(touched)!;
        cache.delete(touched); cache.set(touched, payload);
        const newest = input + 1; cache.set(newest, `item-${newest}`);
        const oldest = cache.keys().next().value!; cache.delete(oldest);
        correct = cache.has(touched) && !cache.has(input - 1);
        trace.push(`Hit key ${touched}, refresh its recency; insert ${newest}, evict ${oldest}.`);
      }
      value = cache.size; trace.push(`Retained keys: ${[...cache.keys()].join(", ")}.`); break;
    }
    case "event-loop": {
      let elapsed = 0;
      const chunk = repaired ? 5 : input;
      let interactionHandled = false;
      for (let done = 0; done < input; done++) {
        elapsed++;
        if ((done + 1) % chunk === 0 || done === input - 1) {
          trace.push(`${elapsed} model ms: completed ${done + 1}/${input} work units; task yields.`);
          if (!interactionHandled) { value = elapsed; interactionHandled = true; trace.push(`Queued interaction handled at ${elapsed} model ms.`); }
        }
      }
      trace.push(`All ${input} work units still executed. This models scheduling, not actual CPU or timer timings.`); break;
    }
    case "memory-leaks": {
      const listeners = new Set<number>();
      for (let cycle = 1; cycle <= input; cycle++) { listeners.add(cycle); trace.push(`Mount ${cycle}: register handler-${cycle}.`); if (repaired) listeners.delete(cycle); trace.push(`Unmount ${cycle}: ${repaired ? `remove handler-${cycle}` : "no listener cleanup"}.`); }
      value = listeners.size; break;
    }
    case "algorithm-complexity": {
      const items = Array.from({ length: input }, (_, i) => i + 1);
      const allowedIds = [...items];
      const matches: number[] = [];
      if (repaired) {
        const allowed = new Set<number>(); for (const n of allowedIds) { allowed.add(n); value++; }
        for (const n of items) { value++; if (allowed.has(n)) matches.push(n); }
      } else for (const n of items) for (const allowed of allowedIds) { value++; if (n === allowed) { matches.push(n); break; } }
      correct = matches.length === items.length && matches.every((n, i) => n === items[i]);
      trace.push(`${input} items checked against ${input} allowed IDs.`, `${value} ${repaired ? "set insertions and membership probes" : "equality comparisons"}.`, `${matches.length} matching items, original order preserved.`, "Work units illustrate scaling; Set operations are modeled at average constant cost, not measured CPU time."); break;
    }
    case "serialization": {
      const records = Array.from({ length: input }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}`, detail: "x".repeat(1000) }));
      const response = repaired ? records.map(({ id, name }) => ({ id, name })) : records;
      const json = JSON.stringify(response);
      value = new TextEncoder().encode(json).length;
      correct = response.length === records.length && response.every((r, i) => r.id === records[i].id && r.name === records[i].name);
      trace.push(`${records.length} source records; each detail has 1,000 characters.`, `Serialize ${repaired ? "id and name only" : "every field, including unused detail"}.`, `${value} UTF-8 bytes; list IDs and names preserved.`, "Actual encoded bytes are counted; serialization time is not benchmarked."); break;
    }
  }
  return { value, trace, correct };
}
export function performancePassed(id: PerformanceId, result: PerformanceObservation, expected: number) {
  return result.correct && (performanceLabs[id].budget ? result.value <= expected : result.value === expected);
}
