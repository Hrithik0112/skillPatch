import { notFound } from "next/navigation";
import { FrontendLab } from "@/components/frontend-lab";
import { frontendIds, type FrontendId } from "@/lib/labs/frontend";

export function generateStaticParams() {
  return frontendIds.map(lesson => ({ lesson }));
}
export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  if (!frontendIds.includes(lesson as FrontendId)) notFound();
  return <FrontendLab key={lesson} id={lesson as FrontendId} />;
}
