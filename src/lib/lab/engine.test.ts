import { describe, expect, it } from "vitest";
import { raceScenario, runScenario } from "./engine";

import { verificationCases, verifyPatch } from "./verification";
describe("race search scenario", () => {
  it("shows the stale Delhi result in the broken version", () => {
    const result = runScenario(raceScenario, "broken");
    expect(result.latestId).toBe(2);
    expect(result.renderedQuery).toBe("Delhi");
    expect(result.result).toBe("India Gate");
  });

  it("keeps Mumbai in the guarded version", () => {
    const result = runScenario(raceScenario, "guarded");
    expect(result.latestId).toBe(2);
    expect(result.renderedQuery).toBe("Mumbai");
    expect(result.result).toBe("Gateway of India");
    expect(result.trace.some((event) => event.kind === "ignore" && event.query === "Delhi")).toBe(true);
  });
});

describe("patch verification", () => {
  it.each(verificationCases)("accepts the identity guard for $label", ({ label }) => {
    expect(verifyPatch("guarded").find(result => result.label === label)?.passed).toBe(true);
  });

  it("detects stale writes in both unguarded strategies", () => {
    for (const strategy of ["broken", "debounced"] as const) {
      const checks = verifyPatch(strategy);
      expect(checks.find(result => result.label === "Reverse completion order")?.passed).toBe(false);
      expect(checks.find(result => result.label === "Sequential searches")?.passed).toBe(true);
    }
  });

  it("debounces intents that arrive within the wait, unlike the broken handler", () => {
    const scenario = { ...raceScenario, requests: [raceScenario.requests[0], { ...raceScenario.requests[1], startAt: 50 }] };
    expect(runScenario(scenario, "debounced").trace.filter(event => event.kind === "start").map(event => event.requestId)).toEqual([2]);
    expect(runScenario(scenario, "broken").trace.filter(event => event.kind === "start")).toHaveLength(2);
  });
});
