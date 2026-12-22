require("./register.cjs");

// A second calculation from the problem statements, independent of the lesson factories.
function referenceSeries(a,b){
  return {
    "unt-powers":[a,2*a+b], "unt-cancel":[2*a+b,a+b], "unt-radical":[a*a-b,b*b+b],
    "unt-exponential":[a*2-b,a+b], "unt-log":[2**a-b,2**a*b],
    "unt-triangle":[a*b,2*b], "unt-cosine":[(a-b)**2+a*b,(a+b)**2-a*b],
    "chart-parts":[a*b,a*10], "overlap-count":[a+b+2,a+5],
    "chance-complement":[a/(a+b),(b+2)/(a+b+2)], "pattern-cycle":[b,(a+1)*b],
    fare:[a,b+1],litres:[a*b,b*5],packing:[a+1,b],
    "sat-rates":[b,a*(b+3)],"sat-change":[b,a*100],"sat-conditional":[a/(a+b),a/(a+b)],
    "sat-growth":[4*a,8*a],"sat-similar":[2*b,9*a],"sat-right":[a/b,a*b],"sat-circle":[-a,2*b],
    "pair-product":[a,a+b],"pair-squares":[a*a+b*b,a*b],"plane-vector":[a+b,a-b],"plane-dot":[a*b-2,-a*b],
    "similar-shadows":[2*b,b*a],"circle-angle":[3*a+b,180-(a+b)],"sector-area":[a*b/3,a*a*b],
    "input-domain":[b,a-1],nested:[(a+b)**2,(2*a-1)*b],"inverse-map":[b,2*b],"sine-wave":[a+b,a],
    projection:[5*(a+b),12*(a+b)],"box-diagonal":[a*a+b*b+4,a],"space-point":[a+b,2*b-a],
    primitive:[a,4*a+b],integral:[a*b*b,(a+b)**2-a*a],"between-curves":[a*b,b*b],"exp-derivative":[a*b,-a*b],
    cylinder:[2*a*b,a*a*b],cone:[4*(a+b),a*a*b],"sphere-cut":[(a+b)**2-a*a,b]
  };
}
function seriesAnswers(){
  return Object.fromEntries(Object.keys(referenceSeries(2,3)).map(id=>[id,[
    referenceSeries(4,5)[id][0],referenceSeries(3,7)[id][1],
    referenceSeries(7,3)[id][0],referenceSeries(5,4)[id][1]]]));
}

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { emptyProgress, readProgress } = require("../src/lib/progress-data.ts");
const { topicProgress, revisionQueue } = require("../src/lib/learning.ts");
const { canAnswerIndependently, libraryStatus, problemMastery } = require("../src/lib/mastery.ts");
const { answerGuidance } = require("../src/lib/problem-guidance.ts");
const { mergeProgress, progressDigest, recoverProgress, ProgressConflict } = require("../src/lib/progress-merge.ts");
const { sampleCurve } = require("../src/lib/graph-math.ts");
const { isCorrectAnswer, parseNumericAnswer } = require("../src/lib/answers.ts");
const { emptyPreparation, examLessonProgress, examTrackTopics, examTracks, importGuestPreparation, readPreparation, sampleResult, samples, skipExamTopic, startedExamTracks, topicCheckResult, trackPractice, validGoal } = require("../src/lib/exams.ts");
const { examLessonPositionId, examTopicHref, examTopics } = require("../src/lib/exam-lessons.ts");
const { examReaderSteps, examReadingPosition } = require("../src/lib/exam-reading.ts");
const { examReadingNotes } = require("../src/lib/exam-reader-content.ts");

test("each exam warmup explains both wrong choices and keeps the interactive roots lesson", () => {
  const {examGuides} = require("../src/lib/exam-guides.ts");
  const {examScenes} = require("../src/lib/exam-scenes.ts");
  const topics = Object.values(examTopics).flat().filter(t => t.id !== "quadratic-equations");
  assert.deepEqual(Object.keys(examGuides).sort(),topics.map(t=>t.id).sort());
  for(const {id,track} of topics){
    const guide = examGuides[id], scene = examScenes[id];
    assert.ok(guide.task.length > 20,id);
    assert.equal(new Set(guide.steps).size,3,id);
    assert.equal(guide.steps.length,3,id);
    const wrong = scene.options.filter((_,i)=>i!==scene.correct);
    assert.deepEqual(Object.keys(guide.misses).sort(),wrong.sort(),id);
    assert.equal(new Set(Object.values(guide.misses)).size,2,id);
    if(track==="sat-math"){
      assert.match(guide.task,/[A-Za-z]{3}/,id);
      assert.match(guide.translation,/[а-я]/i,id);
    }
  }
});

test("plain-language targets apply only to guided practice, never the independent assessment", () => {
  const {practiceGoals} = require("../src/lib/exam-practice-goals.ts");
  const topics = Object.values(examTopics).flat();
  assert.deepEqual(Object.keys(practiceGoals).sort(),topics.flatMap(t=>t.practice.map(q=>q.id)).sort());
  for(const t of topics){
    for(const q of t.practice) assert.ok(practiceGoals[q.id].length > 25,q.id);
    for(const q of t.check) assert.equal(practiceGoals[q.id],undefined,q.id);
  }
});

test("generated Russian quantities respect endings and teens",()=>{
  const {quantity}=require("../src/lib/series/model.ts");
  const pages = n=>quantity(n,"страница","страницы","страниц");
  assert.deepEqual([2,11,14,21,34,100].map(pages),["2 страницы","11 страниц","14 страниц","21 страница","34 страницы","100 страниц"]);
});
const { activityHref, preparationStep } = require("../src/lib/preparation-flow.ts");
const { scratchpadKey, readScratchpadDrawing, maxInkPoints, maxPaperHeight, paperWidth, paperHeight } = require("../src/lib/scratchpad.ts");
const { drillQuestions, shuffleDrill } = require("../src/lib/exam-drill.ts");

test("the catalog lists each lesson once, keeps grade-nine reviews separate, and resumes the actual step",()=>{
  const {schoolCatalog,courseState}=require("../src/lib/school-catalog.ts");
  const {gradeNine}=require("../src/lib/lessons/grade9-map.ts");
  const {lessons}=require("../src/lib/content.ts");
  const p=emptyProgress();
  const all=schoolCatalog.map(c=>courseState(c,p));
  assert.deepEqual(all.map(c=>[c.chapters.length,c.total]),[[7,38],[4,11],[3,9],[1,2]]);
  assert.equal(new Set(all[0].chapters.map(ch=>ch.art)).size,7);
  const listed=all.flatMap(c=>c.chapters.flatMap(ch=>ch.lessons.map(l=>l.key)));
  const keys=lessons.map(l=>l.id).concat(gradeNine.flatMap(ch=>ch.lessons.map(l=>l.key)));
  assert.deepEqual(listed.sort(),keys.sort());
  assert.equal(new Set(listed).size,60);
  for(const course of schoolCatalog) {
    const data=emptyProgress();
    const state=courseState(course,data);
    assert.equal(state.active,0);
    assert.equal(state.resume,undefined);
    for(const [index,ch] of state.chapters.entries()){
      assert.ok(ch.lessons.length>0);
      const entry=ch.lessons.at(-1);
      data.lastLesson=entry.key;
      data.lessonPositions[entry.key]="theory-0";
      const current=courseState(course,data);
      assert.equal(current.active,index);
      assert.equal(current.resume.href,entry.href);
      data.completedLessons[entry.key]="2026-12-17";
      assert.notEqual(courseState(course,data).resume?.key,entry.key);
    }
  }
  const unit=gradeNine[0];
  for(const lesson of unit.lessons)p.completedLessons[lesson.key]="2026-12-17";
  p.lastLesson=unit.review.key;
  assert.equal(courseState(schoolCatalog[0],p).resume.href,unit.review.href);
  p.completedLessons[unit.review.key]="2026-12-17";
  const state=courseState(schoolCatalog[0],p);
  assert.equal(state.done,unit.lessons.length);
  assert.equal(state.active,1);
});

test("course counters use real chapter boundaries, locale and plural forms",()=>{
  const {courseSize,courseCount}=require("../src/lib/course-counts.ts");
  const {examProgram}=require("../src/lib/exam-program.ts");
  const sizes={"unt-profile":"7 глав · 14 уроков","unt-literacy":"6 глав · 14 уроков","sat-math":"7 глав · 14 уроков"};
  for(const [track,size] of Object.entries(sizes)){
    const {chapters,total}=examProgram(emptyPreparation(),track,{},"2026-12-17");
    assert.equal(total,chapters.reduce((sum,c)=>sum+c.items.length,0));
    assert.equal(courseSize(chapters.length,total),size);
  }
  assert.equal(courseSize(1,2),"1 глава · 2 урока");
  assert.equal(courseSize(4,11),"4 главы · 11 уроков");
  assert.equal(courseSize(1,14,"kk"),"1 тарау · 14 сабақ");
  assert.equal(courseSize(1,14,"en"),"1 chapter · 14 lessons");
  assert.equal(courseCount(21,"lesson"),"21 урок");
});

test("grade 9 combinatorics has 30 distinct exercises, valid formulas and a resumable chapter", () => {
  const katex = require("katex");
  const { countingLessons, countingReview } = require("../src/lib/lessons/counting.ts");
  const { countingTopics, countingKey, resumeCounting } = require("../src/lib/lessons/counting-map.ts");
  const expected = {
    rules: [5+3,3*2*4,6+4,3*5], permutations: [120,120,720,8*7],
    arrangements: [6*5,4*3*2,9*8,4*4*3], combinations: [35,28,36,28],
    constraints: [15*3,28-10,15,36-10], binomial: [6*9,-2*4,15,4*(-27)],
  };
  const all = [...countingReview];
  assert.deepEqual(countingReview.map(q => q.answer), [14,48,210,45,60,60]);
  assert.deepEqual(countingTopics.map(t => t.id), Object.keys(expected));
  for (const { id } of countingTopics) {
    const lesson = countingLessons[id];
    assert.ok(lesson.foundations && lesson.concept.length && lesson.deeper.length && lesson.takeaway);
    const tasks = [...lesson.examples.map(e => e.task), ...lesson.check];
    assert.deepEqual(tasks.map(q => q.answer), expected[id]);
    all.push(...tasks);
  }
  assert.equal(new Set(all.map(q => q.id)).size, 30);
  for (const question of all) {
    assert.ok(question.solution.length && question.hints.length === 2 && question.retry);
    assert.ok(isCorrectAnswer(String(question.answer), question.answer));
    assert.ok(!isCorrectAnswer("", question.answer));
  }
  JSON.stringify([countingLessons, countingReview], (key, value) => {
    if (key === "formula" && value) katex.renderToString(value, { throwOnError: true, trust: false });
    return value;
  });
  const data = emptyProgress();
  const date = "2026-12-13";
  assert.equal(resumeCounting("probability", {}), undefined);
  data.lastLesson = countingKey("rules");
  data.lessonPositions[data.lastLesson] = "apply";
  data.completedLessons.probability = date;
  const saved = readProgress(JSON.stringify(data));
  assert.equal(saved.lessonPositions[data.lastLesson], "apply");
  assert.equal(saved.completedLessons.probability, date);
  for (const { id } of countingTopics) {
    assert.equal(resumeCounting(saved.lastLesson, saved.completedLessons).href, "/learn/combinatorics/" + id);
    saved.completedLessons[countingKey(id)] = date;
  }
  assert.equal(resumeCounting(saved.lastLesson, saved.completedLessons).href, "/learn/combinatorics/review");
  saved.completedLessons[countingKey("review")] = date;
  assert.equal(resumeCounting(saved.lastLesson, saved.completedLessons), undefined);
});

test("all five grade nine chapters preserve lesson keys, links and review progress", () => {
  const { gradeNine, chapterState, schoolResume } = require("../src/lib/lessons/grade9-map.ts");
  const { progressionModule, progressionProgressId } = require("../src/lib/lessons/progression-chapter.ts");
  const { countingTopics, countingKey } = require("../src/lib/lessons/counting-map.ts");
  assert.deepEqual(gradeNine.map(u => u.lessons.length), [6,6,7,8,4]);
  assert.deepEqual(gradeNine[1].lessons.map(l => l.key), countingTopics.map(t => countingKey(t.id)));
  assert.deepEqual(gradeNine[2].lessons.map(l => [l.key, l.title]), progressionModule.map(t => [progressionProgressId(t.id),t.title]));
  const links = gradeNine.flatMap(u => [...u.lessons,u.review]);
  assert.equal(new Set(links.map(l => l.key)).size, 36);
  assert.equal(new Set(links.map(l => l.href)).size, 36);
  const data = emptyProgress();
  data.lastLesson = "quadratic";
  assert.equal(schoolResume(data), undefined);
  for (const unit of gradeNine) {
    assert.equal(chapterState(unit,data).started, false);
    for (const lesson of [...unit.lessons, unit.review]) {
      data.lastLesson = lesson.key;
      assert.equal(schoolResume(data).href, lesson.href);
      data.completedLessons[lesson.key] = "2026-12-13";
    }
    assert.ok(chapterState(unit, data).finished);
    assert.equal(schoolResume(data), undefined);
  }
  const unit = gradeNine[0];
  delete data.completedLessons[unit.lessons[3].key];
  data.lastLesson = unit.review.key;
  assert.equal(schoolResume(readProgress(JSON.stringify(data))).key, unit.lessons[3].key);
});

test("each senior lesson has three visual steps, targeted corrections and two independently checked exercises",()=>{
  const {seniorLesson}=require("../src/lib/lessons/senior.ts");
  const {schoolCatalog}=require("../src/lib/school-catalog.ts");
  const {schoolScenes}=require("../src/lib/school-scenes.ts");
  const reference={
    quadratic:[Math.min(2,7),20/4],sequences:[8+4*3,4+7+10+13],logarithms:[-2,3**2-2],
    trigonometry:[-4/5,3/-4],derivative:[4**2-8*4+19,2*4-6],probability:[1-1/4,2/4*1/3],
    "input-domain":[12/3,9-1],nested:[(3+2)**2,3*5-4],"inverse-map":[(20-2)/3,28/4+2],
    "sine-wave":[3+5,4/2],projection:[Math.hypot(6,8),Math.sqrt(13**2-12**2)],
    "box-diagonal":[4+9+36,100-36-16],"space-point":[(9-3)/2,2*2-7],
    primitive:[8/2,2*4+3],integral:[4*(7-2),25-4],"between-curves":[(4-1)*(5-1),6*3/2],
    "exp-derivative":[2*3,-2*3],cylinder:[2*3*4,3**2*5],cone:[Math.sqrt(169-25),4**2*6/3],
    "sphere-cut":[100-36,Math.sqrt(169-25)]
  };
  const ids=schoolCatalog.slice(1,3).flatMap(c=>c.chapters.flatMap(ch=>ch.lessons.map(l=>l.key)));
  assert.deepEqual([...ids].sort(),Object.keys(reference).sort());
  for(const id of ids){
    const {intro,practice}=seniorLesson(id);
    assert.equal(intro.slides.length,3);
    assert.equal(new Set(intro.slides.map(s=>s[1])).size,3);
    assert.equal(intro.examples.length,2);
    const scene=schoolScenes[id==="sequences"?"legacy-sequences":id];
    const distractors=scene.options.filter((_,i)=>i!==scene.correct);
    assert.deepEqual(Object.keys(intro.misses).sort(),distractors.sort(),id);
    assert.equal(new Set(Object.values(intro.misses)).size,2);
    assert.deepEqual(practice.map(p=>p.answer),reference[id],id);
    for(const p of practice){
      assert.ok(p.meaning && p.hints.length===2 && p.solution.length===3);
      assert.ok(Object.keys(p.feedback).length>0);
      for(const wrong of Object.keys(p.feedback))assert.ok(!isCorrectAnswer(wrong,p.answer));
    }
  }
  assert.equal(seniorLesson("pair-product"),undefined);
  assert.equal(seniorLesson("remainders"),undefined);
  assert.ok(isCorrectAnswer("1/6",seniorLesson("probability").practice[1].answer));
});

test("every grade nine introduction has a specific correction for every distractor and help for every exercise", () => {
  const {guides} = require("../src/lib/lessons/nine-guides.ts");
  const {schoolCatalog} = require("../src/lib/school-catalog.ts");
  const {schoolScenes} = require("../src/lib/school-scenes.ts");
  const {nine} = require("../src/lib/series/nine.ts");
  const course = schoolCatalog.find(c=>c.track==="9 класс");
  const ids = course.chapters.flatMap(c=>c.lessons.map(l=>l.href.split("/").at(-1)));
  assert.equal(ids.length,38);
  assert.deepEqual([...Object.keys(guides),"regions"].sort(),ids.sort());
  for(const [id,guide] of Object.entries(guides)){
    const scene = schoolScenes[id];
    assert.ok(guide.question.includes("?"),id);
    assert.equal(new Set(guide.narration).size,3,id);
    assert.ok(guide.anotherWay.length>30,id);
    const distractors=scene.options.filter((_,i)=>i!==scene.correct);
    assert.deepEqual(Object.keys(guide.misses).sort(),distractors.sort(),id);
    assert.equal(new Set(Object.values(guide.misses)).size,2,id);
    assert.equal(guide.meanings.length,id==="arithmetic-term"?5:nine.some(u=>u.id===id)?2:4,id);
    assert.ok(guide.meanings.every(s=>s.length>=24),id);
  }
});

test("grade nine guided exercises have independent answers and differ from the examples", () => {
  const katex = require("katex");
  const {guidedSeries} = require("../src/lib/lessons/nine-series.ts");
  const {nine} = require("../src/lib/series/nine.ts");
  const first = referenceSeries(5,7), second = referenceSeries(6,5);
  for(const unit of nine){
    const {practice} = guidedSeries(unit.id);
    assert.deepEqual(practice.map(q=>q.answer),[first[unit.id][0],second[unit.id][1]],unit.id);
    const seen = [unit.direct(6,7),unit.transfer(8,4)].map(q=>q.given);
    for(const q of practice){
      assert.ok(!seen.includes(q.formula),unit.id);
      assert.ok(q.meaning && q.hints.length===2);
      for(const value of [q.formula,...q.solution.map(s=>s.formula)]) katex.renderToString(value,{throwOnError:true,trust:false});
    }
  }
  assert.equal(guidedSeries("cylinder"),undefined);
});

test("inequality pictures distinguish side and equality, including boundary points", () => {
  const {describeRegion,integerHeights} = require("../src/lib/lessons/regions.ts");
  for (const [sign, compare] of [[">",(a,b)=>a>b],["≥",(a,b)=>a>=b],["<",(a,b)=>a<b],["≤",(a,b)=>a<=b]]) {
    const graph = describeRegion(sign);
    for (const x of [-2,-1.5,0,1,2]) for (const y of [x*x-.1,x*x,x*x+.1]) {
      assert.equal(y===x*x ? graph.inclusive : graph.above === (y>x*x), compare(y,x*x));
    }
    assert.equal(graph.line, compare(4,4) ? "сплошная" : "пунктирная");
    assert.equal(graph.side, compare(5,4) ? "выше" : "ниже");
  }
  assert.deepEqual(integerHeights(3,5,true), [-4,-3,-2,-1,0,1,2,3,4]);
  assert.deepEqual(integerHeights(3,5,false), [-3,-2,-1,0,1,2,3]);
  assert.deepEqual(integerHeights(-5,5,true), [0]);
  assert.deepEqual(integerHeights(5,5,false), []);
});

test("grade 9 regions keeps the lesson key, explains the answer type and handles common errors", () => {
  const {topics} = require("../src/lib/lessons/grade9-systems.ts");
  const {schoolScenes} = require("../src/lib/school-scenes.ts");
  const {identify} = require("../src/lib/lessons/grade9-tools.ts");
  const {unitKey} = require("../src/lib/lessons/grade9-map.ts");
  const key = unitKey("systems","regions");
  const lesson = identify(key,topics.regions);
  const scene = schoolScenes.regions;
  assert.equal(scene.options[scene.correct], "(3; 10)");
  const [first,second] = lesson.examples.map(item=>item.task);
  assert.match(first.feedback[7], /границ/);
  assert.match(second.feedback[4], /ноль/);
  const integers = Array.from({length:41},(_,i)=>i-20);
  const expected = [integers.find(y=>y>3**2-2), integers.filter(y=>2**2+y*y<13).length,
    Math.max(...integers.filter(y=>y<=12-(-3)**2)),integers.filter(y=>y*y<=4).length];
  [first, second, ...lesson.check].forEach((item,i) => {
    assert.ok(item.meaning?.length);
    assert.equal(item.answer, expected[i]);
  });
  for (const step of ["idea","boundary","example","apply","check","recap"]) {
    const progress = emptyProgress();
    progress.lessonPositions[key] = step;
    progress.completedLessons[key] = "2026-12-17";
    const saved = readProgress(JSON.stringify(progress));
    assert.equal(saved.lessonPositions["school-9-systems-regions"], step);
    assert.ok(saved.completedLessons[key]);
  }
});

test("grade nine systems, trigonometry and probability have complete lessons and 84 checked answers", () => {
  const katex = require("katex");
  const { units, unitKey } = require("../src/lib/lessons/grade9-map.ts");
  const { questions, identify } = require("../src/lib/lessons/grade9-tools.ts");
  const expected = {
    systems: [[11,-3,13,1],[4,0,2,-7],[3,4,2,4],[8,5,2,6],[8,5,3,5],[4,3,3,3],[5,-5,8,7]],
    angles: [[150,15/6,1/4,14],[-1,-4/3,1/2,1],[-1,1/2,180,2],[-4/5,3,3/4,1/5],
      [-1/2,-1/2,-1,1/2],[1/2,1/2,1/2,-1/3],[1,4/5,24/25,-1/2],[0,1,1/2,1],[60,-12/13,3/4,2]],
    chance: [[3,2,4,0],[3/8,12/30,3/6,3/4],[32,28/40,66/120,60],[5/20,4/36,3/15,16/20],[9,4/36,64/80,64/100]],
  };
  const all = [];
  for (const unit of units) {
    const { topics, review } = require("../src/lib/lessons/grade9-" + unit.id + ".ts");
    assert.deepEqual(Object.keys(topics), unit.topics.map(t => t.id));
    const sets = unit.topics.map(t => {
      const l = identify(unitKey(unit.id, t.id), topics[t.id]);
      assert.ok(l.concept.length >= 2 && l.deeper.length && l.foundations && l.takeaway);
      assert.ok(l.examples.length === 2 && l.examples.every(e => e.steps.length >= 2));
      return [...l.examples.map(e => e.task), ...l.check];
    });
    sets.push(questions(unitKey(unit.id, "review"), review));
    assert.deepEqual(sets.map(set => set.map(t => t.answer)), expected[unit.id]);
    all.push(...sets.flat());
    JSON.stringify(topics, (key, v) => {
      if (key === "formula" && v) katex.renderToString(v, { throwOnError: true, trust: false });
      return v;
    });
  }
  assert.equal(new Set(all.map(t => t.id)).size, 84);
  assert.equal(new Set(all.map(t => t.prompt)).size, 84);
  for (const item of all) {
    assert.ok(item.solution.length >= 2 && item.hints.length === 2 && item.retry);
    assert.ok(isCorrectAnswer(String(item.answer).replace(".", ","), item.answer));
    assert.ok(!isCorrectAnswer("1/0", item.answer));
    assert.ok(!Object.hasOwn(item.feedback, item.answer));
  }
});

test("exam chapters keep deep links, separate skips and prioritise a due review", () => {
  const { examProgram } = require("../src/lib/exam-program.ts");
  const day = "2026-12-13";
  for (const [track, topics] of Object.entries(examTopics)) {
    const exam = emptyPreparation();
    const route = examProgram(exam, track, {}, day);
    const flat = route.chapters.flatMap(c => c.items);
    assert.deepEqual(flat.map(i => i.entry.topic.id), topics.map(t => t.id));
    assert.equal(flat.length, route.total);
    assert.equal(route.active, topics[0].id);
    assert.equal(route.completed, 0);
    assert.ok(route.chapters.every(c => c.items.length && c.title.length === 3 && c.title.every(Boolean)));
    assert.equal(examProgram(exam, track, { [examLessonPositionId(topics[2])]: "theory" }, day).active, topics[2].id);
    const skipped = skipExamTopic(exam, topics[0], topics[0].quickCheck.map(q => String(q.answer)));
    const moved = examProgram(skipped, track, {}, day);
    assert.equal(moved.active, topics[1].id);
    assert.equal(moved.completed, 0);
    assert.ok(moved.chapters[0].items[0].entry.skipped);
    for (const t of topics) for (const q of [...t.practice,...t.check]) exam.answers[q.id] = String(q.answer);
    const finished = examProgram(exam, track, {}, day);
    assert.equal(finished.completed, topics.length);
    assert.equal(finished.active, undefined);
    {
      exam.answers[topics[0].check[0].id] = "999999";
      const repair = examProgram(exam, track, {}, day);
      assert.ok(repair.due.ready);
      assert.equal(repair.active, topics[0].id);
    }
  }
});

test("an account link preserves the lesson and rejects unrelated destinations", () => {
  const { accountEntry, studyDestination } = require("../src/lib/study-entry.ts");
  const lesson = "/preparation/unt-literacy/study/?from=friend#lesson";
  const entry = new URL(accountEntry(lesson, true), "https://ornek.invalid");
  assert.equal(entry.pathname, "/account");
  assert.equal(entry.searchParams.get("mode"), "register");
  assert.equal(studyDestination(entry.searchParams.get("next")), lesson);
  for (const invalid of [null, "/account", "/api/progress", "//example.org", "https://example.org/learn"]) {
    assert.equal(studyDestination(invalid), null);
  }
});

test("the intro recognizes previous study, including a saved review, but ignores language preferences alone", () => {
  const { hasStudyData } = require("../src/lib/progress-data.ts");
  const saved = emptyProgress();
  saved.workspaceLocale = "en";
  assert.equal(hasStudyData(saved), false);
  saved.examPreparation.followup = { item: { answer: "12", date: "2026-12-01" } };
  assert.equal(hasStudyData(saved), true);
});

test("exam drill filters by track and topic without exposing lesson checks", () => {
  const all = Object.keys(examTopics).flatMap(track => {
    const topics = examTopics[track];
    const mixed = drillQuestions(track);
    const practiceIds = topics.flatMap(topic => topic.practice.map(question => question.id));
    const sampleIds = samples.filter(sample => sample.track === track).map(sample => sample.id);
    assert.deepEqual(mixed.map(item => item.question.id).sort(), [...practiceIds, ...sampleIds].sort());
    for (const topic of topics) {
      const filtered = drillQuestions(track, topic.id);
      assert.ok(filtered.length > 0);
      assert.ok(filtered.every(item => item.topicId === topic.id));
    }
    assert.deepEqual(drillQuestions(track, "missing-topic"), []);
    return mixed;
  });
  assert.equal(new Set(all.map(item => item.question.id)).size, all.length);
});

test("each drill round uses every question once and avoids an immediate repeat", () => {
  const pool = drillQuestions("sat-math");
  const original = pool.slice();
  const first = shuffleDrill(pool, undefined, () => 0);
  const second = shuffleDrill(pool, first[0].question.id, () => 0);
  assert.deepEqual(pool, original);
  assert.deepEqual(new Set(first), new Set(pool));
  assert.deepEqual(new Set(second), new Set(pool));
  assert.notEqual(second[0], first[0]);
  assert.deepEqual(shuffleDrill(pool.slice(0, 1), pool[0].question.id), pool.slice(0, 1));
});

test("scratchpads keep question and account boundaries and restore bounded ink", () => {
  const ids = [
    scratchpadKey(undefined, "school:quadratic", "round-1"),
    scratchpadKey(undefined, "exam:quadratic", "round-1"),
    scratchpadKey("guest", "school:quadratic", "round-1"),
    scratchpadKey("another", "school:quadratic", "round-1"),
    scratchpadKey("another:school", "quadratic", "round-1"),
  ];
  ids.push(scratchpadKey(undefined, "school:quadratic", "round-2"));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids[0], scratchpadKey(undefined, "school:quadratic", "round-1"));
  const strokes = [
    { tool: "pen", points: [[0, 0], [paperWidth, paperHeight]] },
    { tool: "eraser", points: [[1, 1]] },
  ];
  const empty = { height: paperHeight, strokes: [] };
  assert.deepEqual(readScratchpadDrawing(JSON.stringify(strokes)), { height: paperHeight, strokes });
  assert.deepEqual(readScratchpadDrawing(null), empty);
  assert.deepEqual(readScratchpadDrawing("{"), empty);
  assert.deepEqual(readScratchpadDrawing('[{"tool":"pen","points":[[-1,0]]}]'), empty);
  assert.deepEqual(readScratchpadDrawing('[{"tool":"pen","points":[[null,0]]}]'), empty);
  assert.deepEqual(readScratchpadDrawing(JSON.stringify([{ tool: "pen", points: Array(maxInkPoints + 1).fill([1, 1]) }])), empty);

  const extended = { height: paperHeight * 2, strokes: [...strokes, { tool: "pen", points: [[100, paperHeight + 1]] }] };
  assert.deepEqual(readScratchpadDrawing(JSON.stringify(extended)), extended);
  assert.deepEqual(readScratchpadDrawing(JSON.stringify({ ...extended, height: paperHeight })), empty);
  assert.deepEqual(readScratchpadDrawing(JSON.stringify({ ...extended, height: maxPaperHeight + paperHeight })), empty);
});

test("exam reading resumes per topic, including when no answer has been submitted yet", () => {
  const progress = emptyProgress();
  const topic = examTopics["sat-math"][1];
  progress.lessonPositions[examLessonPositionId(topic)] = "example";
  const restored = readProgress(JSON.stringify(progress));
  const status = examLessonProgress(restored.examPreparation, topic);
  const standard = examReaderSteps("standard");
  assert.deepEqual(startedExamTracks(restored.examPreparation, restored.lessonPositions), ["sat-math"]);
  assert.equal(activityHref(preparationStep(restored, "sat-math", "2026-12-02")), examTopicHref(topic));
  assert.deepEqual(examReadingPosition(topic, standard, status, restored.lessonPositions[examLessonPositionId(topic)]),
    { step: "example", question: 0 });
  assert.deepEqual(examReadingPosition(topic, standard, status, "deeper"), { step: "example", question: 0 });
  assert.deepEqual(examReadingPosition(topic, standard, status, "basics"), { step: "theory", question: 0 });
  assert.deepEqual(examReadingPosition(topic, standard, status, "check:" + topic.check[0].id), { step: "idea", question: 0 });
  assert.deepEqual(examReadingPosition(topic, standard, status, "practice:" + topic.practice[1].id),
    { step: "practice", question: 1 });
  assert.ok(examReaderSteps("foundations").includes("basics"));
  assert.ok(examReaderSteps("advanced").includes("deeper"));
});

test("Today discovers independent exam tracks from their goals and answers in old and new saves", () => {
  const progress = emptyProgress();
  const date = "2026-11-30";
  const sat = { target: 700, weeks: 12, weeklyMinutes: 120, start: date, language: "en" };
  progress.examPreparation.goals["sat-math"] = sat;
  progress.examPreparation.active = "sat-math";
  progress.examPreparation.answers["unt-quadratic-1-v1"] = "9";
  const restored = readProgress(JSON.stringify(progress));
  assert.deepEqual(startedExamTracks(restored.examPreparation), ["sat-math", "unt-profile"]);
  assert.equal(trackPractice(restored.examPreparation, "sat-math").checked.length, 0);
  assert.equal(trackPractice(restored.examPreparation, "unt-profile").checked.length, 1);
  assert.equal(activityHref(preparationStep(restored, "sat-math", date)), "/preparation/sat-math/study");
  assert.equal(activityHref(preparationStep(restored, "unt-literacy", date)), "/preparation/unt-literacy/study");
  restored.examPreparation.active = null;
  restored.examPreparation.goals["unt-literacy"] = { ...sat, target: 9, language: "kk" };
  assert.deepEqual(startedExamTracks(readProgress(JSON.stringify(restored)).examPreparation), ["sat-math", "unt-profile", "unt-literacy"]);
});

test("Today teaches the exam topic before recommending standalone tasks or school lessons", () => {
  const p = emptyProgress();
  const today = "2026-11-30";
  assert.equal(activityHref(preparationStep(p, "unt-profile", today)), "/preparation/unt-profile/study");
  for (const [index, topic] of examTopics["unt-profile"].entries()) {
    for (const question of [...topic.practice, ...topic.check]) {
      p.examPreparation.answers[question.id] = String(question.answer);
    }
    if (index === 0) assert.equal(activityHref(preparationStep(p, "unt-profile", today)), "/preparation/unt-profile/study/quadratic-inequalities");
  }
  assert.equal(activityHref(preparationStep(p, "unt-profile", today)), "/demo?track=unt-profile&question=unt-quadratic-1-v1");
  p.examPreparation.answers["unt-quadratic-1-v1"] = "9";
  assert.equal(activityHref(preparationStep(p, "unt-profile", today)), "/learn/quadratic");
  p.lastLesson = "derivative";
  assert.equal(activityHref(preparationStep(p, "unt-profile", today)), "/learn/derivative");
  p.completedLessons.derivative = today;
  assert.equal(activityHref(preparationStep(p, "unt-profile", today)), "/learn/quadratic");
  p.examPreparation.answers["unt-percent-1-v1"] = "12 000";
  assert.equal(activityHref(preparationStep(p, "unt-literacy", today)), "/preparation/unt-literacy/study");
});

test("linked study plans keep legacy tasks and ignore other exams when choosing the next activity", () => {
  const p = emptyProgress();
  const today = "2026-11-30";
  const base = { title: "Math", date: today, minutes: 20, category: "Практика", done: false };
  const activity = { kind: "sample", id: "sat-systems-1-v1" };
  p.tasks = [{ ...base, id: "old" }, { ...base, id: "linked", activity }];
  const restored = readProgress(JSON.stringify(p));
  assert.deepEqual(restored.tasks, p.tasks);
  assert.deepEqual(preparationStep(restored, "sat-math", today), activity);
  assert.equal(activityHref(preparationStep(restored, "unt-profile", today)), "/preparation/unt-profile/study");
  restored.tasks[1].done = true;
  assert.equal(activityHref(preparationStep(restored, "sat-math", today)), "/preparation/sat-math/study");
  assert.equal(activityHref({ kind: "lesson", id: "retired-topic" }), undefined);
});

test("exam sessions separate guided answers from independent results and survive reload and merge", () => {
  const base = emptyProgress();
  const local = structuredClone(base);
  const remote = structuredClone(base);
  const [sat] = examTopics["sat-math"];
  const [literacy] = examTopics["unt-literacy"];
  local.examPreparation.answers[sat.practice[0].id] = "24";
  remote.examPreparation.answers[literacy.practice[0].id] = "13500";
  const { examPreparation: exam } = mergeProgress(base, local, remote);
  assert.deepEqual(startedExamTracks(exam), ["sat-math", "unt-literacy"]);
  assert.deepEqual(examLessonProgress(exam, sat), {
    firstPractice: 1, firstCheck: 0, answered: 1, total: 5, complete: false, correctChecks: 0, answeredChecks: 0,
  });
  for (const item of sat.practice.slice(1)) exam.answers[item.id] = String(item.answer);
  exam.answers[sat.check[0].id] = "10/2";
  exam.answers[sat.check[1].id] = "2";
  const saved = readProgress(JSON.stringify({ ...base, examPreparation: exam })).examPreparation;
  assert.equal(examLessonProgress(saved, sat).complete, true);
  assert.equal(examLessonProgress(saved, sat).correctChecks, 1);
  assert.equal(examLessonProgress(saved, sat).answeredChecks, 2);
  assert.equal(trackPractice(saved, "sat-math").checked.length, 0);
  assert.equal(examLessonProgress(saved, examTopics["unt-profile"][0]).answered, 0);
  assert.equal(examLessonProgress(saved, literacy).answered, 1);
});

test("every lesson can be opened, while a skip requires correct answers and updates only its own track", () => {
  const base = emptyProgress();
  const exam = base.examPreparation;
  const [linear, systems] = examTopics["sat-math"];
  const [quadratic] = examTopics["unt-profile"];
  assert.equal(examTrackTopics(exam, "sat-math")[1].topic, systems);
  assert.equal(examTrackTopics(skipExamTopic(exam, systems, ["5", "4"]), "sat-math")[1].skipped, true);
  assert.equal(topicCheckResult(linear, ["8", "3/0"]), null);
  assert.equal(topicCheckResult(linear, ["8", "4"]), 1);
  assert.equal(topicCheckResult(linear, ["8", "5"]), 2);
  assert.equal(skipExamTopic(exam, linear, ["8", "4"]), exam);
  assert.equal(examTrackTopics(exam, "sat-math")[0].skipped, false);
  const confirmed = skipExamTopic(exam, linear, ["16/2", "5"]);
  const restored = readProgress(JSON.stringify({ ...base, examPreparation: confirmed }));
  const restoredTopics = examTrackTopics(restored.examPreparation, "sat-math");
  assert.equal(restoredTopics[0].skipped, true);
  assert.equal(restoredTopics[0].status.complete, false);
  assert.equal(restoredTopics[0].status.answeredChecks, 0);
  assert.equal(restoredTopics[1].skipped, false);
  assert.equal(examTrackTopics(restored.examPreparation, "unt-profile")[0].skipped, false);
  assert.equal(activityHref(preparationStep(restored, "sat-math", "2026-11-30")), "/preparation/sat-math/study/linear-systems");
  assert.equal(activityHref({ kind: "exam-lesson", id: "sat-math" }), "/preparation/sat-math/study");
  assert.deepEqual(importGuestPreparation(exam, restored.examPreparation), restored.examPreparation);
  assert.throws(() => readPreparation({ ...confirmed, skippedTopics: { "linear-equations": ["8", "4"] } }));
  const otherExam = { ...base, examPreparation: skipExamTopic(exam, quadratic, ["2", "4/3"]) };
  const merged = mergeProgress(base, restored, otherExam);
  assert.deepEqual(startedExamTracks(merged.examPreparation), ["sat-math", "unt-profile"]);
});

test("exam study content has distinct practice and check questions with valid formulas and answers", () => {
  const katex = require("katex");
  const expected = {
    "linear-equations": [8, 4, 5, 5, 3], "quadratic-equations": [2, -5, 7/2, 11/3, -1/2],
    percentages: [13500, 13000, 17600, 15000, 22500], "linear-systems": [6, 4, 5, 3],
    "quadratic-inequalities": [2, 0, 6, 3], proportions: [2100, 60, 15, 120],
    "linear-functions": [2, -3], "quadratic-vertex": [-2, 9], "arithmetic-mean": [12, 9],
    "sequence-term": [29,-3,20,19], "sequence-sum": [100,77,28,236],
    "median-range": [7,8,22,5], "frequency-tables": [11,23,18,55],
    "linear-models": [38,54,18,35], "linear-inequalities": [17,4,22,19],
    "geometric-term": [16,18,3,-27], "geometric-sum": [13,18,-5,600],
    "boundary-length": [18,18,19,81], "area-scale": [12,15,36,52],
    "sat-factors": [5,4,7,3], "sat-vertex": [7,-18,4,1],
    ...seriesAnswers(),
  };
  const ids = new Set(samples.map(item => item.id));
  for (const lesson of Object.values(examTopics).flat()) {
    const notes = examReadingNotes[lesson.id];
    assert.equal(notes.theoryTitles.length, lesson.theory.length, lesson.id);
    assert.equal(notes.exampleTitles.length, lesson.example.steps.length, lesson.id);
    for (const copy of [notes.idea, notes.takeaway, notes.foundation.text, notes.deeper.text, notes.mistake.text,
      ...notes.theoryTitles, ...notes.exampleTitles]) {
      assert.equal(copy.length, 3, lesson.id);
      assert.ok(copy.every(Boolean), lesson.id);
    }
    const all = [...lesson.practice, ...lesson.check];
    assert.deepEqual(all.map(({ answer }) => answer), expected[lesson.id]);
    assert.ok(examTracks[lesson.track].domains.some(domain => domain.id === lesson.domain));
    assert.equal(topicCheckResult(lesson, lesson.quickCheck.map(item => String(item.answer))), 2);
    assert.ok(lesson.example.steps.length > 1);
    assert.ok(lesson.practice.every(item => item.hint?.length === 3));
    assert.ok(lesson.check.every(item => !item.hint));
    for (const item of all) {
      assert.ok(!ids.has(item.id));
      ids.add(item.id);
      assert.ok(item.prompt.every(Boolean));
      assert.ok(item.steps.length >= 2);
      assert.equal(sampleResult(item, String(item.answer)), true);
    }
    const formulas = [lesson.example.formula, ...lesson.quickCheck.map(x => x.formula), ...lesson.theory.map(x => x.formula), ...lesson.example.steps.map(x => x.formula),
      notes.foundation.formula, notes.deeper.formula, notes.mistake.formula,
      ...all.flatMap(item => [item.formula, ...item.steps.map(step => step.formula)])].filter(Boolean);
    for (const formula of formulas) assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true }));
  }
});

test("exam goals have independent score ranges and validate track language", () => {
  const examGoal = { target: 700, weeks: 12, weeklyMinutes: 120, start: "2026-11-29", language: "en" };
  assert.equal(validGoal("sat-math", examGoal), true);
  assert.equal(validGoal("sat-math", { ...examGoal, target: 705 }), false);
  assert.equal(validGoal("sat-math", { ...examGoal, language: "ru" }), false);
  assert.equal(validGoal("sat-math", { ...examGoal, weeks: 0 }), false);
  assert.equal(validGoal("sat-math", { ...examGoal, start: "2026-02-29" }), false);
  assert.equal(validGoal("unt-profile", { ...examGoal, target: 50, language: "kk" }), true);
  assert.equal(validGoal("unt-literacy", { ...examGoal, target: 50, language: "kk" }), false);
  assert.equal(validGoal("unt-literacy", { ...examGoal, target: null, language: "ru" }), true);
});

test("exam samples use existing school references and accept only supported answer formats", () => {
  const { lessons } = require("../src/lib/content.ts");
  for (const [trackId, track] of Object.entries(examTracks)) {
    for (const domain of track.domains) {
      if (domain.schoolLessonId) assert.ok(lessons.some(lesson => lesson.id === domain.schoolLessonId));
    }
    const questions = samples.filter(sample => sample.track === trackId);
    assert.ok(questions.length >= 1);
    for (const sample of questions) {
      assert.ok(track.domains.some(domain => domain.skills.includes(sample.skill)));
      assert.ok(track.languages.every(language => Boolean(sample.prompt[language])));
      assert.ok(sample.worked.every(Boolean));
      assert.ok(sampleResult(sample, sample.options?.find(option => Number(option.replaceAll(" ", "")) === sample.answer) ?? String(sample.answer)));
      assert.equal(sampleResult(sample, ""), null);
    }
  }
  const systems = samples.find(sample => sample.id === "sat-systems-1-v1");
  assert.equal(sampleResult(systems, "6 / 2"), true);
  assert.equal(sampleResult(systems, "30"), false);
  assert.equal(sampleResult(systems, "3 0"), null);
  assert.equal(sampleResult(systems, "3/0"), null);
  const square = samples.find(sample => sample.id === "unt-quadratic-1-v1");
  assert.equal(sampleResult(square, "7"), false);
  assert.equal(sampleResult(square, "3²"), null);
});

test("guest import keeps account goals and answers, preserves legacy data and is idempotent", () => {
  const original = emptyProgress();
  delete original.examPreparation;
  original.completedLessons.quadratic = "2026-11-23";
  const account = readProgress(JSON.stringify(original));
  assert.equal(account.completedLessons.quadratic, "2026-11-23");
  assert.deepEqual(account.examPreparation, emptyPreparation());
  const satGoal = { target: 700, weeks: 12, weeklyMinutes: 120, start: "2026-11-29", language: "en" };
  const profileGoal = { ...satGoal, target: 40, language: "kk" };
  account.examPreparation = {
    version: 1, active: "sat-math", goals: { "sat-math": satGoal }, answers: { "sat-linear-1-v1": "7" },
  };
  const guest = {
    version: 1, active: "unt-profile", goals: { "sat-math": { ...satGoal, target: 720 }, "unt-profile": profileGoal },
    answers: { "sat-linear-1-v1": "6", "unt-quadratic-1-v1": "9" },
  };
  const merged = importGuestPreparation(account.examPreparation, guest);
  assert.deepEqual(merged, {
    version: 1, active: "sat-math", goals: { "sat-math": satGoal, "unt-profile": profileGoal },
    answers: { "sat-linear-1-v1": "7", "unt-quadratic-1-v1": "9" },
  });
  assert.deepEqual(importGuestPreparation(merged, guest), merged);
  assert.deepEqual(importGuestPreparation(emptyPreparation(), guest), guest);
  assert.deepEqual(readProgress(JSON.stringify({ ...account, examPreparation: merged })).examPreparation, merged);
});

test("concurrent exam changes merge across different goals and report overlapping edits", () => {
  const base = emptyProgress();
  const local = copy(base);
  const remote = copy(base);
  const satGoal = { target: 700, weeks: 12, weeklyMinutes: 120, start: "2026-11-29", language: "en" };
  local.examPreparation = { version: 1, active: "sat-math", goals: { "sat-math": satGoal }, answers: { "sat-linear-1-v1": "7" } };
  remote.examPreparation.answers["unt-quadratic-1-v1"] = "9";
  assert.deepEqual(mergeProgress(base, local, remote).examPreparation.answers, { "sat-linear-1-v1": "7", "unt-quadratic-1-v1": "9" });
  remote.examPreparation.answers["sat-linear-1-v1"] = "6";
  assert.throws(() => mergeProgress(base, local, remote), ProgressConflict);
  assert.equal(mergeProgress(base, local, remote, "local").examPreparation.answers["sat-linear-1-v1"], "7");
  assert.throws(() => readProgress(JSON.stringify({ ...base, examPreparation: { ...base.examPreparation, active: "sat-math" } })));
});

const copy = p => structuredClone(p);
let serial = 0;
function attempt(p, id, date, patch = {}) {
  p.attempts.push({ id: String(++serial), problemId: id, date, correct: true, answer: "3", hintsUsed: 0, solutionViewed: false, independent: true, ...patch });
}

test("mastery requires independent answers on different days; a new error removes retention", () => {
  const p = emptyProgress();
  p.completedLessons.quadratic = "2026-11-20";
  for (const id of ["quadratic-roots", "quadratic-double"]) {
    attempt(p, id, "2026-11-20");
    attempt(p, id, "2026-11-20");
  }
  assert.equal(topicProgress(p, "quadratic", "2026-11-20").state, "practiced");
  assert.equal(topicProgress(p, "quadratic", "2026-11-20").mastered, false);
  for (const id of ["quadratic-roots", "quadratic-double"]) attempt(p, id, "2026-11-21");
  assert.equal(topicProgress(p, "quadratic", "2026-11-21").mastered, true);
  attempt(p, "quadratic-double", "2026-11-21", { correct: false, independent: false });
  assert.equal(topicProgress(p, "quadratic", "2026-11-21").mastered, false);
  assert.equal(topicProgress(p, "quadratic", "2026-11-21").count, 1);
  attempt(p, "quadratic-double", "2026-11-22");
  assert.equal(problemMastery(p, "quadratic-double", "2026-11-22").retained, false);
  attempt(p, "quadratic-double", "2026-11-23");
  assert.equal(problemMastery(p, "quadratic-double", "2026-11-23").retained, true);
});

test("assistance survives reload/navigation; later answers on the same day are training", () => {
  const p = emptyProgress();
  assert.equal(canAnswerIndependently(p, "quadratic-roots", "2026-11-20", 0, false), true);
  p.practiceSupport["quadratic-roots"] = { date: "2026-11-20", hintsUsed: 1, solutionViewed: false };
  const restored = readProgress(JSON.stringify(p));
  assert.equal(canAnswerIndependently(restored, "quadratic-roots", "2026-11-20", 0, false), false);
  assert.equal(canAnswerIndependently(restored, "quadratic-roots", "2026-11-21", 0, false), true);
  attempt(restored, "quadratic-roots", "2026-11-21", { correct: false });
  assert.equal(canAnswerIndependently(restored, "quadratic-roots", "2026-11-21", 0, false), false);
  assert.equal(canAnswerIndependently(p, "quadratic-double", "2026-11-20", 0, true), false);
});

test("reading theory is not mastery, and stale or incorrect results require review", () => {
  const p = emptyProgress();
  p.completedLessons.quadratic = "2026-11-20";
  for (const day of ["2026-11-20", "2026-11-21"]) {
    attempt(p, "quadratic-roots", day);
  }
  assert.equal(topicProgress(p, "quadratic", "2026-11-21").mastered, false);
  for (const day of ["2026-11-20", "2026-11-21"]) {
    attempt(p, "quadratic-double", day);
  }
  assert.equal(topicProgress(p, "quadratic", "2026-11-21").mastered, true);
  assert.equal(topicProgress(p, "quadratic", "2026-12-21").state, "review");
  attempt(p, "quadratic-double", "2026-11-22", { correct: false, context: "independent" });
  assert.equal(topicProgress(p, "quadratic", "2026-11-22").state, "review");
  assert.equal(readProgress(JSON.stringify(p)).attempts.at(-1).context, "independent");
});

test("graph sampling does not draw the audited high-frequency sine as a flat line", () => {
  const sampled = sampleCurve(px => 250 - 50 * Math.sin(50 * Math.PI * (-8 + px / 50)), 800, 500);
  assert.equal(sampled.unresolved, true);
  assert.ok(!sampled.path || ![...sampled.path.matchAll(/,([\d.-]+)/g)].every(match => Number(match[1]) === 250));
  const zoomed = sampleCurve(px => 250 - 50 * Math.sin(2 * Math.PI * px / 80), 800, 500);
  assert.equal(zoomed.unresolved, false);
  assert.match(zoomed.path, /,200\.00/);
});

test("graph sampling preserves continuous lines and breaks across a reciprocal pole", () => {
  const line = sampleCurve(x => x / 2, 800, 500);
  assert.equal(line.unresolved, false);
  assert.equal((line.path.match(/M/g) ?? []).length, 1);
  const pole = 400.3;
  const curve = sampleCurve(x => 250 - 600 / (x - pole), 800, 500);
  const subpaths = curve.path.split("M").filter(Boolean);
  assert.ok(subpaths.length >= 2);
  for (const path of subpaths) {
    const points = [...("M" + path).matchAll(/[ML]([\d.]+),/g)].map(m => Number(m[1]));
    assert.ok(points.every(x => x < pole) || points.every(x => x > pole));
  }
});

test("numeric answers accept equivalent fractions and reject ambiguous inputs", () => {
  for (const answer of ["−0,5", " -2 / 4 ", "-5e-1"]) assert.ok(isCorrectAnswer(answer, -0.5));
  for (const answer of ["1/0", "1/2/3", "4-2", "NaN", "0x10", "1,2.3"]) assert.equal(parseNumericAnswer(answer), null);
});

test("legacy and assisted attempts stay visible but never certify mastery or long revision intervals", () => {
  const p = emptyProgress();
  delete p.practiceSupport; delete p.solutionMode;
  p.attempts = [{ id: "old", problemId: "quadratic-roots", date: "2026-11-20", correct: true }];
  const restored = readProgress(JSON.stringify(p));
  assert.deepEqual(restored.attempts, p.attempts);
  assert.equal(restored.solutionMode, "after-attempt");
  assert.deepEqual(restored.practiceSupport, {});
  assert.equal(problemMastery(restored, "quadratic-roots", "2026-11-20").independent, false);
  attempt(restored, "quadratic-roots", "2026-11-21", { solutionViewed: true });
  assert.equal(problemMastery(restored, "quadratic-roots", "2026-11-21").independent, false);
  assert.equal(revisionQueue(restored, "2026-11-21")[0].due, "2026-11-22");
  restored.attempts[1].durationMs = -1;
  assert.throws(() => readProgress(JSON.stringify(restored)));
});

test("feedback distinguishes an actual smaller root from unrelated wrong input", () => {
  const smaller = answerGuidance("quadratic-roots", "2");
  const unknown = answerGuidance("quadratic-roots", "99");
  assert.equal(smaller.recognized, true);
  assert.equal(unknown.recognized, false);
  assert.notEqual(smaller.text, unknown.text);
  assert.equal(answerGuidance("quadratic-double", "1/2").recognized, true);
  assert.equal(answerGuidance("derivative-minimum", "4").recognized, true);
  assert.equal(answerGuidance("probability-balls", "0,16").recognized, true);
});

test("course Library statuses follow the latest Practice attempt even for old saves", () => {
  const p = emptyProgress();
  const saved = { sourceProblemId: "quadratic-roots", status: "not-started", reviewRequestedOn: null };
  attempt(p, "quadratic-roots", "2026-11-20");
  assert.equal(libraryStatus(p, saved, "2026-11-20"), "solved");
  attempt(p, "quadratic-roots", "2026-11-20", { correct: false });
  assert.equal(libraryStatus(p, saved, "2026-11-20"), "review");
  assert.equal(libraryStatus(p, { ...saved, sourceProblemId: null, status: "in-progress" }, "2026-11-20"), "in-progress");
});

test("concurrent hints and solution exposures merge conservatively", () => {
  const b = emptyProgress(), l = copy(b), r = copy(b);
  l.practiceSupport["quadratic-roots"] = { date: "2026-11-20", hintsUsed: 1, solutionViewed: false };
  r.practiceSupport["quadratic-roots"] = { date: "2026-11-20", hintsUsed: 0, solutionViewed: true };
  const merged = mergeProgress(b, l, r);
  assert.deepEqual(merged.practiceSupport["quadratic-roots"], { date: "2026-11-20", hintsUsed: 1, solutionViewed: true });
  assert.equal(canAnswerIndependently(merged, "quadratic-roots", "2026-11-20", 0, false), false);
});

test("three-way sync preserves edits to separate fields, new attempts and deletions", () => {
  const b = emptyProgress();
  b.tasks = [{ id: "t", title: "Before", date: "2026-11-20", minutes: 30, category: "Теория", done: false }];
  const l = copy(b), r = copy(b);
  l.tasks[0].title = "Local title"; r.tasks[0].minutes = 45;
  l.theme = "dark"; r.workspaceLocale = "en";
  attempt(l, "quadratic-roots", "2026-11-20");
  attempt(r, "quadratic-double", "2026-11-20");
  const merged = mergeProgress(b, l, r);
  assert.equal(merged.tasks[0].title, "Local title");
  assert.equal(merged.tasks[0].minutes, 45);
  assert.equal(merged.theme, "dark"); assert.equal(merged.workspaceLocale, "en");
  assert.equal(merged.attempts.length, 2);
  const deleted = copy(b); deleted.tasks = [];
  assert.equal(mergeProgress(b, deleted, b).tasks.length, 0);
  assert.throws(() => mergeProgress(b, deleted, r), ProgressConflict);
});

test("overlapping edits require a choice; resolving keeps all nonconflicting changes", () => {
  const b = emptyProgress();
  b.workspace.notes = [{ id: "n", title: "Note", body: "Before", category: "", tags: [], topicIds: [], favorite: false, createdAt: "2026-11-20T10:00:00Z", updatedAt: "2026-11-20T10:00:00Z" }];
  const l = copy(b), r = copy(b);
  l.workspace.notes[0].body = "Local text"; r.workspace.notes[0].body = "Remote text";
  l.theme = "dark"; r.workspaceLocale = "en";
  assert.throws(() => mergeProgress(b, l, r), ProgressConflict);
  assert.equal(mergeProgress(b, l, r, "local").workspace.notes[0].body, "Local text");
  const resolved = mergeProgress(b, l, r, "remote");
  assert.equal(resolved.workspace.notes[0].body, "Remote text");
  assert.equal(resolved.theme, "dark"); assert.equal(resolved.workspaceLocale, "en");
  assert.equal(l.workspace.notes[0].body, "Local text");
});

test("SAT corrections preserve the original score and schedule fresh equations on the next calendar day", () => {
  const { linearReview, linearLesson } = require("../src/lib/linear-review.ts");
  const exam = emptyPreparation();
  const today = "2026-12-31";
  for (const q of linearLesson.practice) exam.answers[q.id] = String(q.answer);
  assert.deepEqual(linearReview(exam, today), []);
  for (const q of linearLesson.check) exam.answers[q.id] = "99";
  const [a, b] = linearReview(exam, today);
  assert.equal(a.answer, 7);
  assert.equal(b.answer, 5);
  exam.followup = { [a.id]: { date: today, answer: "0" } };
  assert.equal(linearReview(exam, today)[0].id, a.id);
  exam.followup[a.id].answer = "14/2";
  assert.equal(linearReview(exam, today)[0].id, b.id);
  exam.followup[b.id] = { date: today, answer: "5" };
  const restored = readPreparation(exam);
  assert.deepEqual(importGuestPreparation(emptyPreparation(), restored), restored);
  assert.ok(linearReview(restored, today).every(item => !item.ready && item.due === "2027-01-01"));
  const tomorrow = "2027-01-01";
  const delayed = linearReview(restored, tomorrow);
  assert.deepEqual(delayed.map(item => item.answer), [9, 4]);
  for (const q of delayed) restored.followup[q.id] = { date: tomorrow, answer: String(q.answer) };
  assert.deepEqual(linearReview(readPreparation(restored), tomorrow), []);
  assert.equal(examLessonProgress(restored, linearLesson).correctChecks, 0);
  assert.throws(() => readPreparation({ ...exam, followup: { bad: { date: today, answer: "1" } } }));
});

test("training history survives storage, guest import and unrelated cross-device changes", () => {
  const { createRun, putRun, recordAnswer, trainingResult, readRuns } = require("../src/lib/training.ts");
  const p = emptyProgress();
  const id = "study-unt-literacy-increase-v1";
  const drillId = examTopics["unt-literacy"][0].practice[0].id;
  const run = createRun("unt-literacy","drill","percentages",[drillId]);
  const wrong = recordAnswer(run,drillId,"13500,01");
  const right = recordAnswer(wrong,drillId,"13 500");
  assert.deepEqual(right.answers[drillId], { first:"13500,01",last:"13 500",helped:false });
  assert.equal(trainingResult(right,drillId,right.answers[drillId].first), false);
  assert.equal(trainingResult(right,drillId,right.answers[drillId].last), true);
  const local = structuredClone(p), remote = structuredClone(p);
  local.examPreparation = putRun(local.examPreparation,right);
  remote.examPreparation.answers[id] = "99";
  const merged = mergeProgress(p,local,remote);
  assert.deepEqual(readProgress(JSON.stringify(merged)).examPreparation.runs[run.id],right);
  assert.deepEqual(importGuestPreparation(remote.examPreparation,local.examPreparation).runs[run.id],right);
  assert.throws(()=>readRuns({[run.id]:{...run,index:999}}));
  for (const s of ["13 500","13\u00a0500","13\u202f500,00"]) assert.equal(parseNumericAnswer(s),13500);
  for (const s of ["1 35 00","1,2 34"]) assert.equal(parseNumericAnswer(s),null);
});

test("UNT percentage errors lead to targeted practice and a new check tomorrow", () => {
  const { linearReview, percentLesson } = require("../src/lib/linear-review.ts");
  const exam=emptyPreparation(), today="2026-12-06";
  for(const q of [...percentLesson.practice,...percentLesson.check]) exam.answers[q.id]=String(q.answer);
  exam.answers[percentLesson.check[0].id]="0";
  const [fix] = linearReview(exam,today,percentLesson);
  assert.equal(fix.answer,6000);
  exam.followup = { [fix.id]: {answer:"6 000",date:today} };
  const [later] = linearReview(readPreparation(exam),today,percentLesson);
  assert.equal(later.ready,false);
  assert.equal(later.answer,7000);
  assert.equal(linearReview(exam,"2026-12-07",percentLesson)[0].ready,true);
  assert.equal(examLessonProgress(exam,percentLesson).correctChecks,1);
});

test("reload recognizes an acknowledged intermediate answer and preserves genuine conflicts", async () => {
  const base = emptyProgress();
  const answer = value => ({ ...base, examPreparation: { ...base.examPreparation, answers: { "sat-linear-1-v1": value } } });
  const receipt = await progressDigest(answer("5"));
  const local = answer("7");
  assert.deepEqual(await recoverProgress(base, local, answer("5"), 3, 4, [receipt]), local);
  await assert.rejects(recoverProgress(base, local, answer("9"), 3, 4, [receipt]), ProgressConflict);
  await assert.rejects(recoverProgress(base, local, answer("5"), 3, 5, [receipt]), ProgressConflict);
});

test("generated rounds cover every track and length, preserve IDs and practise missed skills with fresh data", () => {
  const { generateDrill, resolveDrill, drillLengths } = require("../src/lib/exam-drill.ts");
  const { createRun, readRuns } = require("../src/lib/training.ts");
  for (const [track, topics] of Object.entries(examTopics)) {
    for (const topic of ["", ...topics.map(t => t.id)]) {
      let previous = [];
      for (const size of drillLengths) {
        const ids = generateDrill(track, topic, size, previous);
        assert.equal(ids.length, size);
        assert.equal(new Set(ids).size, size);
        assert.ok(ids.every(id => !previous.includes(id)));
        const questions = ids.map(id => resolveDrill(track, topic, id).question);
        assert.equal(new Set(questions.map(q => q.prompt[0] + q.formula)).size, size);
        const run = createRun(track, "drill", topic, ids);
        assert.deepEqual(readRuns(JSON.parse(JSON.stringify({[run.id]:run})))[run.id], run);
        const missed = ids.slice(0, 2);
        const retry = generateDrill(track, topic, missed.length, ids, missed);
        assert.ok(retry.every((id,i) => !ids.includes(id) && id.split(":")[2] === missed[i].split(":")[2]));
        previous = ids;
      }
    }
  }
  for (const id of ["variant1:percentages:initial:240", "variant1:percentages:constructor:0", "variant1:linear-equations:brackets:0"])
    assert.equal(resolveDrill("unt-literacy","",id), undefined);
});

test("independently checked answers for all v1 question families", () => {
  const { variantFamilies } = require("../src/lib/drill-variants.ts");
  // With a=4 and b=5, solve each family independently of its stored answer.
  const expected = {
    ...Object.fromEntries(Object.entries(referenceSeries(4,5)).map(([id,[direct,transfer]])=>[id,{direct,transfer}])),
    "linear-equations": { brackets:8, expression:11, tickets:5, bothsides:5 },
    "linear-systems": { eliminate:5, combination:9, tickets:4 },
    "linear-functions": { slope:5, intercept:5, input:5 },
    "quadratic-equations": { root:4, sum:13, constant:36, rectangle:4 },
    "quadratic-inequalities": { count:4, largest:5, smallest:-3 },
    "quadratic-vertex": { axis:-4, maximum:5, minimum:5 },
    percentages: { final:380, initial:400, rate:5, remaining:1520 },
    proportions: { scale:20, unit:150, time:5 },
    "arithmetic-mean": { missing:14, combined:14, change:5 },
    "sequence-term": { forward:39, gap:-5, position:6, back:4 },
    "sequence-sum": { ends:265, odd:133, last:29, pages:172 },
    "median-range": { middle:14, even:14, range:9, shifted:8 },
    "frequency-tables": { count:13, missing:10, total:23, share:90 },
    "linear-models": { start:25, change:20, fee:4, predict:29 },
    "linear-inequalities": { strict:4, negative:5, boxes:6, limit:5 },
    "geometric-term": { next:100, shrink:4, ratio:5, alternate:-500 },
    "geometric-sum": { three:124, first:4, signed:-416, savings:120 },
    "boundary-length": { fence:26, width:4, wall:17, gate:31 },
    "area-scale": { tiles:36, cut:42, scale:100, path:22 },
    "sat-factors": { greater:5, smaller:4, constant:36, intercept:4 },
    "sat-vertex": { peak:9, where:-4, axis:5, complete:5 },
  };
  for (const [topic, families] of Object.entries(variantFamilies)) {
    for (const [family, make] of Object.entries(families)) {
      const q = make(4,5);
      assert.equal(q.answer, expected[topic][family], topic + ":" + family);
      assert.ok(q.prompt.every(Boolean) && q.hint.every(Boolean) && q.steps[0].formula);
    }
  }
});

test("all new drill variants have valid solutions and distinct diagnostic answers", () => {
  const { resolveDrill } = require("../src/lib/exam-drill.ts");
  const katex = require("katex");
  const cases = [
    ["sat-math", "linear-equations", "bothsides", (x,a,b) => (a+1)*x+a === a*x+a+b],
    ["unt-profile", "quadratic-equations", "rectangle", (x,a,b) => x > 0 && x*(x+b) === a*(a+b)],
    ["unt-literacy", "percentages", "remaining", (x,a,b) => x === (500*a-5*a*b)*4/5],
  ];
  for (const [track, topic, family, valid] of cases) {
    for (let n = 0; n < 240; n++) {
      const { question } = resolveDrill(track, topic, `variant1:${topic}:${family}:${n}`);
      const a = 2 + Math.floor(n/16), b = 2 + n%16;
      assert.ok(valid(question.answer, a, b));
      assert.ok(!valid(question.mistake.answer, a, b));
      assert.equal(question.steps.length, 3);
      for (const step of question.steps) {
        assert.ok(step.text.every(Boolean));
        katex.renderToString(step.formula, { throwOnError: true });
      }
    }
  }
});

test("new chapters validate every seed, diagnostic, equation and quick check", () => {
  const { resolveDrill } = require("../src/lib/exam-drill.ts");
  const { chapterFamilies } = require("../src/lib/exam-chapters");
  const katex = require("katex");
  const series = (a,b,n) => Array.from({length:n}, (_,i) => a + i*b);
  const sum = numbers => numbers.reduce((v,x) => v+x,0);
  const sorted = numbers => numbers.sort((x,y) => x-y);
  const rules = {
    "geometric-term": {
      next:(x,a,b)=>x/(a*b)===b, shrink:(x,a,b)=>x*b**3===a*b*b*b,
      ratio:(x,a,b)=>x>0 && a*x*x===a*b*b, alternate:(x,a,b)=>x===a*(-b)**3
    },
    "geometric-sum": {
      three:(x,a,b)=>x===a+a*b+a*b*b, first:(x,a,b)=>x+x*b+x*b*b===a*(1+b+b*b),
      signed:(x,a,b)=>x===a-a*b+a*b*b-a*b**3, savings:(x,a,b)=>x===a*b+a*b*b
    },
    "boundary-length": {
      fence:(x,a,b)=>x===a+a+b+a+a+b, width:(x,a,b)=>2*(x+a+b)===4*a+2*b,
      wall:(x,a,b)=>x+(a+b)===2*(a+a+b), gate:(x,a,b)=>x+b===4*(a+b)
    },
    "area-scale": {
      tiles:(x,a,b)=>x/a===a+b, cut:(x,a,b)=>x+6===(a+2)*(b+3),
      scale:(x,a,b)=>x/b**2===a, path:(x,a,b)=>x===2*(a+2)+2*b
    },
    "sat-factors": {
      greater:(x,a,b)=>(x+a)*(x-b)===0 && x>0,
      smaller:(x,a,b)=>x*x-(2*a+b)*x+a*(a+b)===0 && x<(2*a+b)/2,
      constant:(x,a,b)=>a*a-(2*a+b)*a+x===0,
      intercept:(x,a,b)=>x>0 && x*x+b*x-a*(a+b)===0
    },
    "sat-vertex": {
      peak:(x,a,b)=>x===a+b, where:(x,a,b)=>(x+a)**2+b===b,
      axis:(x,a,b)=>x+a===a+2*b-x, complete:(x,a,b)=>a*a-2*a*a+a*a+b===x
    },
    "sequence-term": {
      forward:(x,a,b) => x === series(a,b,8).at(-1),
      gap:(x,a,b) => a+5*b+5*x === a,
      position:(x,a,b) => series(a,b,x).at(-1) === a+(a+1)*b,
      back:(x,a,b) => series(x,b,6)[3] === a+3*b && x+5*b === a+5*b
    },
    "sequence-sum": {
      ends:(x,a,b) => x === sum(series(a,b,10)),
      odd:(x,a,b) => x === sum(series(a,b,7)),
      last:(x,a,b) => sum(series(a,(x-a)/5,6)) === 3*(2*a+5*b),
      pages:(x,a,b) => x === sum(series(a,b,8))
    },
    "median-range": {
      middle:(x,a,b) => x === sorted([a+b,a+2*b,a,a+4*b,a+3*b])[2],
      even:(x,a,b) => 2*x === sum(sorted([a+3*b,a,a+4*b+1,a+b]).slice(1,3)),
      range:(x,a,b) => x === Math.max(-a,b,0)-Math.min(-a,b,0),
      shifted:(x,a,b) => x === sorted([a,a+2,a+4,a+6,a+b+8])[2]
    },
    "frequency-tables": {
      count:(x,a,b) => x === sum([a,b,4]),
      missing:(x,a,b) => x+a+b === 2*a+2*b+1,
      total:(x,a,b) => x === sum([a,b,b,3,3,3]),
      share:(x,a,b) => 40*x === (b+(40-a-b))*100
    },
    "linear-models": {
      start:(x,a,b) => x-5*a === b,
      change:(x,a,b) => x === (a*(b+2)+12)-(a*2+12),
      fee:(x,a,b) => 5*(a+2*b-x) === 2*(a+5*b-x),
      predict:(x,a,b) => (x-a)*2 === (a+2*b-a)*5
    },
    "linear-inequalities": {
      strict:(x,a,b) => a*x+3<a*b+3 && a*(x+1)+3>=a*b+3,
      negative:(x,a,b) => a*b+7-a*x<=7 && a*b+7-a*(x-1)>7,
      boxes:(x,a,b) => a*x>=a*b+1 && a*(x-1)<a*b+1,
      limit:(x,a,b) => a*x+10<=a*b+11 && a*(x+1)+10>a*b+11
    }
  };
  const quick = {
    "geometric-term":[3,32], "geometric-sum":[15,42], "boundary-length":[18,15],
    "area-scale":[24,32], "sat-factors":[-4,4], "sat-vertex":[2,-3],
    "sequence-term":[19,-2], "sequence-sum":[34,70], "median-range":[5,8],
    "frequency-tables":[9,50], "linear-models":[9,-2], "linear-inequalities":[4,6]
  };
  const seen = new Set();
  for (const [id,families] of Object.entries(chapterFamilies)) {
    const lesson = Object.values(examTopics).flat().find(t => t.id === id);
    assert.deepEqual(lesson.quickCheck.map(q=>q.answer),quick[id]);
    for (const family of Object.keys(families)) {
      for (let i=0;i<240;i++) {
        const {question:q} = resolveDrill(lesson.track,id,"variant1:"+id+":"+family+":"+i);
        const a=2+Math.floor(i/16), b=2+i%16;
        const valid=rules[id][family];
        assert.ok(valid(q.answer,a,b),q.id);
        assert.ok(!valid(q.mistake.answer,a,b),q.id);
        const signature = q.prompt[0]+q.formula;
        assert.ok(!seen.has(signature),q.id);
        seen.add(signature);
        assert.ok(q.steps.length>=2 && q.steps.every(s=>s.text.every(Boolean)));
        for (const f of [q.formula,...q.steps.map(s=>s.formula)].filter(Boolean))
          katex.renderToString(f,{throwOnError:true});
      }
    }
  }
  assert.equal(seen.size,11520);
});

test("every exam lesson starts and resumes its own five-question drill", () => {
  const { lessonDrill, pendingLessonDrill, putRun } = require("../src/lib/training.ts");
  const { resolveDrill } = require("../src/lib/exam-drill.ts");
  let exam = emptyPreparation();
  for (const topic of Object.values(examTopics).flat()) {
    const run = lessonDrill(exam, topic.track, topic.id);
    assert.equal(run.order.length, 5);
    assert.ok(run.order.every(id => resolveDrill(topic.track, topic.id, id)?.topicId === topic.id));
    exam = putRun(exam, { ...run, index: 2 });
  }
  for (const topic of Object.values(examTopics).flat()) {
    assert.equal(pendingLessonDrill(exam, topic.track, topic.id).index, 2);
    assert.equal(lessonDrill(exam, topic.track, topic.id).topic, topic.id);
  }
});

test("the final score counts only first independent answers; corrections, help and skips are reviewable", () => {
  const { createRun, recordAnswer, drillScore, readRuns } = require("../src/lib/training.ts");
  const { resolveDrill } = require("../src/lib/exam-drill.ts");
  const ids = [0,1,2,3,4,5].map(n => "variant1:percentages:initial:" + n);
  let run = createRun("unt-literacy","drill","percentages",ids);
  const answer = id => String(resolveDrill(run.track,run.topic,id).question.answer);
  run = recordAnswer(run,ids[0],answer(ids[0]));
  run.index = 1;
  run = recordAnswer(run,ids[1],"0");
  run = recordAnswer(run,ids[1],answer(ids[1]));
  run.index = 2;
  run.hints[ids[2]] = true;
  run = recordAnswer(run,ids[2],answer(ids[2]));
  run.index = 3;
  run = recordAnswer(run,ids[3],"0");
  assert.deepEqual(drillScore(readRuns({[run.id]:run})[run.id]), {
    correct:1, corrected:2, skipped:2, percent:17, retry:ids.slice(1)
  });
});

test("lesson practice resumes the matching five-question set and starts fresh after completion", () => {
  const { lessonDrill, putRun, trainingResult } = require("../src/lib/training.ts");
  const { resolveDrill } = require("../src/lib/exam-drill.ts");
  const track = "unt-literacy", topic = "percentages";
  const exam = emptyPreparation();
  const run = lessonDrill(exam, track, topic);
  assert.equal(run.order.length, 5);
  assert.ok(run.order.every(id => resolveDrill(track, topic, id)?.topicId === topic));
  let saved = putRun(exam, { ...run, index: 2 });
  const other = lessonDrill(saved, "sat-math", "linear-equations");
  saved = putRun(saved, other);
  assert.deepEqual(lessonDrill(saved, track, topic), saved.runs[run.id]);
  const lastId = run.order[4];
  const answer = String(resolveDrill(track, topic, lastId).question.answer);
  assert.equal(trainingResult(run, lastId, answer), true);
  saved = putRun(saved, { ...run, index: 4, answers: { [lastId]: { first: answer, last: answer, helped: false } } });
  const fresh = lessonDrill(saved, track, topic);
  assert.notEqual(fresh.id, run.id);
  assert.ok(fresh.order.every(id => !run.order.includes(id)));
  assert.ok(saved.runs[other.id]);
});

test("progress distinguishes an untouched series, a correction and a completed zero", () => {
  const { resumeIndex,runHref } = require("../src/lib/exam-evidence.ts");
  const { createRun,recordAnswer,readRuns } = require("../src/lib/training.ts");
  const ids = [0,1].map(i=>"variant1:percentages:initial:"+i);
  let run = createRun("unt-literacy","drill","percentages",ids);
  assert.equal(resumeIndex(run),0);
  assert.ok(runHref(run).includes(run.id));
  run = recordAnswer(run,ids[0],"0");
  assert.equal(resumeIndex(run),0);
  const { resolveDrill } = require("../src/lib/exam-drill.ts");
  const correct = resolveDrill(run.track,run.topic,ids[0]).question.answer;
  run = recordAnswer(run,ids[0],String(correct));
  assert.equal(resumeIndex(readRuns({[run.id]:run})[run.id]),1);
  assert.equal(run.answers[ids[0]].first,"0");
  const failed = createRun(run.track,"drill",run.topic,ids);
  failed.index=2;
  for(const id of ids) failed.answers[id]={first:"0",last:"0",helped:false};
  assert.equal(resumeIndex(failed),2);
  assert.equal(require("../src/lib/training.ts").drillScore(failed).percent,0);
});

test("completion and independent check are distinct across all exam routes",()=>{
  const {topicEvidence}=require("../src/lib/exam-evidence.ts");
  for(const topic of Object.values(examTopics).flat()){
    const exam=emptyPreparation();
    for(const q of [...topic.practice,...topic.check])exam.answers[q.id]="999999";
    const failed=topicEvidence(exam,topic);
    assert.ok(failed.status.complete && failed.needsWork && !failed.passed && !failed.verified);
    assert.equal(failed.label,"needsWork");
    assert.equal(require("../src/lib/exam-program.ts").examProgram(exam,topic.track,{},"2026-12-15").active,topic.id);
    for(const q of topic.check) exam.answers[q.id]=String(q.answer);
    assert.equal(topicEvidence(exam,topic).label,"passedCheck");
    assert.equal(topicEvidence(exam,topic).verified,false);
  }
});

test("skill evidence needs two dated, disjoint, independent sets on different days",()=>{
  const {topicEvidence}=require("../src/lib/exam-evidence.ts");
  const {createRun,putRun}=require("../src/lib/training.ts");
  const {resolveDrill}=require("../src/lib/exam-drill.ts");
  const topic=examTopics["unt-literacy"][0];
  function set(n,day){
    const run=createRun(topic.track,"drill",topic.id,Array.from({length:5},(_,i)=>"variant1:percentages:initial:"+(n+i)));
    run.started=new Date(2026,10,day,12).getTime();
    run.finishedAt=run.started+10000;
    run.index=5;
    for(const id of run.order){
      const answer=String(resolveDrill(run.track,run.topic,id).question.answer);
      run.answers[id]={first:answer,last:answer,helped:false};
    }
    return run;
  }
  const exam=putRun(emptyPreparation(),set(0,1));
  const verified=r=>topicEvidence(readPreparation(putRun(exam,r)),topic).verified;
  assert.equal(verified(set(5,1)),false);
  assert.equal(verified(set(4,2)),false);
  const next=set(5,2);
  assert.equal(verified(next),true);
  next.answers[next.order[0]].helped=true;
  assert.equal(verified(next),false);
  next.answers[next.order[0]].helped=false;
  delete next.finishedAt;
  assert.equal(verified(next),false);
});

test("every failed check gets a distinct correction and a next-day problem without rewriting scores", () => {
  const { linearReview, nextRepair, reviewHref } = require("../src/lib/linear-review.ts");
  const { topicEvidence } = require("../src/lib/exam-evidence.ts");
  const seen = new Set();
  for (const topics of Object.values(examTopics)) for (const topic of topics) {
    const url = reviewHref(topic.track,topic);
    assert.ok(!seen.has(url));
    seen.add(url);
    for (const q of topic.check) {
      const exam = emptyPreparation();
      for (const x of [...topic.practice,...topic.check]) exam.answers[x.id] = String(x.answer);
      exam.answers[q.id] = "99999";
      const today = "2026-12-31", tomorrow = "2027-01-01";
      const first = nextRepair(exam,topic.track,today);
      assert.equal(first.topic.id, topic.id);
      assert.equal(topic.check[first.repair.skill],q);
      const a = first.repair;
      exam.followup = {[a.id]: {date:today,answer:"9999"}};
      assert.equal(linearReview(readPreparation(exam),today,topic)[0].id,a.id);
      exam.followup[a.id].answer = String(a.answer);
      assert.equal(nextRepair(readPreparation(exam),topic.track,today),undefined);
      const b = nextRepair(readPreparation(exam),topic.track,tomorrow).repair;
      assert.equal(b.round,1);
      assert.equal(b.due,tomorrow);
      assert.equal(new Set([q.answer,a.answer,b.answer]).size,3,topic.id);
      for (const task of [a,b]) {
        assert.ok(Number.isFinite(task.answer));
        if (task.formula) require("katex").renderToString(task.formula);
        if (task.prompt) assert.ok(task.prompt.length===3 && task.prompt.every(Boolean));
      }
      exam.followup[b.id] = {date:tomorrow,answer:String(b.answer)};
      const restored = readPreparation(exam);
      assert.deepEqual(linearReview(restored,tomorrow,topic),[]);
      assert.equal(restored.answers[q.id],"99999");
      const evidence = topicEvidence(restored,topic);
      assert.ok(!evidence.needsWork && !evidence.verified && !evidence.passed);
    }
  }
});

test("quadratic feedback distinguishes a valid root that misses the requested sign or order", () => {
  const lesson = examTopics["unt-profile"][0];
  for (const [question, evaluate] of [
    [lesson.practice[0], x => x*x-6*x+8],
    [lesson.practice[1], x => x*x+3*x-10],
    [lesson.check[1], x => 2*x*x+7*x+3],
  ]) {
    const other = question.mistake.answer;
    assert.equal(evaluate(other), 0);
    assert.equal(evaluate(question.answer), 0);
    assert.equal(sampleResult(question, String(other)), false);
    assert.equal(sampleResult(question, String(question.answer)), true);
    assert.ok(question.mistake.note.every(Boolean));
  }
  assert.equal(sampleResult(lesson.check[1], "-1/2"),true);
});

test("six courses add seven lessons each with verified fixed answers, diagrams and generated practice",()=>{
  const katex=require("katex");
  const {schoolSeries}=require("../src/lib/series/school.ts");
  const {exercises,motion}=require("../src/lib/series/model.ts");
  const groups=["profile","literacy","sat","nine","ten","eleven"].map(k=>require("../src/lib/series/"+k+".ts")[k]);
  const all=groups.flat();
  assert.deepEqual(groups.map(g=>g.length),[7,7,7,7,7,7]);
  assert.equal(new Set(all.map(u=>u.id)).size,42);
  const expected=seriesAnswers();
  for(const {lesson,tasks} of schoolSeries)assert.deepEqual(tasks.map(t=>t.answer),expected[lesson.id]);
  for(const unit of all){
    const {id}=unit;
    const tasks=exercises(unit);
    assert.deepEqual(tasks.map(t=>t.answer),expected[id]);
    assert.equal(new Set(tasks.map(t=>t.prompt+t.given)).size,4,id);
    const isExam=groups.slice(0,3).some(g=>g.includes(unit));
    const shown=isExam?[unit.direct(2,3),unit.transfer(4,6),unit.direct(3,4),unit.transfer(6,5)]
      :[unit.direct(2,3),unit.transfer(5,6),unit.direct(6,7),unit.transfer(8,4)];
    assert.equal(new Set([...shown,...tasks].map(t=>t.prompt+t.given)).size,8,id);
    if(groups[2].includes(unit)){
      for(const p of [...tasks,...shown])assert.ok(p.translation && p.translation!==p.prompt);
    }
    if(isExam){
      const {generateDrill,resolveDrill}=require("../src/lib/exam-drill.ts");
      const track=Object.values(examTopics).flat().find(t=>t.id===id).track;
      const drill=generateDrill(track,id,30);
      assert.equal(new Set(drill.map(key=>{
        const p=resolveDrill(track,id,key).question;
        return p.prompt[2]+p.formula;
      })).size,30,id);
    }
    const scene=motion(unit);
    assert.equal(scene.options[scene.correct],unit.quiz[1]);
    assert.equal(scene.frames.length,3);
    const seen=new Set();
    for(let n=0;n<240;n++){
      const a=2+Math.floor(n/16),b=2+n%16;
      const pair=referenceSeries(a,b)[id];
      for(const [j,p] of [unit.direct(a,b),unit.transfer(a,b)].entries()){
        assert.equal(p.answer,pair[j],id);
        assert.ok(p.prompt && p.hint && p.method);
        seen.add(p.prompt+p.given);
        for(const f of [p.given,p.setup,p.calculation]){
          assert.doesNotMatch(f,/NaN|undefined|Infinity/);
          katex.renderToString(f,{throwOnError:true,trust:false});
        }
      }
    }
    assert.ok(seen.size>=50,id);
  }
});
test("each lesson has a worked interaction and a single ungraded check",()=>{
  const {examScenes}=require("../src/lib/exam-scenes.ts");
  const {schoolScenes}=require("../src/lib/school-scenes.ts");
  const {gradeNine}=require("../src/lib/lessons/grade9-map.ts");
  const {lessons}=require("../src/lib/content.ts");
  const schoolIds=gradeNine.flatMap(u=>u.lessons.map(t=>t.href.split("/").pop()))
    .concat(lessons.map(l=>l.id==="sequences"?"legacy-sequences":l.id));
  const examIds=Object.values(examTopics).flat().map(t=>t.id).filter(id=>id!=="quadratic-equations");
  for(const [ids,bank] of [[schoolIds,schoolScenes],[examIds,examScenes]]) {
    assert.deepEqual(Object.keys(bank).sort(),ids.sort());
    for(const id of ids){
      const item=bank[id];
      assert.equal(new Set(item.frames).size,3,id);
      assert.equal(new Set(item.options).size,3,id);
      assert.ok(item.options[item.correct],id);
      for(const words of [...item.notes,item.question,item.hint,item.reason]){
        assert.equal(words.length,3,id);
        assert.ok(words.every(w=>w.trim().length>0),id);
      }
    }
  }
});

const { studyReport } = require("../src/lib/study-report.ts");
const { previewPlan, suggestPlan, upcoming, plannedLink } = require("../src/lib/study-plan.ts");
const { activityHref: planHref } = require("../src/lib/preparation-flow.ts");
const day="2026-12-21";
const windowOptions={direction:"unt-profile",start:day,minutes:30,weekdays:[1,3,5],budget:90};
function makePractice(direction,topic,outcomes){
  const started=new Date(2026,11,21,12).getTime();
  return {id:crypto.randomUUID(),started,updated:started,direction,level:"easy",minutes:0,length:5,topics:[topic],
    items:outcomes.map((outcome,i)=>({topic,seed:i,level:1,...(outcome?{first:"1",last:"1",solved:true,outcome}:{})}))};
}
test("results separate unanswered, assisted, corrected, and cross-course activity",()=>{
  const p=emptyProgress();
  const blank=makePractice("sat-math","linear-equations",[null]);
  const exam=makePractice("unt-profile","quadratic-equations",["miss","help","solo"]);
  const school=makePractice("grade9","school-9-systems-points",["solo","solo","solo"]);
  p.examPreparation.practiceRuns=Object.fromEntries([blank,exam,school].map(r=>[r.id,r]));
  const report=s=>studyReport(readProgress(JSON.stringify(p)),s,"ru",day);
  assert.equal(report("sat-math").percent,null);
  assert.equal(report("sat-math").sets.length,1);
  assert.equal(report("unt").percent,67);
  assert.equal(report("unt-literacy").total,0);
  assert.equal(report("all").total,6);
  assert.equal(report("all").days[6].count,6);
  assert.equal(report("school").strong[0].id,"school-9-systems-points");
  assert.equal(report("grade10").strong.length,0);
  assert.equal(studyReport(p,"all","ru","2026-12-28").days.reduce((s,d)=>s+d.count,0),0);
  assert.equal(report("school").completed,0);
});
test("failed checks trigger review without inventing dates or deleting manual tasks",()=>{
  const p=emptyProgress();
  const topic=examTopics["unt-profile"][0];
  for(const q of [...topic.practice,...topic.check]) p.examPreparation.answers[q.id]="-999";
  const report=studyReport(p,"unt","ru",day);
  assert.equal(report.days[6].count,0);
  assert.equal(report.completed,1);
  assert.equal(report.percent,0);
  assert.equal(report.weak[0].id,topic.id);
  const existing={id:"personal",title:"Homework",minutes:30,date:day,category:"Теория",done:false};
  p.tasks.push(existing);
  const draft=suggestPlan(p,windowOptions,"ru",day);
  assert.deepEqual(p.tasks,[existing]);
  assert.equal(draft.length,2);
  assert.equal(draft[0].date,"2026-12-23");
  assert.equal(draft[0].category,"Повторение");
  assert.match(plannedLink(p,draft[0],day),/review/);
  assert.equal(draft[1].activity.id,examTopics["unt-profile"][1].id);
  assert.equal(suggestPlan(p,{...windowOptions,budget:39},"ru",day).length,0);
});
test("reopening a Wednesday plan shows all saved lessons across the Monday boundary without duplicating them",()=>{
  const p=emptyProgress(), options={...windowOptions,start:"2026-12-23"};
  const dates=["2026-12-23","2026-12-25","2026-12-28"];
  const draft=suggestPlan(p,options,"ru",options.start);
  assert.deepEqual(draft.map(t=>t.date),dates);
  p.tasks=draft.map((t,i)=>({...t,id:crypto.randomUUID(),done:i===0}));
  const saved=readProgress(JSON.stringify(p));
  const week=previewPlan(saved,options,"ru",options.start);
  assert.deepEqual(week.map(d=>d.date),dates);
  assert.deepEqual(week.flatMap(d=>d.saved),saved.tasks);
  assert.deepEqual(suggestPlan(saved,options,"ru",options.start),[]);
  const mixed={...options,weekdays:[1,2,3,5]};
  assert.deepEqual(suggestPlan(saved,mixed,"ru",options.start).map(t=>t.date),["2026-12-29"]);
  assert.equal(previewPlan(saved,mixed,"ru",options.start).flatMap(d=>d.saved).length,3);
  const next=suggestPlan(saved,{...options,start:"2026-12-30"},"ru",options.start);
  assert.equal(next.length,3);
  assert.ok(next.every(t=>!draft.some(prev=>prev.activity.id===t.activity.id)));
});
test("a long lesson cannot hide a shorter option and selected dates still show when time runs out",()=>{
  const p=emptyProgress();
  const short=previewPlan(p,{...windowOptions,minutes:10},"ru",day);
  assert.equal(short[0].suggestion.minutes,10);
  const daily=previewPlan(p,{...windowOptions,minutes:1},"ru",day);
  assert.equal(daily.length,3);
  assert.ok(daily.every(d=>d.reason==="daily"&&d.required>1&&!d.suggestion));
  const weekly=previewPlan(p,{...windowOptions,budget:15},"ru",day);
  assert.ok(weekly[0].suggestion);
  assert.equal(weekly[1].reason,"weekly");
  assert.ok(weekly[1].required>15);
  assert.equal(weekly[2].reason,"weekly");
  p.tasks=[{id:"personal",title:"Homework",minutes:10,date:day,category:"Теория",done:false}];
  const [mixed]=previewPlan(p,windowOptions,"ru",day);
  assert.deepEqual(mixed.saved,p.tasks);
  assert.ok(mixed.suggestion.minutes<=20);
  assert.deepEqual(previewPlan(p,{...windowOptions,start:""},"ru",day),[]);
});
test("weekly suggestions use real lesson links, respect limits and never schedule the same lesson twice",()=>{
  for(const direction of ["grade9","grade10","grade11","olympiad","sat-math","unt-literacy","unt-profile"]){
    const p=emptyProgress(),options={...windowOptions,direction};
    const draft=suggestPlan(p,options,"ru",day);
    assert.ok(draft.length>0);
    assert.ok(draft.every(t=>planHref(t.activity)?.startsWith("/") && t.minutes<=30));
    assert.equal(new Set(draft.map(t=>t.date)).size,draft.length);
    p.tasks=draft.map(t=>({...t,id:crypto.randomUUID()}));
    const saved=readProgress(JSON.stringify(p));
    const next=suggestPlan(saved,options,"ru",day);
    assert.ok(next.every(t=>!draft.some(a=>a.activity.id===t.activity.id)));
    assert.deepEqual(upcoming(saved.tasks,day),saved.tasks.slice(0,3));
    assert.deepEqual(suggestPlan(saved,{...options,weekdays:[]},"ru",day),[]);
    assert.deepEqual(suggestPlan(saved,{...options,start:"2026-12-20"},"ru",day),[]);
    assert.deepEqual(suggestPlan(saved,{...options,minutes:1},"ru",day),[]);
  }
});

test("assisted answers do not count towards independent strengths and plan respects the goal deadline",()=>{
  const p=emptyProgress();
  const series=makePractice("sat-math","linear-equations",["help","help","help"]);
  p.examPreparation.practiceRuns={[series.id]:series};
  const report=studyReport(p,"all","en",day);
  assert.equal(report.strong.length,0);
  assert.equal(report.percent,100);
  p.examPreparation.goals["sat-math"]={target:null,weeks:1,weeklyMinutes:90,start:"2026-12-16",language:"en"};
  const options={...windowOptions,direction:"sat-math"};
  assert.deepEqual(suggestPlan(p,options,"ru",day).map(t=>t.date),[day]);
  const {studyDate}=require("../src/lib/dates.ts");
  assert.match(studyDate(day,"kk",{month:"long",day:"numeric"}),/желтоқсан/);
});

test("each guided opening has one answer, an actionable hint and a separate explanation", () => {
  const { nineOpeners } = require("../src/lib/lessons/nine-openers.ts");
  const { seniorOpeners, olympiadChecks } = require("../src/lib/lessons/senior-openers.ts");
  const { examOpeners } = require("../src/lib/lessons/exam-openers.ts");
  const { guides } = require("../src/lib/lessons/nine-guides.ts");
  const { examGuides } = require("../src/lib/exam-guides.ts");
  const { schoolCatalog } = require("../src/lib/school-catalog.ts");
  const keys = schoolCatalog.slice(1,3).flatMap(course => course.chapters.flatMap(ch => ch.lessons.map(l => l.key==="sequences" ? "legacy-sequences" : l.key)));
  assert.deepEqual(Object.keys(nineOpeners).sort(), Object.keys(guides).sort());
  assert.deepEqual(Object.keys(examOpeners).sort(), Object.keys(examGuides).sort());
  assert.deepEqual(Object.keys(seniorOpeners).sort(), [...keys,"pigeonhole","remainders"].sort());
  const moves = [nineOpeners, seniorOpeners, examOpeners].flatMap(Object.values);
  assert.equal(moves.length,100);
  for (const [prompt, options, answer, hint, why] of moves.concat(Object.values(olympiadChecks).flat())) {
    assert.ok(prompt.includes("?"),prompt);
    assert.ok(options.length>=2 && options.length<=3,prompt);
    assert.equal(new Set(options).size,options.length,prompt);
    assert.ok(options.includes(answer),prompt);
    assert.ok(hint.length>15 && why.length>15 && hint!==why,prompt);
  }
  assert.equal(seniorOpeners.integral[2], 6*3+" м");
  assert.equal(examOpeners["sat-conditional"][2],"5");
  assert.equal(nineOpeners["arithmetic-sum"][2], String(2+12));
});

test("derivative practice follows the examples without reassigning existing task IDs", () => {
  const { practice } = require("../src/lib/lessons/senior.ts").seniorLesson("derivative");
  assert.deepEqual(practice.map(p => p.id), ["derivative-try-1", "derivative-try-0"]);
  assert.match(practice[0].prompt,/наименьшее/);
  assert.match(practice[1].prompt,/f′/);
});

test("theory connects a concrete explanation and an optional reasoning check to every course lesson", () => {
  const { nineRules } = require("../src/lib/lessons/nine-rules.ts");
  const { examRules } = require("../src/lib/lessons/exam-rules.ts");
  const { upperRules } = require("../src/lib/lessons/upper-rules.ts");
  const { guides } = require("../src/lib/lessons/nine-guides.ts");
  const { seniorOpeners } = require("../src/lib/lessons/senior-openers.ts");
  assert.deepEqual(Object.keys(nineRules).sort(), [...Object.keys(guides),"regions"].sort());
  assert.deepEqual(Object.keys(examRules).sort(), Object.values(examTopics).flat().map(x => x.id).sort());
  assert.deepEqual(Object.keys(upperRules).sort(), Object.keys(seniorOpeners).sort());
  const rules = [nineRules, upperRules, examRules].flatMap(Object.values);
  assert.equal(rules.length,102);
  assert.equal(new Set(rules.map(row => row[2])).size,rules.length);
  for(const [title, intro, question, answer] of rules) {
    assert.ok(title && intro && answer && question.endsWith("?"), title);
    assert.notEqual(intro,answer);
  }
});
