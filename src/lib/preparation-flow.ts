import { gradeNine } from "./lessons/grade9-map";
import { lessons } from "./content";
import { examTracks, localize, nextExamTopic, samples, trackPractice, type Locale, type TrackId } from "./exams";
import { examTopicHref, topicForActivity } from "./exam-lessons";
import type { Progress, StudyActivity } from "./progress-data";

const gradeEntries=gradeNine.flatMap(unit=>unit.lessons);

export function activityHref(activity: StudyActivity): string | undefined {
  if (activity.kind === "lesson") {
    return gradeEntries.find(item=>item.key===activity.id)?.href ??
      (lessons.some(lesson => lesson.id === activity.id) ? "/learn/" + activity.id : undefined);
  }
  if (activity.kind === "exam-lesson") {
    const topic = topicForActivity(activity.id);
    return topic && examTopicHref(topic);
  }
  const sample = samples.find(item => item.id === activity.id);
  return sample ? "/demo?" + new URLSearchParams({ track: sample.track, question: sample.id }) : undefined;
}

export function activityTitle(activity: StudyActivity, locale: Locale): string | undefined {
  if (activity.kind === "lesson") return gradeEntries.find(item=>item.key===activity.id)?.title ??
    lessons.find(lesson => lesson.id === activity.id)?.title;
  if (activity.kind === "exam-lesson") {
    const topic = topicForActivity(activity.id);
    return topic && localize(topic.title, locale);
  }
  const sample = samples.find(item => item.id === activity.id);
  return sample && localize(sample.title, locale);
}

export function preparationStep(progress: Progress, track: TrackId, today: string): StudyActivity | undefined {
  const { questions: trackSamples } = trackPractice(progress.examPreparation, track);
  const lessonIds = examTracks[track].domains.flatMap(domain => domain.schoolLessonId ?? []);
  const planned = progress.tasks.find(task =>
    task.date === today && !task.done && task.activity && (
      task.activity.kind === "exam-lesson"
        ? topicForActivity(task.activity.id)?.track === track
        : task.activity.kind === "sample"
        ? trackSamples.some(sample => sample.id === task.activity?.id)
        : lessonIds.includes(task.activity.id) && activityHref(task.activity)
    ),
  );
  if (planned?.activity) return planned.activity;
  const nextTopic = nextExamTopic(progress.examPreparation, track, progress.lessonPositions);
  if (nextTopic) return { kind: "exam-lesson", id: nextTopic.topic.id };
  const nextSample = trackSamples.find(sample => progress.examPreparation.answers[sample.id] === undefined);
  if (nextSample) return { kind: "sample", id: nextSample.id };
  const last = progress.lastLesson;
  const nextLesson = last && lessonIds.includes(last) && !progress.completedLessons[last]
    ? last : lessonIds.find(id => !progress.completedLessons[id]);
  if (nextLesson) return { kind: "lesson", id: nextLesson };
  const first = trackSamples[0];
  return first && { kind: "sample", id: first.id };
}
