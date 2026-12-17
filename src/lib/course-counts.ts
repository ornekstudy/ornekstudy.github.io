import type { Locale } from "./exams";

const forms = {
  chapter: ["глава", "главы", "глав", "тарау", "chapter"],
  lesson: ["урок", "урока", "уроков", "сабақ", "lesson"],
} as const;
const plural = new Intl.PluralRules("ru");

export function courseCount(n:number, kind:keyof typeof forms, locale:Locale="ru") {
  const [one,few,many,kk,en]=forms[kind];
  const form=plural.select(n);
  const word=locale==="kk" ? kk : locale==="en" ? en+(n===1?"":"s") :
    form==="one" ? one : form==="few" ? few : many;
  return n+" "+word;
}

export function courseSize(chapters:number, lessons:number, locale:Locale="ru") {
  return courseCount(chapters,"chapter",locale)+" · "+courseCount(lessons,"lesson",locale);
}
