"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ExamDrillPage } from "@/components/exam-drill";
import { isTrackId } from "@/lib/exams";

export default function Page() {
  return <Suspense><QueryPage /></Suspense>;
}

function QueryPage() {
  const params = useSearchParams();
  const track = params.get("track");
  const selectedTrack = isTrackId(track) ? track : undefined;
  return <ExamDrillPage course={params.get("course")} key={params.toString()} initialRun={params.get("run")} initialTopic={params.get("topic")} initialTrack={selectedTrack} />;
}
