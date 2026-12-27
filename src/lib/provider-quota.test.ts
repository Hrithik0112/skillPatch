import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { checkProviderQuota } from "./provider-quota";

const request = new Request("https://skillpatch.example/api/coach", {
  headers: { "x-vercel-forwarded-for": "192.0.2.20" },
});

beforeEach(() => {
  vi.stubEnv("SARVAM_API_KEY", "test-only-key");
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("ALLOW_IN_MEMORY_QUOTA", "0");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Vercel provider quota", () => {
  it("fails closed without shared quota configuration", async () => {
    expect((await checkProviderQuota(request, "coach"))?.status).toBe(503);
  });

  it("honors a shared denial and uses the same daily key across routes", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-only-token");
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(Response.json({ result: [0, 120] })));
    vi.stubGlobal("fetch", fetchMock);
    for (const feature of ["coach", "speak"] as const) {
      const denied = await checkProviderQuota(request, feature);
      expect(denied?.status).toBe(429);
      expect(denied?.headers.get("Retry-After")).toBe("120");
    }
    const [coach, speak] = fetchMock.mock.calls.map(call => JSON.parse(call[1].body));
    expect(coach[3]).not.toBe(speak[3]);
    expect(coach[4]).toBe(speak[4]);
  });
});
