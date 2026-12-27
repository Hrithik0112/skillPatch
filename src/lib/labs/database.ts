export const databaseIds = ["n-plus-one", "missing-index", "lost-updates", "transactions", "deadlocks"] as const;
export type DatabaseId = typeof databaseIds[number];
export const databaseLabs = {
  "n-plus-one": { number: "04", title: "One page, 101 queries", description: "Load users and their posts without a query for every user.", broken: "Fetch posts inside the user loop", fixed: "Batch posts for all users", code: ["const users = await db.users.findMany();\nfor (const user of users) {\n  user.posts = await db.posts.findMany({ userId: user.id });\n}", "const users = await db.users.findMany();\nconst posts = await db.posts.findMany({\n  userId: { in: users.map(user => user.id) }\n});\n// Group posts by userId, including users with no posts."], concepts: "C1: fetching parents then one related query per parent creates N+1 queries. C2: query count grows with parent count. C3: database round trips add latency. C4: batch related reads or use a suitable join while preserving users without posts." },
  "missing-index": { number: "05", title: "The lookup that scans everything", description: "Find one customer without checking every row in a growing table.", broken: "Scan every customer", fixed: "Use an index on email", code: ["SELECT * FROM customers WHERE email = $1;\n-- No index on email: inspect rows until a match is found.", "CREATE INDEX customers_email_idx ON customers(email);\nSELECT * FROM customers WHERE email = $1;\n-- An equality lookup can follow the index to the row."], concepts: "C1: an unindexed lookup may scan many rows. C2: scan work grows with table size. C3: an index on the filtered column narrows lookup work. C4: indexes use storage and add write maintenance; an index does not guarantee every query is faster." },
  "lost-updates": { number: "06", title: "The increment that disappeared", description: "Two workers read the same counter and overwrite each other's changes.", broken: "Read, increment, then write", fixed: "Increment atomically in the database", code: ["const row = await readCounter();\nawait writeCounter(row.value + 1);\n// Two workers can both read the same old value.", "UPDATE counters\nSET value = value + 1\nWHERE id = $1;\n-- Each increment applies to the current stored value."], concepts: "C1: concurrent workers can read the same old value. C2: each computes a replacement from its snapshot. C3: writing that replacement can overwrite another increment. C4: an atomic increment or suitable locking/version checks prevents the lost update." },
  transactions: { number: "07", title: "The transfer that lost money", description: "A failed credit leaves a debit committed unless both writes are atomic.", broken: "Commit each write separately", fixed: "Wrap both writes in a transaction", code: ["await debit(sender, amount);\n// A failure here leaves the sender debited.\nawait credit(receiver, amount);", "await db.transaction(async tx => {\n  await debit(tx, sender, amount);\n  await credit(tx, receiver, amount);\n});\n// Failure rolls back both writes."], concepts: "C1: a transfer has related debit and credit writes. C2: failure between independent commits leaves partial state. C3: atomicity requires all writes to commit or none. C4: use a transaction on the same database connection and roll back on failure; total funds must be conserved." },
  deadlocks: { number: "63", title: "The transfers locked each other", description: "Two transactions lock the same rows in opposite order. Acquire shared resources consistently and retry a transaction if a deadlock still occurs.", broken: "Lock each transfer's source first", fixed: "Lock account rows in a consistent order", code: ["// Transfer A → B locks A, then B.\n// Transfer B → A locks B, then A.\nawait tx.lock(fromId);\nawait tx.lock(toId);", "const ids = [fromId, toId].sort();\nfor (const id of ids) await tx.lock(id);\n// Use a stable database key order in every code path.\n// Retry the whole transaction on a deadlock error."], concepts: "C1: transactions can hold one lock while waiting for another. C2: opposite lock orders create a wait cycle that the database resolves by aborting one transaction. C3: acquire shared rows in a consistent order to prevent this cycle. C4: still handle deadlock errors by retrying the complete transaction with a bound; a fixed order does not eliminate every possible deadlock." },
} satisfies Record<DatabaseId, { number: string; title: string; description: string; broken: string; fixed: string; code: string[]; concepts: string }>;
export type Observation = { metric: string; value: number; expected: number; trace: string[] };
export function simulateDatabase(id: DatabaseId, fixed: boolean, size: number, fail = false): Observation {
  if (id === "deadlocks") {
    if (![1, 2, 3, 5].includes(size)) throw new Error("Unknown scenario");
    const trace = [`${size} opposing transfer pair(s) each request locks on accounts A and B.`];
    for (let pair = 1; pair <= size; pair++) trace.push(fixed ? `Pair ${pair}: both transactions request A before B; one waits, then continues.` : `Pair ${pair}: one holds A and waits for B; the other holds B and waits for A. Database aborts one transaction.`);
    trace.push("Deterministic lock-order model; no database, timing, or real transactions.");
    return { metric: "Deadlock aborts", value: fixed ? 0 : size, expected: 0, trace };
  }
  if (id === "n-plus-one") {
    const users = Array.from({ length: size }, (_, i) => ({ id: i + 1, posts: [] as number[] }));
    let queries = 1;
    const trace = [`SELECT users → ${users.length} users`];
    if (fixed && size) { queries++; trace.push(`SELECT posts WHERE user_id IN (${users.map(u => u.id).join(", ")}) → grouped by user`); }
    else for (const user of users) { queries++; trace.push(`SELECT posts WHERE user_id = ${user.id}`); }
    return { metric: "Database queries", value: queries, expected: size ? 2 : 1, trace };
  }
  if (id === "missing-index") {
    const target = size - 1;
    let inspected = 0;
    if (fixed) { let lo = 0, hi = size - 1; while (lo <= hi) { inspected++; const mid = Math.floor((lo + hi) / 2); if (mid === target) break; if (mid < target) lo = mid + 1; else hi = mid - 1; } }
    else for (let row = 0; row < size; row++) { inspected++; if (row === target) break; }
    return { metric: "Lookup comparisons", value: inspected, expected: Math.ceil(Math.log2(size + 1)), trace: [fixed ? "Follow a sorted index using binary search." : "Inspect rows sequentially; target is the last customer.", `${inspected} comparisons to find customer ${size}.`, "Simplified model: real databases use query planners, pages and index structures; these are not measured timings."] };
  }
  if (id === "lost-updates") {
    let stored = 10;
    const snapshots = Array.from({ length: size }, () => stored);
    const trace = [`${size} workers read value = ${stored} before any write.`];
    for (let i = 0; i < size; i++) { stored = fixed ? stored + 1 : snapshots[i] + 1; trace.push(`Worker ${i + 1} writes ${stored}${fixed ? " using an atomic increment" : " from its snapshot"}.`); }
    return { metric: "Final counter", value: stored, expected: 10 + size, trace };
  }
  let sender = 100, receiver = 50;
  const trace = [`Start: sender ${sender}, receiver ${receiver}; transfer ${size}.`];
  sender -= size; trace.push(`Debit sender → ${sender}.`);
  if (fail) { trace.push("Credit fails before it can be applied."); if (fixed) { sender += size; trace.push("Roll back the debit."); } }
  else { receiver += size; trace.push(`Credit receiver → ${receiver}.`); }
  trace.push(`Final: sender ${sender}, receiver ${receiver}.`);
  return { metric: "Total funds", value: sender + receiver, expected: 150, trace };
}
