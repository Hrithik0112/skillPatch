import { notFound } from "next/navigation";
import { SecurityLab } from "@/components/security-lab";
import { securityIds, type SecurityId } from "@/lib/labs/security";

export function generateStaticParams() {
  return securityIds.map(lesson => ({ lesson }));
}
export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  if (!securityIds.includes(lesson as SecurityId)) notFound();
  return <SecurityLab key={lesson} id={lesson as SecurityId} />;
}
