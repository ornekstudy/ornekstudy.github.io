import { notFound } from "next/navigation";
import { ArithmeticTermLesson, ChapterLesson, ChapterReview } from "@/components/progression-chapter";
import { progressionChapterPath, progressionLegacyTopic, progressionLessons, progressionModule } from "@/lib/lessons/progression-chapter";

export function generateStaticParams() {
  return [...progressionModule.map(({ id }) => ({ topic: id })), { topic: "review" }];
}

export default async function Page({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  if (topic === "review") return <ChapterReview />;
  if (topic === progressionLegacyTopic) return <ArithmeticTermLesson />;
  const lesson = progressionLessons.find(candidate => candidate.id === topic);
  if (!lesson) notFound();
  const current = progressionModule.findIndex(item => item.id === topic);
  const next = progressionChapterPath + "/" + (progressionModule[current + 1]?.id ?? "review");
  return <ChapterLesson lesson={lesson} next={next} />;
}
