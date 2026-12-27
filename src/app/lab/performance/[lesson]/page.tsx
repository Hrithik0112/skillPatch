import { notFound } from "next/navigation";
import { PerformanceLab } from "@/components/performance-lab";
import { performanceIds, type PerformanceId } from "@/lib/labs/performance";

export function generateStaticParams() {
  return performanceIds.map(lesson => ({ lesson }));
}
export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  if (!performanceIds.includes(lesson as PerformanceId)) notFound();
  return <PerformanceLab key={lesson} id={lesson as PerformanceId} />;
}
