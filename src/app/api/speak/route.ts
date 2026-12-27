import { z } from "zod";
import { checkProviderQuota } from "@/lib/provider-quota";

const input = z.object({ text: z.string().trim().min(1).max(200), locale: z.enum(["en-IN", "hi-IN"]) }).strict();

export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: { message: "Select a short coaching hint to play." } }, { status: 400 });
  const limited = await checkProviderQuota(request, "speak");
  if (limited) return limited;
  try {
    const response = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": process.env.SARVAM_API_KEY!, "Content-Type": "application/json" },
      body: JSON.stringify({ text: parsed.data.text, language_code: parsed.data.locale, model: "bulbul:v4-flash" }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error("Speech failed");
    const { audios } = await response.json();
    if (typeof audios?.[0] !== "string" || !audios[0]) throw new Error("Empty speech");
    return new Response(Uint8Array.from(Buffer.from(audios[0], "base64")), {
      headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: { message: "Could not play this hint. You can read it below." } }, { status: 502 });
  }
}
