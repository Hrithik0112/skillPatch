import { describe, expect, it } from "vitest";
import { guideCategories, references } from "./docs-content";

describe("field guide", () => {
  it("covers each numbered lab once and links to its simulation", () => {
    const entries = guideCategories.flatMap(category => category.entries);
    expect(guideCategories).toHaveLength(8);
    expect(entries).toHaveLength(67);
    expect(entries.map(entry => Number(entry.number)).sort((a, b) => a - b)).toEqual(Array.from({ length: 67 }, (_, index) => index + 1));
    expect(new Set(entries.map(entry => entry.href)).size).toBe(entries.length);
    expect(entries.every(entry => entry.href.startsWith("/lab"))).toBe(true);
  });

  it("provides a problem, repair, and source for every lab", () => {
    for (const category of guideCategories) {
      expect(category.entries.length).toBeGreaterThan(0);
      for (const entry of category.entries) {
        expect(entry.problem.length).toBeGreaterThan(40);
        expect(entry.solution.length).toBeGreaterThan(40);
        expect(references[entry.reference].url).toMatch(/^https:\/\//);
      }
    }
  });
});
