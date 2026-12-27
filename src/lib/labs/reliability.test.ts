import { describe, expect, it } from "vitest";
import { reliabilityIds, reliabilityLabs, reliabilityPassed, simulateReliability } from "./reliability";

describe("production reliability repairs", () => {
  for (const id of reliabilityIds) {
    it(`${id} preserves the required behavior across all scenarios`, () => {
      for (const scenario of reliabilityLabs[id].scenarios) {
        expect(reliabilityPassed(simulateReliability(id, true, scenario.input), scenario.expected), scenario.label).toBe(true);
      }
      expect(reliabilityLabs[id].scenarios.some(s => !reliabilityPassed(simulateReliability(id, false, s.input), s.expected))).toBe(true);
    });
  }
  it("retains mixed-fleet and rollback compatibility", () => {
    expect(simulateReliability("safe-migrations", false, 1).value).toBe(1);
    expect(simulateReliability("safe-migrations", false, 3).value).toBe(0);
    expect(simulateReliability("safe-migrations", true, 1).value).toBe(2);
    expect(simulateReliability("safe-migrations", true, 3).value).toBe(2);
  });
  it("holds invalid configuration unready and reports setting names only", () => {
    const result = simulateReliability("environment-config", true, 3);
    expect(result).toMatchObject({ value: 0, correct: true });
    expect(result.preview).toContain("Eligible for initialization: no");
    expect(result.preview).toContain("Diagnostic fields: SERVICE_TOKEN");
    expect(simulateReliability("environment-config", false, 3).value).toBe(1);
  });
  it("serves all four requests after the explicit readiness retry", () => {
    const result = simulateReliability("readiness", true, 9);
    expect(result).toMatchObject({ value: 0, correct: true });
    expect(result.preview).toContain("Successful responses after retries: 4/4");
    expect(simulateReliability("readiness", false, 9).value).toBe(4);
  });
  it("drains short jobs and preserves long jobs durably instead of claiming completion", () => {
    const result = simulateReliability("graceful-shutdown", true, 12);
    expect(result.preview).toEqual(["Completed before exit: 1", "Durably available for redelivery: 1", "Lost: 0"]);
    expect(simulateReliability("graceful-shutdown", false, 12).value).toBe(2);
  });
  it("makes overload rejection explicit while protecting dependency capacity", () => {
    const result = simulateReliability("cascading-failures", true, 10);
    expect(result.preview).toEqual(["Dependency calls: 4", "Successful: 4", "Rejected explicitly or exhausted: 6"]);
    expect(simulateReliability("cascading-failures", false, 10).value).toBe(18);
  });
  it("localizes the slow stage using correlated evidence and p95", () => {
    const result = simulateReliability("observability", true, 2);
    expect(result.preview).toContain("Slow stage: search");
    expect(result.preview).toContain("p95: 860 model ms");
    expect(result.trace.join(" ")).toContain("demo-request-1 / search: 800 model ms");
    expect(simulateReliability("observability", false, 2).value).toBe(0);
  });
});
