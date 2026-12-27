import { describe, expect, it } from "vitest";
import { securityIds, securityLabs, securityPassed, simulateSecurity, demoCredentialMarker } from "./security";

describe("security policy repairs", () => {
  for (const id of securityIds) {
    it(`${id} handles all scenarios and exposes the original regression`, () => {
      for (const scenario of securityLabs[id].scenarios) {
        expect(securityPassed(simulateSecurity(id, true, scenario.input), scenario.expected), scenario.label).toBe(true);
      }
      expect(securityLabs[id].scenarios.some(s => !securityPassed(simulateSecurity(id, false, s.input), s.expected))).toBe(true);
    });
  }
  it("rejects same-tenant peers and cross-tenant requests without returning content", () => {
    for (const input of [1, 2]) {
      expect(simulateSecurity("resource-ownership", true, input)).toMatchObject({ value: 404, preview: ["HTTP 404", "No document returned"] });
    }
    expect(simulateSecurity("resource-ownership", true, 0).value).toBe(200);
  });
  it("ignores a member's request-body admin claim", () => {
    expect(simulateSecurity("role-checks", false, 2).value).toBe(200);
    expect(simulateSecurity("role-checks", true, 2).value).toBe(403);
    expect(simulateSecurity("role-checks", true, 3).value).toBe(401);
  });
  it("preserves names with apostrophes while keeping query expressions literal", () => {
    expect(simulateSecurity("parameterized-queries", true, 1).preview).toContain("Rows returned: O'Reilly");
    expect(simulateSecurity("parameterized-queries", true, 2).value).toBe(0);
    expect(simulateSecurity("parameterized-queries", false, 2).value).toBe(3);
  });
  it("keeps markup in an inert preview string", () => {
    const result = simulateSecurity("safe-rendering", true, 2);
    expect(result).toMatchObject({ value: 1, correct: true });
    expect(result.preview[0]).toContain('onerror="demoMarker()"');
    expect(result.trace.join(" ")).toContain("No input is assigned to HTML or executed");
  });
  it("removes the fictional marker from all four public artifacts", () => {
    for (const input of [0, 1, 2, 3]) {
      expect(simulateSecurity("secret-exposure", false, input).preview.join(" ")).toContain(demoCredentialMarker);
      expect(simulateSecurity("secret-exposure", true, input).preview.join(" ")).not.toContain(demoCredentialMarker);
    }
  });
  it("updates allowed fields while preserving every protected field", () => {
    const result = simulateSecurity("mass-assignment", true, 1);
    expect(result.preview).toEqual(["Display name: Asha Rao", "City: Delhi", "Role: member", "Owner: user-a", "Verified: false"]);
    expect(simulateSecurity("mass-assignment", false, 1)).toMatchObject({ value: 1, correct: false });
  });
  it("blocks forged cookie-authenticated state changes", () => {
    expect(simulateSecurity("csrf", true, 0).value).toBe(200);
    for (const input of [1, 2, 3]) {
      expect(simulateSecurity("csrf", false, input).value).toBe(200);
      expect(simulateSecurity("csrf", true, input).value).toBe(403);
    }
  });
  it("blocks unapproved destinations without fetching a URL", () => {
    for (const input of [1, 2, 3]) {
      const result = simulateSecurity("ssrf", true, input);
      expect(result).toMatchObject({ value: 403, correct: true });
      expect(result.trace).toContain("No URL is fetched by this simulation.");
    }
  });
});
