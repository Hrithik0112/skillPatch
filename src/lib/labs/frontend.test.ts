import { describe, expect, it } from "vitest";
import { frontendIds, frontendLabs, frontendPassed, simulateFrontend } from "./frontend";

describe("frontend state repairs", () => {
  for (const id of frontendIds) {
    it(`${id} satisfies every scenario and exposes the original regression`, () => {
      for (const scenario of frontendLabs[id].scenarios) {
        expect(frontendPassed(simulateFrontend(id, true, scenario.input), scenario.expected), scenario.label).toBe(true);
      }
      expect(frontendLabs[id].scenarios.some(s => !frontendPassed(simulateFrontend(id, false, s.input), s.expected))).toBe(true);
    });
  }
  it("keeps C's draft with C after inserting a new first row", () => {
    expect(simulateFrontend("list-keys", true, 2).preview).toEqual(["D: draft D", "A: draft A", "B: draft B", "C: edited C"]);
    expect(simulateFrontend("list-keys", false, 2).preview).toContain("B: edited C");
  });
  it("uses reference identity to distinguish immutable state from mutations", () => {
    expect(simulateFrontend("state-mutation", false, 3)).toMatchObject({ value: 1, correct: false });
    expect(simulateFrontend("state-mutation", true, 3)).toMatchObject({ value: 4, correct: true });
  });
  it("rolls back a rejection without undoing an earlier confirmed operation", () => {
    expect(simulateFrontend("optimistic-rollback", true, 2)).toMatchObject({ value: 11, correct: true });
    expect(simulateFrontend("optimistic-rollback", false, 2)).toMatchObject({ value: 12, correct: false });
  });
  it("preserves paused queries while cancelling rapid intermediate edits", () => {
    const result = simulateFrontend("debounce", true, 3);
    expect(result.value).toBe(2);
    expect(result.preview).toContain("Requests: a → abc");
    expect(result.trace.join(" ")).toContain("cancel pending search 'ab'");
  });
  it("clears every interval when leaving after repeated visits", () => {
    expect(simulateFrontend("effect-cleanup", false, 5).value).toBe(5);
    expect(simulateFrontend("effect-cleanup", true, 5).value).toBe(0);
  });
  it("stabilizes the effect after one state update", () => {
    expect(simulateFrontend("effect-loops", true, 10).value).toBe(1);
    expect(simulateFrontend("effect-loops", false, 10).value).toBe(10);
  });
  it("derives all committed filter views from navigation state", () => {
    expect(simulateFrontend("state-sources", true, 1).preview).toEqual(["URL: ?status=paid", "Selected filter: paid", "Rows loaded for: paid"]);
    expect(simulateFrontend("state-sources", false, 1).correct).toBe(false);
  });
  it("matches the server snapshot before applying browser-only updates", () => {
    for (const input of [1, 2, 3]) {
      expect(simulateFrontend("hydration-mismatch", false, input).value).toBe(1);
      expect(simulateFrontend("hydration-mismatch", true, input)).toMatchObject({ value: 0, correct: true });
    }
    expect(simulateFrontend("hydration-mismatch", true, 1).preview).toContain("After hydration: Hello, Asha");
  });
});
