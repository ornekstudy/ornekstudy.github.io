import { notFound } from "next/navigation";
import { SchoolChapter } from "@/components/school-chapter";
import { units } from "@/lib/lessons/grade9-map";

export function generateStaticParams() {
  return units.map(({ id }) => ({ unit: id }));
}
type Props = { params: Promise<{ unit: string }> };

export async function generateMetadata({ params }: Props) {
  const { unit } = await params;
  return { title: units.find(u => u.id === unit)?.title + " · Алгебра 9 класса" };
}

export default async function Page({ params }: Props) {
  const { unit } = await params;
  const data = units.find(u => u.id === unit);
  if (!data) notFound();
  return <SchoolChapter id={unit} goals={data.topics.map(t => t.goal)} />;
}
