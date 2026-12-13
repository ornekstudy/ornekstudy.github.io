import { notFound } from "next/navigation";
import { CountingReview, CountingDemo } from "@/components/counting-demo";
import { ChapterLesson } from "@/components/progression-chapter";
import { countingKey, countingPath, countingTopics } from "@/lib/lessons/counting-map";
import { countingLessons, countingReview } from "@/lib/lessons/counting";

export function generateStaticParams() {
  return [...countingTopics.map(({ id }) => ({ topic: id })), { topic: "review" }];
}

type Props = { params: Promise<{ topic: string }> };

export async function generateMetadata({ params }: Props) {
  const { topic } = await params;
  const title = countingTopics.find(t => t.id === topic)?.title ?? "Самопроверка по комбинаторике";
  return { title: title + " · Алгебра 9 класса" };
}

export default async function Page({ params }: Props) {
  const { topic } = await params;
  if (topic === "review") return <CountingReview questions={countingReview} />;
  const index = countingTopics.findIndex(t => t.id === topic);
  if (index < 0) notFound();
  const section = countingTopics[index];
  const next = countingTopics[index + 1]?.id ?? "review";
  return <ChapterLesson key={section.id} positionId={countingKey(section.id)} chapterPath={countingPath}
    lesson={{ ...section, ...countingLessons[section.id] }} next={countingPath + "/" + next}>
    <CountingDemo topic={section.id} />
  </ChapterLesson>;
}
