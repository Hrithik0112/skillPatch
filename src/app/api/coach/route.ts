import { NextResponse } from "next/server";
import { coach, inputSchema } from "@/lib/sarvam/coach";
import { checkProviderQuota } from "@/lib/provider-quota";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  try {
    const length = Number(request.headers.get("content-length") || "0");
    if (length > 12000) return NextResponse.json({ error: { code: "TOO_LARGE", message: "Explanation is too large.", retryable: false }, requestId }, { status: 413 });
    const parsed = inputSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({
      error: { code: "INVALID_REQUEST", message: "Enter an explanation of 1–2,000 characters and select a supported lesson and language.", retryable: false },
      requestId,
    }, { status: 400 });
    const limited = await checkProviderQuota(request, "coach");
    if (limited) return limited;
    const result = await coach(parsed.data);
    return NextResponse.json({ ...result, requestId });
  } catch (error) {
    const name = error instanceof Error ? error.message : "";
    if (name === "SARVAM_NOT_CONFIGURED") return NextResponse.json({ error: { code: "COACH_UNAVAILABLE", message: "Add SARVAM_API_KEY to .env.local to enable live coaching.", retryable: false }, requestId }, { status: 503 });
    if (name === "SARVAM_INVALID_RESPONSE") return NextResponse.json({ error: { code: "INVALID_RESPONSE", message: "The coach returned an invalid response. Please retry.", retryable: true }, requestId }, { status: 502 });
    if (name === "SARVAM_UPSTREAM_ERROR") return NextResponse.json({ error: { code: "UPSTREAM_ERROR", message: "Sarvam could not complete the request. Please retry.", retryable: true }, requestId }, { status: 502 });
    if (error instanceof SyntaxError) return NextResponse.json({ error: { code: "INVALID_REQUEST", message: "Send a valid JSON request.", retryable: false }, requestId }, { status: 400 });
    return NextResponse.json({ error: { code: "TIMEOUT_OR_NETWORK", message: "The coach is temporarily unavailable. Please retry.", retryable: true }, requestId }, { status: 504 });
  }
}
