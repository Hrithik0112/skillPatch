import { describe, expect, it } from "vitest";
import { apiIds, apiLabs, simulateApi } from "./api";

describe("API lab repairs", () => {
  for (const id of apiIds) {
    it(`${id}: satisfies every scenario and exposes a regression in the original`, () => {
      const scenarios = apiLabs[id].scenarios;
      for (const s of scenarios) expect(simulateApi(id, true, s.input).value, s.label).toBe(s.expected);
      expect(scenarios.some(s => simulateApi(id, false, s.input).value !== s.expected)).toBe(true);
    });
  }
  it("distinguishes a committed write with a lost response from an unsuccessful write", () => {
    const result = simulateApi("idempotent-retries", true, 3);
    expect(result.value).toBe(1);
    expect(result.trace[0]).toContain("committed; response lost");
    expect(result.trace[2]).toContain("stored result");
  });
  it("allows fast dependencies to finish and stops local waits for slow ones", () => {
    expect(simulateApi("timeouts", true, 100).value).toBe(100);
    expect(simulateApi("timeouts", true, 10000).value).toBe(1000);
  });
  it("rejects malformed contracts explicitly instead of rendering an undefined name", () => {
    expect(simulateApi("contract-drift", true, 3).trace.join(" ")).toContain("Reject unsupported contract");
    expect(simulateApi("contract-drift", false, 3).trace.join(" ")).toContain("Render undefined");
  });
  it("enforces one quota even when requests alternate between instances", () => {
    expect(simulateApi("distributed-rate-limits", false, 8).value).toBe(6);
    expect(simulateApi("distributed-rate-limits", true, 8).value).toBe(3);
  });
});
