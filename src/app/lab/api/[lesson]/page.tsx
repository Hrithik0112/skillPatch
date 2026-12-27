import { notFound } from "next/navigation";
import { ApiLab } from "@/components/api-lab";
import { apiIds, type ApiId } from "@/lib/labs/api";

export function generateStaticParams() {
  return apiIds.map(lesson => ({ lesson }));
}
export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  if (!apiIds.includes(lesson as ApiId)) notFound();
  return <ApiLab key={lesson} id={lesson as ApiId} />;
}
