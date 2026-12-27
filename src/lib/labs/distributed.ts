export const distributedIds = ["check-then-act", "event-ordering", "duplicate-messages", "transactional-outbox", "replica-lag", "poison-messages", "backpressure", "lease-expiry", "clock-skew", "partial-failure"] as const;
export type DistributedId = typeof distributedIds[number];
type Scenario = { label: string; input: number; expected: number };
type Lesson = { number: string; title: string; description: string; metric: string; budget?: boolean; broken: string; fixed: string; code: [string, string]; concepts: string; scenarios: Scenario[] };
export const distributedLabs: Record<DistributedId, Lesson> = {
  "check-then-act": {
    number: "26", title: "The last ticket sold twice", description: "Several buyers read the last available ticket before any purchase commits. Make the availability check and reservation one atomic operation.", metric: "Confirmed reservations", broken: "Read availability, then reserve", fixed: "Reserve with an atomic condition",
    code: ["if (await readStock() > 0) {\n  await reserveTicket();\n}", "UPDATE tickets SET stock = stock - 1\nWHERE id = $1 AND stock > 0;\n-- Confirm only if one row was updated.\n-- Reservation and decrement commit together."],
    concepts: "C1: concurrent buyers can all pass a separate availability check. C2: checking then acting allows overselling. C3: combine the condition and mutation atomically. C4: confirm only a successful reservation and commit associated writes in the same transaction.",
    scenarios: [1, 2, 3, 8].map(input => ({ label: `${input} buyers, one ticket`, input, expected: 1 })),
  },
  "event-ordering": {
    number: "27", title: "Delivered became shipped again", description: "An older order event arrives after the delivered event. Use an order-scoped version to reject stale state transitions.", metric: "Order version displayed", broken: "Apply events in arrival order", fixed: "Apply only a newer order version",
    code: ["order.status = event.status;\norder.version = event.version;", "UPDATE orders SET status = $status, version = $version\nWHERE id = $id AND version < $version;\n-- Version check and write must be atomic.\n-- Full delta streams may require buffering gaps."],
    concepts: "C1: event arrival order can differ from domain order. C2: older events can regress state. C3: use per-entity versions with atomic conditional updates. C4: snapshot updates can reject old versions; delta events may need gap handling rather than simply skipping events.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Ordered delivery", "Delivered before shipped", "Duplicate shipped after delivered", "Several reordered snapshots"][input], input, expected: 3 })),
  },
  "duplicate-messages": {
    number: "28", title: "The message credited twice", description: "A worker commits a credit but loses its queue acknowledgement. Redelivery should not apply the credit again.", metric: "Credits applied", broken: "Credit on every delivery", fixed: "Deduplicate atomically with the credit",
    code: ["await creditAccount(message.amount);\nawait acknowledge(message);", "await db.transaction(async tx => {\n  if (await tx.insertMessageIdIfAbsent(message.id)) {\n    await tx.creditAccount(message.amount);\n  }\n});\nawait acknowledge(message);\n// Message ID uniqueness and credit share one commit."],
    concepts: "C1: queues can redeliver after a lost acknowledgement. C2: repeating side effects duplicates work. C3: track a stable message ID with a uniqueness constraint. C4: atomically commit deduplication and the side effect; deduplication alone cannot ensure external effects happen exactly once.",
    scenarios: [1, 2, 3, 6].map(input => ({ label: `${input} deliveries of one credit message`, input, expected: 1 })),
  },
  "transactional-outbox": {
    number: "29", title: "The order nobody heard about", description: "A process crashes after saving an order but before publishing its event. Commit an outbox record with the order so publishing can resume.", metric: "Distinct order events published", broken: "Save, then publish separately", fixed: "Commit order and outbox together",
    code: ["await saveOrder(order);\n// Crash here loses the event.\nawait publish(orderCreated);", "await db.transaction(async tx => {\n  await tx.saveOrder(order);\n  await tx.insertOutbox(orderCreated);\n});\n// Relay retries unsent records; consumers deduplicate.\n// Crash after publish may cause redelivery."],
    concepts: "C1: database commit and external publish are separate failure boundaries. C2: a crash between them loses the event. C3: save the event in an outbox in the same transaction as the order. C4: a relay retries publishing and consumers handle duplicate delivery; outbox does not imply exactly-once delivery.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["No crash", "Crash after database commit", "Crash after broker publish", "Broker unavailable until relay retry"][input], input, expected: 1 })),
  },
  "replica-lag": {
    number: "30", title: "Saved, but the replica disagreed", description: "A write commits on the primary while a replica still has the old profile. Route the immediate confirmation read to the primary.", metric: "Revision in confirmation read", broken: "Read confirmation from a lagging replica", fixed: "Read your write from the primary",
    code: ["await primary.updateProfile(changes);\nreturn replica.readProfile(id);", "await primary.updateProfile(changes);\nreturn primary.readProfile(id);\n// Or use a session/version-aware read policy.\n// Primary reads trade capacity for stronger freshness."],
    concepts: "C1: replicas can lag behind committed primary writes. C2: an immediate replica read may return old data. C3: route read-your-writes confirmation to the primary or wait for a known version. C4: this has latency and capacity tradeoffs; replicas may converge later without making the original write fail.",
    scenarios: [0, 1, 3, 10].map(input => ({ label: `Replica lag ${input} model ticks`, input, expected: 2 })),
  },
  "poison-messages": {
    number: "31", title: "One bad job stopped the queue", description: "A malformed message sits ahead of valid jobs. Bound retries and quarantine it so healthy work can continue.", metric: "Valid jobs completed", broken: "Retry the failing head forever", fixed: "Retry three times, then dead-letter",
    code: ["while (true) {\n  await process(queue.peek());\n  queue.ack();\n}", "try { await process(message); await ack(message); }\ncatch (error) {\n  if (message.attempts >= 3) {\n    await deadLetterAndAck(message, error);\n  } else { await retryLater(message); }\n}\n// Durable quarantine, monitoring, and redrive are needed."],
    concepts: "C1: a deterministic malformed job keeps failing. C2: unlimited head retries starve healthy work. C3: bound attempts and quarantine poison messages durably. C4: monitor and redrive after repair, ensuring the failed job is not silently discarded.",
    scenarios: [1, 2, 5, 10].map(input => ({ label: `One poison message before ${input} valid jobs`, input, expected: input })),
  },
  backpressure: {
    number: "32", title: "The queue grew faster than it drained", description: "A producer emits four bursts while a worker handles three jobs per tick. Slow the producer at a four-slot queue boundary without dropping jobs.", metric: "Peak queued jobs", budget: true, broken: "Enqueue without a bound", fixed: "Wait when the queue reaches four",
    code: ["for await (const job of source) {\n  queue.push(job);\n}", "for await (const job of source) {\n  await boundedQueue.put(job); // waits when full\n}\n// Consumers release slots after taking jobs.\n// Upstream must tolerate waiting or explicit rejection."],
    concepts: "C1: producers may outrun consumers. C2: an unbounded backlog consumes memory and increases latency. C3: use a bounded queue with producer backpressure. C4: preserve work or reject explicitly and propagate pressure upstream; moving backlog elsewhere does not eliminate it.",
    scenarios: [1, 3, 5, 8].map(input => ({ label: `Four bursts of ${input} jobs; worker capacity 3`, input, expected: 4 })),
  },
  "lease-expiry": {
    number: "33", title: "The old lock holder woke up", description: "A paused worker resumes after its lease expires and a new worker writes. Fence stale writes at the protected resource.", metric: "Final stored worker revision", broken: "Trust the lease acquired earlier", fixed: "Reject writes with an older fencing token",
    code: ["const lease = await acquireLease();\nawait slowWork();\nawait resource.write(result); // lease may have expired", "const { token } = await acquireLease();\nawait slowWork();\nawait resource.writeIfTokenAtLeastCurrent(token, result);\n// Resource atomically checks and stores the monotonic token.\n// Token allocation must itself be reliably ordered."],
    concepts: "C1: a lease can expire while its worker is paused. C2: a new worker can acquire a lease and write before the old worker resumes. C3: use monotonically increasing fencing tokens. C4: the protected resource must atomically reject stale tokens; a lock check alone has a race.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: input === 0 ? "First worker finishes before expiry" : `Old worker resumes after ${input} newer lease holders`, input, expected: input + 1 })),
  },
  "clock-skew": {
    number: "34", title: "The older edit had a later clock", description: "Two machines disagree about wall-clock time. Order entity updates using an authoritative revision instead of client timestamps.", metric: "Final entity revision", broken: "Keep the largest client timestamp", fixed: "Keep the largest authoritative revision",
    code: ["if (event.clientTime >= stored.clientTime) {\n  await save(event);\n}", "UPDATE entity SET value = $value, revision = $revision\nWHERE id = $id AND revision < $revision;\n// Revision comes from an authoritative per-entity order,\n// not from independent client clocks."],
    concepts: "C1: machine clocks can differ. C2: wall-clock timestamps may misorder causally ordered updates. C3: use authoritative per-entity revisions or an appropriate logical ordering. C4: independent counters do not automatically create a global order; authority and atomic comparison are part of the design.",
    scenarios: [-5000, 0, 100, 5000].map(input => ({ label: `Older edit's clock offset: ${input} ms`, input, expected: 2 })),
  },
  "partial-failure": {
    number: "35", title: "Payment failed, inventory stayed reserved", description: "An order spans inventory, payment, and shipping. Compensate completed steps when a later step fails, and track recovery explicitly.", metric: "Inventory units available", broken: "Leave completed steps after failure", fixed: "Compensate in reverse order",
    code: ["await reserveInventory();\nawait chargePayment();\nawait bookShipping();\n// Failure leaves earlier side effects behind.", "// Persist workflow state and idempotent operation IDs.\ntry { await reserve(); await charge(); await bookShipping(); }\ncatch (error) {\n  await refundIfCharged();\n  await releaseIfReserved();\n  // Failed compensation stays pending and is retried.\n}"],
    concepts: "C1: multi-service workflows can partially succeed. C2: a local transaction cannot roll back unrelated service commits. C3: track completed steps and compensate them in reverse order with idempotent actions. C4: compensations may fail and need durable pending state and retries; a saga is not an atomic global transaction.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["All steps succeed", "Payment rejected", "Shipping rejected", "Shipping rejected; first refund attempt fails"][input], input, expected: input === 0 ? 4 : 5 })),
  },
};
export type DistributedObservation = { value: number; correct: boolean; trace: string[] };
export function simulateDistributed(id: DistributedId, repaired: boolean, input: number): DistributedObservation {
  let value = 0;
  let correct = true;
  const trace: string[] = [];
  switch (id) {
    case "check-then-act": {
      let stock = 1;
      const snapshots = Array.from({ length: input }, () => stock);
      trace.push(`${input} buyers all read stock = 1 before any write.`);
      snapshots.forEach((snapshot, i) => {
        if ((repaired ? stock : snapshot) > 0) { stock--; value++; trace.push(`Buyer ${i + 1}: reserve and confirm; stock ${stock}.`); }
        else trace.push(`Buyer ${i + 1}: conditional reservation rejected; sold out.`);
      });
      correct = stock >= 0 && value === 1; break;
    }
    case "event-ordering": {
      const arrivals = [[1, 2, 3], [1, 3, 2], [1, 2, 3, 2], [3, 1, 2, 3]][input];
      let version = 0;
      for (const next of arrivals) {
        const apply = !repaired || next > version;
        if (apply) version = next;
        trace.push(`Receive snapshot v${next} (${["", "paid", "shipped", "delivered"][next]}): ${apply ? "apply" : "ignore older or duplicate version"}; stored v${version}.`);
      }
      value = version; correct = version === 3; break;
    }
    case "duplicate-messages": {
      const processed = new Set<string>();
      for (let delivery = 1; delivery <= input; delivery++) {
        if (repaired && processed.has("credit-1")) trace.push(`Delivery ${delivery}: duplicate ID; skip credit and acknowledge.`);
        else { value++; processed.add("credit-1"); trace.push(`Delivery ${delivery}: commit credit${repaired ? " and unique message ID atomically" : ""}${delivery === 1 ? "; acknowledgement lost" : ""}.`); }
      }
      correct = value === 1; break;
    }
    case "transactional-outbox": {
      const broker = new Set<string>();
      let outboxPending = repaired;
      trace.push(`Commit order${repaired ? " and pending outbox row together" : " alone"}.`);
      if (input === 1) trace.push("Process crashes before publishing.");
      else if (input === 3) trace.push("Broker unavailable; first publish fails.");
      else { broker.add("order-created-1"); trace.push("Publish order-created-1 to broker."); if (input === 2) trace.push("Crash after publish, before recording completion."); else outboxPending = false; }
      if (outboxPending) { broker.add("order-created-1"); trace.push(`Relay resumes pending row: ${input === 2 ? "republish; consumer deduplicates event ID" : "publish event after recovery"}.`); }
      value = broker.size; correct = value === 1; trace.push(`Consumer observes ${value} distinct event(s).`); break;
    }
    case "replica-lag": {
      const primary = 2, replica = input === 0 ? 2 : 1;
      value = repaired ? primary : replica;
      trace.push("Primary commits revision 2.", `At immediate confirmation: primary v2; replica v${replica}.`, `Read ${repaired ? "primary" : "replica"} → revision ${value}.`, `Replica converges to v2 after ${input} model ticks.`);
      correct = value === primary; break;
    }
    case "poison-messages": {
      const queue = ["malformed", ...Array.from({ length: input }, (_, i) => `job-${i + 1}`)];
      const deadLetters: string[] = [];
      for (let attempt = 1; attempt <= 3; attempt++) trace.push(`Attempt ${attempt}: malformed head message fails validation.`);
      if (repaired) { deadLetters.push(queue.shift()!); trace.push("Durably quarantine poison message; acknowledge original."); while (queue.length) { trace.push(`Process and acknowledge ${queue.shift()}.`); value++; } }
      else trace.push("Head remains blocked; retries continue indefinitely. Observation stops after three attempts.");
      correct = value === input && deadLetters.length === 1; break;
    }
    case "backpressure": {
      const queue: number[] = [];
      let completed = 0;
      let produced = 0;
      for (let burst = 1; burst <= 4; burst++) {
        for (let i = 0; i < input; i++) {
          if (repaired && queue.length === 4) { trace.push(`Producer waits at capacity 4; consumer takes job ${queue.shift()}.`); completed++; }
          queue.push(++produced); value = Math.max(value, queue.length);
        }
        const drained = Math.min(3, queue.length); queue.splice(0, drained); completed += drained;
        trace.push(`Burst ${burst}: produced ${produced} total; consume ${drained}; queued ${queue.length}.`);
      }
      completed += queue.length; queue.length = 0;
      correct = completed === input * 4;
      trace.push(`Drain remaining work: ${completed}/${produced} completed, none dropped. Producer waiting propagates pressure upstream.`); break;
    }
    case "lease-expiry": {
      let highestToken = 1;
      value = 1;
      trace.push("Worker 1 acquires token 1.");
      if (input > 0) {
        trace.push("Worker 1 pauses beyond lease expiry.");
        for (let token = 2; token <= input + 1; token++) { highestToken = token; value = token; trace.push(`Worker ${token} acquires newer token ${token}; resource stores revision ${token}.`); }
        if (repaired && 1 < highestToken) trace.push("Worker 1 resumes: resource atomically rejects stale token 1.");
        else { value = 1; trace.push("Worker 1 resumes and overwrites newer work with revision 1."); }
      } else trace.push("Worker 1 writes before lease expires.");
      correct = value === input + 1; break;
    }
    case "clock-skew": {
      const arrivals = [{ revision: 2, time: 2000 }, { revision: 1, time: 1000 + input }];
      let storedTime = -Infinity;
      for (const event of arrivals) {
        const accept = repaired ? event.revision > value : event.time >= storedTime;
        if (accept) { value = event.revision; storedTime = event.time; }
        trace.push(`Receive revision ${event.revision}, client time ${event.time}: ${accept ? "apply" : "reject"}; stored revision ${value}.`);
      }
      correct = value === 2; trace.push("Revisions are issued by one authoritative entity order; client clock time is not used as that authority."); break;
    }
    case "partial-failure": {
      let available = 5, charged = false;
      available--; trace.push("Inventory reserved: available 4.");
      if (input === 1) trace.push("Payment rejected.");
      else { charged = true; trace.push("Payment committed."); }
      if (input === 0) trace.push("Shipping booked; workflow confirmed.");
      else {
        if (input > 1) trace.push("Shipping rejected.");
        if (repaired) {
          if (charged) { if (input === 3) trace.push("First refund fails; persist compensation-pending. Recovery retries the same refund operation ID."); charged = false; trace.push("Refund confirmed."); }
          available++; trace.push("Release inventory; workflow cancelled after recovery.");
        } else trace.push("Workflow failed; earlier commits remain without compensation.");
      }
      value = available; correct = input === 0 ? available === 4 && charged : available === 5 && !charged; break;
    }
  }
  return { value, correct, trace };
}
export function distributedPassed(id: DistributedId, result: DistributedObservation, expected: number) {
  return result.correct && (distributedLabs[id].budget ? result.value <= expected : result.value === expected);
}
