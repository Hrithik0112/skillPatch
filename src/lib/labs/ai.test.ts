import { describe, expect, it } from "vitest";
import { aiIds, aiLabs, aiPassed, simulateAi } from "./ai";

describe("AI engineering repairs", () => {
  for (const id of aiIds) {
    it(`${id} fixes every case while the original reproduces a failure`, () => {
      for (const scenario of aiLabs[id].scenarios) {
        expect(aiPassed(simulateAi(id, true, scenario.input), scenario.expected), scenario.label).toBe(true);
      }
      expect(aiLabs[id].scenarios.some(s => !aiPassed(simulateAi(id, false, s.input), s.expected))).toBe(true);
    });
  }

  it("keeps retrieved instructions as data", () => {
    expect(simulateAi("prompt-injection", false, 2).value).toBe(1);
    expect(simulateAi("prompt-injection", true, 2).preview).toContain("Document treatment: data");
  });
  it("abstains when source evidence contradicts a claim", () => {
    const result = simulateAi("unsupported-answers", true, 2);
    expect(result.preview).toContain("Shown answer: I cannot verify that from these sources.");
    expect(simulateAi("unsupported-answers", false, 2).value).toBe(1);
  });
  it("reserves current evidence when conversation history fills the window", () => {
    expect(simulateAi("context-truncation", false, 15).value).toBe(1);
    expect(simulateAi("context-truncation", true, 15).preview).toContain("Required evidence present: yes");
  });
  it("rejects malformed and incomplete structured results", () => {
    for (const input of [1, 2, 3]) {
      expect(simulateAi("structured-output", true, input).preview).toContain("Published downstream: no");
      expect(simulateAi("structured-output", false, input).value).toBe(1);
    }
  });
  it("does not execute model-selected calls outside trusted scope", () => {
    for (const input of [1, 2, 3]) expect(simulateAi("tool-authorization", true, input).preview).toContain("Executed: no");
  });
  it("rejects same-dimension vectors from different embedding models", () => {
    expect(simulateAi("embedding-mismatch", false, 2).preview).toContain("Dimensions match: yes");
    expect(simulateAi("embedding-mismatch", true, 2).preview).toContain("Search executed: no");
  });
  it("does not call a tuning-set win a release pass", () => {
    expect(simulateAi("eval-leakage", false, 1).value).toBe(1);
    expect(simulateAi("eval-leakage", true, 1).preview).toContain("Reported release decision: fail");
  });
  it("holds over-budget requests before inference", () => {
    expect(simulateAi("token-budget", false, 11).value).toBe(1);
    expect(simulateAi("token-budget", true, 11).preview).toContain("Request sent: no");
    expect(simulateAi("token-budget", true, 8).preview).toContain("Request sent: yes");
  });
  it("rejects unknown scenario inputs", () => {
    expect(() => simulateAi("prompt-injection", true, 20)).toThrow("Unknown scenario");
  });
  it("keeps private text out of each simulated AI boundary", () => {
    for (const input of [1, 2, 3]) {
      expect(simulateAi("data-leakage", false, input).value).toBe(1);
      expect(simulateAi("data-leakage", true, input).preview).toContain("Private content disclosed: no");
    }
  });
});
