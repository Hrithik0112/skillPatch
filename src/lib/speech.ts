import { z } from "zod";

export const speechWordSchema = z.object({
  text: z.string().min(1),
  start: z.number().finite().nonnegative().nullable(),
  end: z.number().finite().nonnegative().nullable(),
}).refine(word => word.start === null || word.end === null || word.end >= word.start);
export type SpeechWord = z.infer<typeof speechWordSchema>;
export function activeSpeechWord(words: SpeechWord[], time: number) {
  return words.findIndex(word => word.start !== null && word.end !== null && time >= word.start && time < word.end);
}
