import { variantFamilies } from "./drill-variants";
import { examTopics, type ExamLessonQuestion } from "./exam-lessons";
import { samples, type Localized, type TrackId } from "./exams";

type DemoSample = typeof samples[number];
export type DrillQuestion = { topicTitle: Localized } & (
  | { kind: "lesson"; topicId: string; question: ExamLessonQuestion }
  | { kind: "sample"; topicId: string; question: DemoSample }
);

export function drillQuestions(track: TrackId, topicId = ""): DrillQuestion[] {
  return examTopics[track].filter(topic => !topicId || topic.id === topicId).flatMap(topic => [
    ...topic.practice.map(question => ({ kind: "lesson" as const, topicId: topic.id, topicTitle: topic.title, question })),
    ...samples.filter(sample => sample.track === track && sample.skill === topic.id)
      .map(question => ({ kind: "sample" as const, topicId: topic.id, topicTitle: topic.title, question })),
  ]);
}

export function shuffleDrill<T extends DrillQuestion>(
  questions: readonly T[], previousId?: string, random = Math.random,
): T[] {
  const shuffled = [...questions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  // A new round should not start with the question that just ended the previous one.
  if (shuffled.length > 1 && shuffled[0].question.id === previousId) {
    const j = 1 + Math.floor(random() * (shuffled.length - 1));
    [shuffled[0], shuffled[j]] = [shuffled[j], shuffled[0]];
  }
  return shuffled;
}

export const drillLengths = [5, 10, 15, 20, 30] as const;
const variantsPerFamily = 240;

function variantId(topic: string, family: string, n: number) {
  return `variant1:${topic}:${family}:${n}`;
}

export function resolveDrill(track: TrackId, topic: string, id: string): DrillQuestion | undefined {
  if (!id.startsWith("variant1:")) return drillQuestions(track, topic).find(q => q.question.id === id);
  const match = /^variant1:([a-z-]+):([a-z]+):(0|[1-9]\d{0,2})$/.exec(id);
  if (!match) return;
  const [, topicId, family, index] = match;
  const n = Number(index);
  const lesson = examTopics[track].find(t => t.id === topicId && (!topic || topic === t.id));
  if (!lesson || n >= variantsPerFamily || !Object.hasOwn(variantFamilies[topicId] ?? {}, family)) return;
  const make = variantFamilies[topicId][family];
  const variant = make(2 + Math.floor(n / 16), 2 + n % 16);
  return { kind: "lesson", topicId, topicTitle: lesson.title, question: { ...variant, id } };
}

type Skill = { topic: string; family: string };

function shuffled<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function generateDrill(track: TrackId, topic: string, count: number, previous: string[] = [], retry?: string[]) {
  const skills = examTopics[track].filter(t => !topic || t.id === topic).flatMap(t =>
    Object.keys(variantFamilies[t.id]).map(family => ({ topic: t.id, family })));
  if (!skills.length || !Number.isInteger(count) || count < 1 || count > 30) throw new Error("Invalid drill selection");

  const schedule: Skill[] = [];
  if (retry) {
    for (const id of retry) {
      const original = resolveDrill(track, topic, id);
      if (!original) throw new Error("Unknown review question");
      const options = skills.filter(s => s.topic === original.topicId);
      schedule.push(options.find(s => s.family === id.split(":")[2]) ?? options[schedule.length % options.length]);
    }
  } else {
    while (schedule.length < count) schedule.push(...shuffled([...skills]));
  }
  const excluded = new Set([...previous, ...(retry ?? [])]);
  const signature=(id:string)=>{
    const item=resolveDrill(track,"",id);
    return item?.kind==="lesson" ? JSON.stringify([item.topicId,item.question.prompt[2],item.question.formula]) : id;
  };
  const seen=new Set<string>();
  const recent=new Set([...excluded].map(signature));
  return schedule.slice(0, count).map(({topic, family}) => {
    const offset = Math.floor(Math.random() * variantsPerFamily);
    for (const allowPrevious of [false,true]) for (let step = 0; step < variantsPerFamily; step++) {
      const id = variantId(topic, family, (offset + step) % variantsPerFamily);
      if (!excluded.has(id)) {
        const text=signature(id);
        if(seen.has(text)||(!allowPrevious && recent.has(text)))continue;
        seen.add(text);
        excluded.add(id);
        return id;
      }
    }
    throw new Error("No unused drill variant");
  });
}
