import { describe, expect, it } from "vitest";
import { consumeCoachRequest } from "./rate-limit";

describe("coach rate limit", () => {
  it("allows eight calls per client in a one minute window", () => {
    const key = crypto.randomUUID();
    for (let call = 0; call < 8; call += 1) {
      expect(consumeCoachRequest(key, 1000).allowed).toBe(true);
    }
    expect(consumeCoachRequest(key, 1000)).toMatchObject({
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 60,
    });
  });

  it("starts a fresh window after one minute", () => {
    const key = crypto.randomUUID();
    for (let call = 0; call < 8; call += 1) consumeCoachRequest(key, 1000);
    expect(consumeCoachRequest(key, 61_000).allowed).toBe(true);
  });
});
