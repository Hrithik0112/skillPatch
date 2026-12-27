import { checkProviderQuota } from "@/lib/provider-quota";

const audioTypes = new Set(["audio/webm", "audio/mp4", "audio/ogg", "audio/wav"]);
const MAX_CLIP_BYTES = 2 * 1024 * 1024;

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length"));
  const type = request.headers.get("content-type")?.split(";")[0] ?? "";
  if (length > MAX_CLIP_BYTES) return Response.json({ error: { message: "Recording is too large." } }, { status: 413 });
  if (!audioTypes.has(type)) return Response.json({ error: { message: "Unsupported recording format." } }, { status: 415 });
  try {
    const reader = request.body?.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_CLIP_BYTES) {
          await reader.cancel();
          return Response.json({ error: { message: "Recording is too large." } }, { status: 413 });
        }
        chunks.push(new Uint8Array(value));
      }
    }
    if (!size) return Response.json({ error: { message: "Record a short explanation first." } }, { status: 400 });

    const limited = await checkProviderQuota(request, "transcribe");
    if (limited) return limited;
    const data = new FormData();
    data.set("file", new Blob(chunks, { type }), `explanation.${type.split("/")[1]}`);
    data.set("model", "saaras:v4");
    data.set("mode", "codemix");
    const response = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: { "api-subscription-key": process.env.SARVAM_API_KEY! },
      body: data,
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error("Transcription failed");
    const { transcript } = await response.json();
    if (typeof transcript !== "string" || !transcript.trim()) throw new Error("Empty transcript");
    return Response.json({ transcript: transcript.trim().slice(0, 2000), model: "saaras:v4" });
  } catch {
    return Response.json({ error: { message: "Could not transcribe this clip. Try a shorter recording or type your explanation." } }, { status: 502 });
  }
}
