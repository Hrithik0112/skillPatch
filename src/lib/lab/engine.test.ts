import { describe, expect, it } from "vitest";
import { raceScenario, runScenario } from "./engine";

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
