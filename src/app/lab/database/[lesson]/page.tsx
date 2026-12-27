import { notFound } from "next/navigation";
import { DatabaseLab } from "@/components/database-lab";
import { databaseIds, type DatabaseId } from "@/lib/labs/database";

export function generateStaticParams() {
  return databaseIds.map(lesson => ({ lesson }));
}
export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  if (!databaseIds.includes(lesson as DatabaseId)) notFound();
  return <DatabaseLab key={lesson} id={lesson as DatabaseId} />;
}
