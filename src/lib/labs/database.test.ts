import { describe, expect, it } from "vitest";
import { simulateDatabase } from "./database";

describe("database teaching scenarios", () => {
  it("keeps batched query count bounded as the parent count grows", () => {
    expect(simulateDatabase("n-plus-one", false, 100).value).toBe(101);
    expect(simulateDatabase("n-plus-one", true, 100).value).toBe(2);
    expect(simulateDatabase("n-plus-one", true, 0).value).toBe(1);
  });
  it("finds a selective target with logarithmic rather than linear work", () => {
    expect(simulateDatabase("missing-index", false, 10000).value).toBe(10000);
    expect(simulateDatabase("missing-index", true, 10000).value).toBeLessThanOrEqual(14);
  });
  it("preserves every concurrent increment only with the atomic repair", () => {
    expect(simulateDatabase("lost-updates", false, 25).value).toBe(11);
    expect(simulateDatabase("lost-updates", true, 25).value).toBe(35);
  });
  it("conserves funds on credit failure by rolling back", () => {
    expect(simulateDatabase("transactions", false, 25, true).value).toBe(125);
    expect(simulateDatabase("transactions", true, 25, true).value).toBe(150);
    expect(simulateDatabase("transactions", true, 25, false).value).toBe(150);
    expect(simulateDatabase("transactions", false, 25, false).value).toBe(150);
  });
});
