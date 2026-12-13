import { countingTopics } from "@/lib/lessons/counting-map";
import { SchoolChapter } from "./school-chapter";

export function CountingChapter() {
  return <SchoolChapter id="combinatorics" goals={countingTopics.map(t => t.goal)}
    intro="Из четырёх ребят можно собрать шесть разных пар. Почему вариантов станет вдвое больше, если в каждой паре выбрать капитана?" />;
}
