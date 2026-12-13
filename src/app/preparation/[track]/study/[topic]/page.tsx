import { notFound } from "next/navigation";
import { ExamLessonPage } from "@/components/exam-lesson";
import { examTopics } from "@/lib/exam-lessons";
import { isTrackId, trackIds } from "@/lib/exams";

export function generateStaticParams() {
  return trackIds.flatMap(track => examTopics[track].slice(1).map(topic => ({ track, topic: topic.id })));
}

export default async function Page({ params }: PageProps<"/preparation/[track]/study/[topic]">) {
  const { track, topic: id } = await params;
  if (!isTrackId(track)) notFound();
  const topic = examTopics[track].slice(1).find(item => item.id === id);
  if (!topic) notFound();
  return <ExamLessonPage key={topic.id} topicId={topic.id} />;
}
