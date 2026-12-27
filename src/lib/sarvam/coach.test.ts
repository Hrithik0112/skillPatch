import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { coach } from "./coach";
import { reliabilityIds, reliabilityLabs } from "../labs/reliability";
import { securityIds, securityLabs } from "../labs/security";
import { frontendIds, frontendLabs } from "../labs/frontend";
import { distributedIds, distributedLabs } from "../labs/distributed";
import { performanceIds, performanceLabs } from "../labs/performance";
import { apiIds, apiLabs } from "../labs/api";
import { aiIds, aiLabs } from "../labs/ai";
import { databaseLabs } from "../labs/database";

const explanation = "Mumbai returns first. Delhi overwrites it.";
const input = { lessonId: "race-search", explanation, outputLocale: "en-IN", stage: "diagnose" };
const feedback = {
  concepts: [
    { id: "C1", status: "missing", evidence: "" },
    { id: "C2", status: "present", evidence: "Mumbai returns first." },
    { id: "C3", status: "present", evidence: "Delhi overwrites it." },
    { id: "C4", status: "missing", evidence: "" },
  ],
  feedback: "You identified the response ordering and overwrite.",
  nextQuestion: "What is the latest user intent?",
};

const providerFeedback = {
  ...Object.fromEntries(feedback.concepts.map(({ id, ...concept }) => [id, concept])),
  feedback: feedback.feedback,
  nextQuestion: feedback.nextQuestion,
};

function mockProvider(content: unknown) {
  vi.stubEnv("SARVAM_API_KEY", "test-only-key");
  return vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
    model: "sarvam-105b", choices: [{ finish_reason: "stop", message: { content: JSON.stringify(content) } }],
  })));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("coach provider contract", () => {
  it("requests structured output and returns validated provider feedback", async () => {
    mockProvider(providerFeedback);
    const result = await coach(input);
    expect(result.source).toBe("live");
    expect(result.concepts).toEqual(feedback.concepts);
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
    expect(body.response_format.type).toBe("json_schema");
    expect(body.response_format.json_schema.schema.required).toEqual(["C1", "C2", "C3", "C4", "feedback", "nextQuestion"]);
  });

  it("rejects the concept-only object that caused the reported 502", async () => {
    mockProvider({ C1: { status: "present", evidence: "" } });
    await expect(coach(input)).rejects.toThrow("SARVAM_INVALID_RESPONSE");
  });

  it("omits invented evidence and marks the concept uncertain", async () => {
    mockProvider({ ...providerFeedback, C2: { status: "present", evidence: "invented quote" } });
    const result = await coach(input);
    expect(result.concepts[1]).toEqual({ id: "C2", status: "partial", evidence: "" });
  });
});

 describe("API lesson coaching", () => {
  for (const lessonId of apiIds) {
    it(`uses the ${lessonId} rubric`, async () => {
      mockProvider(providerFeedback);
      await coach({ ...input, lessonId });
      const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
      expect(body.messages[0].content).toContain(apiLabs[lessonId].concepts);
      expect(body.messages[0].content).toContain(apiLabs[lessonId].description);
    });
  }
});

describe("performance lesson coaching", () => {
  for (const lessonId of performanceIds) {
    it(`uses the ${lessonId} rubric`, async () => {
      mockProvider(providerFeedback);
      await coach({ ...input, lessonId });
      const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
      expect(body.messages[0].content).toContain(performanceLabs[lessonId].concepts);
      expect(body.messages[0].content).toContain(performanceLabs[lessonId].description);
    });
  }
});

describe("distributed systems lesson coaching", () => {
  for (const lessonId of distributedIds) {
    it(`uses the ${lessonId} rubric`, async () => {
      mockProvider(providerFeedback);
      await coach({ ...input, lessonId });
      const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
      expect(body.messages[0].content).toContain(distributedLabs[lessonId].concepts);
      expect(body.messages[0].content).toContain(distributedLabs[lessonId].description);
    });
  }
});

describe("frontend lesson coaching", () => {
  for (const lessonId of frontendIds) {
    it(`uses the ${lessonId} rubric`, async () => {
      mockProvider(providerFeedback);
      await coach({ ...input, lessonId });
      const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
      expect(body.messages[0].content).toContain(frontendLabs[lessonId].concepts);
      expect(body.messages[0].content).toContain(frontendLabs[lessonId].description);
    });
  }
});

describe("security lesson coaching", () => {
  for (const lessonId of securityIds) {
    it(`uses the ${lessonId} rubric`, async () => {
      mockProvider(providerFeedback);
      await coach({ ...input, lessonId });
      const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
      expect(body.messages[0].content).toContain(securityLabs[lessonId].concepts);
      expect(body.messages[0].content).toContain(securityLabs[lessonId].description);
    });
  }
});

describe("reliability lesson coaching", () => {
  for (const lessonId of reliabilityIds) {
    it(`uses the ${lessonId} rubric`, async () => {
      mockProvider(providerFeedback);
      await coach({ ...input, lessonId });
      const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
      expect(body.messages[0].content).toContain(reliabilityLabs[lessonId].concepts);
      expect(body.messages[0].content).toContain(reliabilityLabs[lessonId].description);
    });
  }
});

describe("AI engineering lesson coaching", () => {
  for (const lessonId of aiIds) {
    it(`uses the ${lessonId} rubric`, async () => {
      mockProvider(providerFeedback);
      await coach({ ...input, lessonId });
      const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
      expect(body.messages[0].content).toContain(aiLabs[lessonId].concepts);
      expect(body.messages[0].content).toContain(aiLabs[lessonId].description);
    });
  }
});

describe("database deadlock coaching", () => {
  it("uses the lock-order rubric", async () => {
    mockProvider(providerFeedback);
    await coach({ ...input, lessonId: "deadlocks" });
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
    expect(body.messages[0].content).toContain(databaseLabs.deadlocks.concepts);
    expect(body.messages[0].content).toContain(databaseLabs.deadlocks.description);
  });
});
