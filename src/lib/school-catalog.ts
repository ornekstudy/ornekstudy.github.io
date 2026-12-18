import { lessons, type Lesson, type Track } from "./content";
import { gradeNine } from "./lessons/grade9-map";
import type { Progress } from "./progress-data";

type Entry = { key:string; title:string; href:string; minutes?:number };
type Chapter = {
  title:string; art:string; lessons:Entry[]; review?:Entry; href?:string;
};
type Course = {
  track:Track; illustration:"plane"|"wave"|"solid"|"puzzle";
  description:string; chapters:Chapter[];
};

function chapter(track:Track, art:string, title:string, include:(lesson:Lesson)=>boolean):Chapter {
  return { title,art,lessons:lessons.filter(l=>l.track===track && include(l)).map(l=>({
    key:l.id,href:"/learn/"+l.id,title:l.title,minutes:l.minutes
  })) };
}

const geometry=(l:Lesson)=>l.topic==="Геометрия";
const functions=new Set(["input-domain","nested","inverse-map"]);
const waves=(l:Lesson)=>l.id==="sine-wave" || l.topic==="Тригонометрия";

// Existing grade-nine chapters have their own reviews and permanent deep links.
// The remaining chapters group the very same lesson records used in practice.
export const schoolCatalog:Course[]=[
  {track:"9 класс", illustration:"plane", description:"Системы, прогрессии, векторы и окружность",
    chapters:[
      ...gradeNine.map(u=>({...u,art:u.id})),
      chapter("9 класс","pairs","Системы и симметрия",l=>!geometry(l)),
      chapter("9 класс","inscribed","Векторы, подобие и окружность",geometry)
    ]},
  {track:"10 класс", illustration:"wave",description:"Функции, тригонометрия и геометрия в пространстве",
    chapters:[
      chapter("10 класс","quadratic","Алгебра и последовательности",l=>!functions.has(l.id)&&!waves(l)&&!geometry(l)),
      chapter("10 класс","logarithms","Функции",l=>functions.has(l.id)),
      chapter("10 класс","trigonometry","Тригонометрия",waves),
      chapter("10 класс","solid","Геометрия в пространстве",geometry)
    ]},
  {track:"11 класс", illustration:"solid",description:"Производные, интегралы, вероятность и тела вращения",
    chapters:[
      chapter("11 класс","derivative","Производные и интегралы",l=>l.topic!=="Вероятность"&&!geometry(l)),
      chapter("11 класс","probability","Вероятность",l=>l.topic==="Вероятность"),
      chapter("11 класс","cone","Тела вращения",geometry)
    ]},
  {track:"Олимпиада", illustration:"puzzle",description:"Остатки, циклы степеней и принцип Дирихле",
    chapters:[chapter("Олимпиада","pigeonhole","Числа и комбинаторика",()=>true)]}
];

type History=Pick<Progress,"completedLessons"|"lessonPositions"|"lastLesson">;
export function courseState(course:Course,p:History){
  const completed=(item:Entry)=>Boolean(p.completedLessons[item.key]);
  const chapters=course.chapters.map(c=>{
    const items=c.review?[...c.lessons,c.review]:c.lessons;
    return {...c,items,done:c.lessons.filter(completed).length};
  });
  const items=chapters.flatMap(c=>c.items);
  const last=items.find(l=>l.key===p.lastLesson);
  const pending=items.filter(l=>!completed(l));
  const resume=(last&&!completed(last)?last:undefined) ?? pending.find(l=>p.lessonPositions[l.key]);
  const next=resume ?? pending[0];
  const active=chapters.findIndex(c=>c.items.some(item=>item===(next??last)));
  return {...course,chapters,active:Math.max(0,active),resume,next,
    done:chapters.reduce((sum,c)=>sum+c.done,0),
    total:chapters.reduce((sum,c)=>sum+c.lessons.length,0)};
}
export type CourseState=ReturnType<typeof courseState>;
