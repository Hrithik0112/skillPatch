import { describe, expect, it } from "vitest";
import { distributedIds, distributedLabs, distributedPassed, simulateDistributed } from "./distributed";

describe("distributed system repairs", () => {
  for (const id of distributedIds) {
    it(`${id} preserves its invariants across all four cases`, () => {
      for (const scenario of distributedLabs[id].scenarios) {
        expect(distributedPassed(id, simulateDistributed(id, true, scenario.input), scenario.expected), scenario.label).toBe(true);
      }
      expect(distributedLabs[id].scenarios.some(s => !distributedPassed(id, simulateDistributed(id, false, s.input), s.expected))).toBe(true);
    });
  }
  it("confirms only one buyer for the final ticket", () => {
    expect(simulateDistributed("check-then-act", false, 8)).toMatchObject({ value: 8, correct: false });
    expect(simulateDistributed("check-then-act", true, 8)).toMatchObject({ value: 1, correct: true });
  });
  it("recovers an outbox event after either commit/publish crash boundary", () => {
    expect(simulateDistributed("transactional-outbox", false, 1).value).toBe(0);
    expect(simulateDistributed("transactional-outbox", true, 1).value).toBe(1);
    const result = simulateDistributed("transactional-outbox", true, 2);
    expect(result.value).toBe(1);
    expect(result.trace.join(" ")).toContain("republish; consumer deduplicates");
  });
  it("preserves all work while applying producer backpressure", () => {
    const result = simulateDistributed("backpressure", true, 8);
    expect(result.value).toBeLessThanOrEqual(4);
    expect(result.trace.join(" ")).toContain("32/32 completed");
    expect(simulateDistributed("backpressure", false, 8).value).toBeGreaterThan(4);
  });
  it("rejects an expired owner's write at the resource", () => {
    expect(simulateDistributed("lease-expiry", false, 3).value).toBe(1);
    const result = simulateDistributed("lease-expiry", true, 3);
    expect(result.value).toBe(4);
    expect(result.trace.at(-1)).toContain("rejects stale token 1");
  });
  it("does not let a fast old client clock replace the latest revision", () => {
    expect(simulateDistributed("clock-skew", false, 5000).value).toBe(1);
    expect(simulateDistributed("clock-skew", true, 5000).value).toBe(2);
  });
  it("records pending compensation before retrying and restoring inventory", () => {
    const result = simulateDistributed("partial-failure", true, 3);
    expect(result).toMatchObject({ value: 5, correct: true });
    expect(result.trace.join(" ")).toContain("compensation-pending");
    expect(result.trace.indexOf("Refund confirmed.")).toBeLessThan(result.trace.indexOf("Release inventory; workflow cancelled after recovery."));
    expect(simulateDistributed("partial-failure", false, 3)).toMatchObject({ value: 4, correct: false });
  });
});
