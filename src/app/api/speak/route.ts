import { speechWordSchema } from "../../../lib/speech";
import { z } from "zod";
import { checkProviderQuota } from "../../../lib/provider-quota";

const input = z.object({ text: z.string().trim().min(1).max(200), locale: z.enum(["en-IN", "hi-IN", "hi-Latn"]) }).strict();

export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: { message: "Select a short coaching hint to play." } }, { status: 400 });
  const limited = await checkProviderQuota(request, "speak");
  if (limited) return limited;
  try {
    const response = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": process.env.SARVAM_API_KEY!, "Content-Type": "application/json" },
      body: JSON.stringify({ text: parsed.data.text, language_code: parsed.data.locale === "en-IN" ? "en-IN" : "hi-IN", model: "bulbul:v4-flash" }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error("Speech failed");
    const { audios } = await response.json();
    if (typeof audios?.[0] !== "string" || !audios[0]) throw new Error("Empty speech");
    let transcript = parsed.data.text;
    let words: z.infer<typeof speechWordSchema>[] = [];
    // Caption alignment is optional; its quota reservation counts the extra provider call.
    try {
      const quota = await checkProviderQuota(request, "transcribe");
      if (!quota) {
        const form = new FormData();
        form.set("file", new Blob([Buffer.from(audios[0], "base64")], { type: "audio/wav" }), "hint.wav");
        form.set("model", "saaras:v4");
        form.set("mode", parsed.data.locale === "hi-Latn" ? "translit" : "transcribe");
        form.set("timestamp_granularity", "word");
        const alignment = await fetch("https://api.sarvam.ai/speech-to-text", {
          method: "POST", headers: { "api-subscription-key": process.env.SARVAM_API_KEY! },
          body: form, signal: AbortSignal.timeout(20_000),
        });
        if (alignment.ok) {
          const result = await alignment.json();
          const parsedWords = z.array(speechWordSchema).max(500).safeParse(result.words);
          if (parsedWords.success && parsedWords.data.length) {
            words = parsedWords.data;
            transcript = typeof result.transcript === "string" && result.transcript.trim() ? result.transcript : words.map(word => word.text).join(" ");
          }
        }
      }
    } catch { /* Keep speech available if caption alignment fails. */ }
    return Response.json({ audio: audios[0], transcript, words }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: { message: "Could not play this hint. You can read it below." } }, { status: 502 });
  }
}
