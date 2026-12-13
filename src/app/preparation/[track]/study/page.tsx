import { notFound } from "next/navigation";
import { ExamLessonPage } from "@/components/exam-lesson";
import { isTrackId, trackIds } from "@/lib/exams";
import { examTopics } from "@/lib/exam-lessons";

export function generateStaticParams() {
  return trackIds.map(track => ({ track }));
}

export default async function Page({ params }: PageProps<"/preparation/[track]/study">) {
  const { track } = await params;
  if (!isTrackId(track)) notFound();
  return <ExamLessonPage key={track} topicId={examTopics[track][0].id} />;
}
