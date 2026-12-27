import { notFound } from "next/navigation";
import { DistributedLab } from "@/components/distributed-lab";
import { distributedIds, type DistributedId } from "@/lib/labs/distributed";

export function generateStaticParams() {
  return distributedIds.map(lesson => ({ lesson }));
}
export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  if (!distributedIds.includes(lesson as DistributedId)) notFound();
  return <DistributedLab key={lesson} id={lesson as DistributedId} />;
}
