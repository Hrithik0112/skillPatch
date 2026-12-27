import "server-only";
import { createHash } from "node:crypto";
import { consumeCoachRequest } from "./rate-limit";

type Feature = "coach" | "transcribe" | "speak";
const limits: Record<Feature, number> = { coach: 8, transcribe: 4, speak: 4 };

// Check both counters before incrementing either. The day key is shared by all provider routes.
const reserve = `
local minute = tonumber(redis.call('GET', KEYS[1]) or '0')
local day = tonumber(redis.call('GET', KEYS[2]) or '0')
if day >= tonumber(ARGV[2]) then return {0, tonumber(ARGV[4])} end
if minute >= tonumber(ARGV[1]) then return {0, tonumber(ARGV[3])} end
if redis.call('INCR', KEYS[1]) == 1 then redis.call('EXPIRE', KEYS[1], ARGV[3]) end
if redis.call('INCR', KEYS[2]) == 1 then redis.call('EXPIRE', KEYS[2], ARGV[4]) end
return {1, 0}
`;

export async function checkProviderQuota(request: Request, feature: Feature): Promise<Response | null> {
  if (!process.env.SARVAM_API_KEY) return Response.json({
    error: { code: "COACH_UNAVAILABLE", message: "Live coaching and voice require a Sarvam API key." },
  }, { status: 503 });

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const allowLocal = !process.env.VERCEL || process.env.ALLOW_IN_MEMORY_QUOTA === "1";
  const ip = process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for") ?? "unknown"
    : "local";

  let delay: number;
  try {
    if (url && token) {
      const daily = Number(process.env.SARVAM_DAILY_REQUEST_LIMIT ?? 100);
      if (!Number.isSafeInteger(daily) || daily < 1) throw new Error("Invalid quota");
      const hash = createHash("sha256").update(ip).digest("hex");
      const now = Math.floor(Date.now() / 1000);
      const reply = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(3000),
        body: JSON.stringify(["EVAL", reserve, "2",
          `skillpatch:${feature}:${hash}:${Math.floor(now / 60)}`,
          `skillpatch:daily:${Math.floor(now / 86400)}`,
          String(limits[feature]), String(daily), String(60 - now % 60), String(86400 - now % 86400)]),
      });
      if (!reply.ok) throw new Error("Quota store unavailable");
      const { result } = await reply.json();
      if (!Array.isArray(result) || ![0, 1].includes(result[0]) || !Number.isInteger(result[1]) ||
          (result[0] === 0 && result[1] < 1)) throw new Error("Invalid quota response");
      delay = result[0] === 1 ? 0 : result[1];
    } else if (!url && !token && allowLocal) {
      delay = consumeCoachRequest(`${feature}:${ip}`, Date.now(), limits[feature]).retryAfterSeconds;
    } else {
      throw new Error("Quota storage not configured");
    }
  } catch {
    return Response.json({
      error: { code: "QUOTA_UNAVAILABLE", message: "Live services are temporarily unavailable. You can still run the lab and verify your patch." },
    }, { status: 503 });
  }

  return delay ? Response.json({
    error: { code: "RATE_LIMITED", message: delay > 60 ? "The daily live-service limit has been reached." : "Too many requests. Wait a moment and try again." },
  }, { status: 429, headers: { "Retry-After": String(delay) } }) : null;
}
