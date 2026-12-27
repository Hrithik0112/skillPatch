import { notFound } from "next/navigation";
import { AiLab } from "@/components/ai-lab";
import { aiIds, type AiId } from "@/lib/labs/ai";

export function generateStaticParams() {
  return aiIds.map(lesson => ({ lesson }));
}

export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  if (!aiIds.includes(lesson as AiId)) notFound();
  return <AiLab key={lesson} id={lesson as AiId} />;
}
