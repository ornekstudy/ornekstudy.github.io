import { notFound } from "next/navigation";
import { ChapterLesson } from "@/components/progression-chapter";
import { SchoolReview } from "@/components/school-chapter";
import { GradeLab } from "@/components/grade9-lab";
import { PointTest, BoundaryTest, ChooseHeight, CountHeights, RegionRecap } from "@/components/regions-guide";
import { unitKey, unitPath, units } from "@/lib/lessons/grade9-map";
import { identify, questions } from "@/lib/lessons/grade9-tools";
import * as systems from "@/lib/lessons/grade9-systems";
import * as angles from "@/lib/lessons/grade9-angles";
import * as chance from "@/lib/lessons/grade9-chance";

const content = new Map<string, typeof systems>([["systems", systems], ["angles", angles], ["chance", chance]] as const);

export function generateStaticParams() {
  return units.flatMap(({ id, topics }) => [...topics.map(t => t.id), "review"].map(topic => ({ unit: id, topic })));
}

type Props = { params: Promise<{ unit: string; topic: string }> };

export async function generateMetadata({ params }: Props) {
  const { unit, topic } = await params;
  const data = units.find(u => u.id === unit);
  const title = data?.topics.find(t => t.id === topic)?.title ?? "Самопроверка · " + data?.title;
  return { title: title + " · Алгебра 9 класса" };
}

export default async function Page({ params }: Props) {
  const { unit, topic } = await params;
  const group = units.find(u => u.id === unit);
  const source = content.get(unit);
  if (!group || !source) notFound();
  const key = unitKey(unit, topic);
  if (topic === "review") return <SchoolReview key={key} id={unit} questions={questions(key, source.review)} />;
  const index = group.topics.findIndex(t => t.id === topic);
  if (index < 0) notFound();
  const lesson = { ...group.topics[index], ...identify(key, source.topics[topic]) };
  const next = unitPath(unit) + "/" + (group.topics[index+1]?.id ?? "review");
  if (unit === "systems" && topic === "regions") {
    return <ChapterLesson key={key} lesson={lesson} next={next} positionId={key} chapterPath={unitPath(unit)}
      guide={{ idea: <PointTest />, boundary: <BoundaryTest />, example: <ChooseHeight />,
        apply: <CountHeights />, recap: <RegionRecap /> }} />;
  }
  return <ChapterLesson key={key} lesson={lesson} next={next} positionId={key} chapterPath={unitPath(unit)}>
    <GradeLab unit={unit} topic={topic} />
  </ChapterLesson>;
}
