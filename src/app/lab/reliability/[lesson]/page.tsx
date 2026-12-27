import { notFound } from "next/navigation";
import { ReliabilityLab } from "@/components/reliability-lab";
import { reliabilityIds, type ReliabilityId } from "@/lib/labs/reliability";

export function generateStaticParams() {
  return reliabilityIds.map(lesson => ({ lesson }));
}
export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  if (!reliabilityIds.includes(lesson as ReliabilityId)) notFound();
  return <ReliabilityLab key={lesson} id={lesson as ReliabilityId} />;
}
