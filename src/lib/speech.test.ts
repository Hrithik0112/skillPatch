import { describe, expect, it } from "vitest";
import { activeSpeechWord, speechWordSchema } from "./speech";

describe("speech timing", () => {
  const words = [{ text: "Hello", start: 0, end: 0.5 }, { text: "नमस्ते", start: 0.8, end: 1.4 }, { text: "untimed", start: null, end: null }];
  it("follows the audio clock through words, pauses, and seeking", () => {
    expect(activeSpeechWord(words, 0.2)).toBe(0);
    expect(activeSpeechWord(words, 0.6)).toBe(-1);
    expect(activeSpeechWord(words, 1)).toBe(1);
    expect(activeSpeechWord(words, 0)).toBe(0);
    expect(activeSpeechWord(words, 1.4)).toBe(-1);
  });
  it("rejects inverted timings while preserving untimed words", () => {
    expect(speechWordSchema.safeParse({ text: "bad", start: 2, end: 1 }).success).toBe(false);
    expect(speechWordSchema.safeParse(words[2]).success).toBe(true);
  });
});
