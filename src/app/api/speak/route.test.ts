import { afterEach, expect, it, vi } from "vitest";
vi.mock("../../../lib/provider-quota", () => ({ checkProviderQuota: vi.fn().mockResolvedValue(null) }));
import { POST } from "./route";
import { checkProviderQuota } from "../../../lib/provider-quota";
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
const request = (locale = "en-IN") => new Request("http://localhost/api/speak", { method: "POST", body: JSON.stringify({ text: "Check the request.", locale }) });
it("returns audio with the whole aligned transcript for Hinglish", async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ audios: ["ZGVtbw=="] })).mockResolvedValueOnce(Response.json({ transcript: "Request check karo.", words: [{ text: "Request", start: 0, end: 0.4 }, { text: "check", start: 0.5, end: 0.8 }, { text: "karo.", start: 0.8, end: 1 }] }));
  vi.stubGlobal("fetch", fetchMock);
  const response = await POST(request("hi-Latn"));
  const body = await response.json();
  expect(body.transcript).toBe("Request check karo.");
  expect(body.words).toHaveLength(3);
  expect(JSON.parse(fetchMock.mock.calls[0][1].body).language_code).toBe("hi-IN");
  expect(fetchMock.mock.calls[1][1].body.get("mode")).toBe("translit");
  expect(fetchMock.mock.calls[1][1].body.get("timestamp_granularity")).toBe("word");
  expect(checkProviderQuota).toHaveBeenCalledWith(expect.any(Request), "transcribe");
});
it("keeps audio and original text available when alignment fails", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ audios: ["ZGVtbw=="] })).mockRejectedValueOnce(new Error("timeout")));
  const response = await POST(request());
  expect(await response.json()).toMatchObject({ audio: "ZGVtbw==", transcript: "Check the request.", words: [] });
});
it("rejects unsupported locales before calling a provider", async () => {
  const response = await POST(request("bad"));
  expect(response.status).toBe(400);
  expect(checkProviderQuota).not.toHaveBeenCalled();
});
