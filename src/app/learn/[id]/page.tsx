import { notFound } from "next/navigation";
import { LessonDetail } from "@/components/study";
import { lessons } from "@/lib/content";
import { guidedSeries } from "@/lib/lessons/nine-series";
import { seniorLesson } from "@/lib/lessons/senior";
export function generateStaticParams() {
  return lessons.map(({ id }) => ({ id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!lessons.some((lesson) => lesson.id === id)) notFound();
  return <LessonDetail id={id} guided={seniorLesson(id) ?? guidedSeries(id)} />;
}
