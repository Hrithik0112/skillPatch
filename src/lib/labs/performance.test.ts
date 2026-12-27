import { describe, expect, it } from "vitest";
import { performanceIds, performanceLabs, performancePassed, simulatePerformance } from "./performance";

describe("caching and performance repairs", () => {
  for (const id of performanceIds) {
    it(`${id} fixes all scenarios and exposes the original regression`, () => {
      for (const scenario of performanceLabs[id].scenarios) {
        expect(performancePassed(id, simulatePerformance(id, true, scenario.input), scenario.expected), scenario.label).toBe(true);
      }
      expect(performanceLabs[id].scenarios.some(s => !performancePassed(id, simulatePerformance(id, false, s.input), s.expected))).toBe(true);
    });
  }
  it("returns the committed profile revision after invalidation", () => {
    expect(simulatePerformance("stale-cache", false, 5)).toMatchObject({ value: 1, correct: false });
    expect(simulatePerformance("stale-cache", true, 5)).toMatchObject({ value: 6, correct: true });
  });
  it("refreshes hit recency before evicting an entry", () => {
    const result = simulatePerformance("cache-eviction", true, 5);
    expect(result.correct).toBe(true);
    expect(result.trace.at(-1)).toBe("Retained keys: 5, 3, 6.");
  });
  it("serves repeated filters from distinct cached results", () => {
    expect(simulatePerformance("cache-keys", false, 4)).toMatchObject({ value: 2, correct: false });
    expect(simulatePerformance("cache-keys", true, 4)).toMatchObject({ value: 8, correct: true });
  });
  it("yields early without dropping CPU work", () => {
    const result = simulatePerformance("event-loop", true, 25);
    expect(result.value).toBe(5);
    expect(result.trace.join(" ")).toContain("All 25 work units still executed");
    expect(simulatePerformance("event-loop", false, 25).value).toBe(25);
  });
  it("measures UTF-8 bytes and preserves the list contract", () => {
    expect(simulatePerformance("serialization", true, 1)).toMatchObject({ value: 26, correct: true });
    expect(simulatePerformance("serialization", false, 1).value).toBeGreaterThan(1000);
    expect(simulatePerformance("serialization", true, 0).value).toBe(2);
  });
});
