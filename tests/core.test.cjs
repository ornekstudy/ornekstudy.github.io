const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
require.extensions[".ts"] = (module, path) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(path, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    path,
  );
const { compileExpression } = require("../src/lib/graph-math.ts");
const { emptyProgress, readProgress } = require("../src/lib/progress-data.ts");
const { lessons, problems } = require("../src/lib/content.ts");
const katex = require("katex");
const {
  emptyWorkspace,
  readWorkspace,
  mergeWorkspace,
  removeMaterial,
  addActivity,
} = require("../src/lib/workspace/data.ts");
const {
  safeHref,
  inlineTokens,
  textBlocks,
  insertMarkup,
} = require("../src/lib/workspace/markup.ts");
const { courseAttempts } = require("../src/lib/learning.ts");
const {streakFor,studyHistory,withWeek,withStudyDay,hasExamCredit,mergeCalendars} = require("../src/lib/streak.ts");
const {addDays} = require("../src/lib/dates.ts");

test("study days accumulate only once, keep the record and allow completion until midnight",()=>{
  const start="2026-12-28";
  let days={};
  for(let i=0;i<100;i++){
    const date=addDays(start,i);
    days=withStudyDay(days,date);
    assert.equal(withStudyDay(days,date),days);
    assert.equal(streakFor(days,date).current,i+1);
  }
  assert.equal(streakFor(days,addDays(start,100)).current,100);
  assert.equal(streakFor(days,addDays(start,101)).current,0);
  assert.deepEqual(streakFor(withStudyDay(days,addDays(start,101)),addDays(start,101)),
    {current:1,best:100,active:true,rest:false});
  assert.equal(streakFor(days,"2026-12-27").best,0);
});
test("a saved week protects rest days but never awards fake study or repeats indefinitely",()=>{
  const monday="2026-12-21";
  let days=withWeek({},monday,[0,2,4].map(i=>({date:addDays(monday,i)})));
  assert.equal(streakFor(days,monday).current,0);
  days=withStudyDay(days,monday);
  assert.deepEqual(streakFor(days,addDays(monday,1)),{current:1,best:1,active:false,rest:true});
  assert.equal(streakFor(days,addDays(monday,3)).current,0);
  for(const i of [2,4])days=withStudyDay(days,addDays(monday,i));
  assert.equal(streakFor(days,addDays(monday,6)).current,3);
  assert.equal(streakFor(days,addDays(monday,7)).current,3);
  assert.equal(streakFor(days,addDays(monday,8)).current,0);
  assert.equal(streakFor(withStudyDay(days,addDays(monday,5)),addDays(monday,6)).current,4);
});
test("moving a task changes rest dates only inside its planned window and never rewrites the past",()=>{
  const {editedSchedule}=require("../src/lib/streak.ts");
  const start="2026-12-21";
  const tasks=[{id:"a",date:start},{id:"b",date:addDays(start,2)}];
  const p={...emptyProgress(),tasks,studyCalendar:withWeek({},start,tasks)};
  const shifted=editedSchedule(p,[tasks[0],{id:"b",date:addDays(start,3)}],"b",start);
  assert.equal(shifted.studyCalendar[addDays(start,2)],"rest");
  assert.equal(shifted.studyCalendar[addDays(start,3)],"planned");
  assert.equal(editedSchedule(shifted,[],"a",addDays(start,1)).studyCalendar[start],"planned");
  const active={...p,studyCalendar:withStudyDay(p.studyCalendar,start)};
  assert.equal(editedSchedule(active,[],"a",start).studyCalendar[start],"studied");
});
test("use verifiable legacy dates and preserve earned days across save, merge and guest import",()=>{
  const date="2026-12-23",dayBefore="2026-12-22";
  const p=emptyProgress();
  delete p.studyCalendar;
  p.completedLessons={quadratic:dayBefore};
  p.attempts=[{id:"attempt",problemId:"test",date,correct:false}];
  const old=readProgress(JSON.stringify(p));
  assert.equal(studyHistory(old)[date],undefined);
  assert.equal(streakFor(studyHistory(old),date).current,1);
  old.attempts[0].correct=true;
  assert.equal(streakFor(studyHistory(old),date).current,2);
  const {mergeProgress}=require("../src/lib/progress-merge.ts");
  const a={...old,studyCalendar:{[date]:"rest"}};
  const b={...old,studyCalendar:{[date]:"studied"}};
  assert.equal(mergeProgress(old,a,b).studyCalendar[date],"studied");
  assert.equal(mergeCalendars(a.studyCalendar,b.studyCalendar)[date],"studied");
  assert.deepEqual(readProgress(JSON.stringify({...old,studyCalendar:{"2026-02-30":"rest",[date]:"studied"}})).studyCalendar,b.studyCalendar);
});
test("credit requires a checked solution or completed lesson, not starting a run, skipping or opening hints",()=>{
  const exam=emptyProgress().examPreparation;
  const practice=item=>({...exam,practiceRuns:{a:{id:"a",items:[item]}}});
  const wrong=practice({outcome:"miss",solved:false});
  const corrected=practice({outcome:"miss",solved:true});
  assert.equal(hasExamCredit(exam,practice({hint:true})),false);
  assert.equal(hasExamCredit(exam,practice({skipped:true})),false);
  assert.equal(hasExamCredit(exam,wrong),false);
  assert.equal(hasExamCredit(wrong,corrected),true);
  assert.equal(hasExamCredit(corrected,structuredClone(corrected)),false);
  const {examTopics}=require("../src/lib/exam-lessons.ts");
  for(const topics of Object.values(examTopics)){
    const lesson=topics[0], q=lesson.practice[0];
    assert.equal(hasExamCredit(exam,{...exam,answers:{[q.id]:String(q.answer)}}),true);
    const answers=Object.fromEntries([...lesson.practice,...lesson.check].map(q=>[q.id,"-99999"]));
    assert.equal(hasExamCredit(exam,{...exam,answers}),true);
  }
});
const { readNote, writeNote, noteSchema } = require("../src/lib/workspace/note-document.ts");

test("visual notebook reopens legacy formulas, formatted notes and lesson links without losing their structure", () => {
  const body = [
    "# Дискриминант", "", "**Считаем** $D=b^2-4ac$ и *сравниваем* с нулём.",
    "- ***Два корня***", "1. Формула", "$$", "x=\\frac{-b\\pm\\sqrt{D}}{2a}", "$$",
    "[Урок](/learn/quadratic)", "", "Затем $x^2$ и $\\sqrt{9}$."
  ].join("\n");
  const doc = readNote(body);
  doc.check();
  assert.equal(doc.child(2).child(2).type.name, "formula");
  assert.equal(doc.child(2).child(2).attrs.latex, "D=b^2-4ac");
  assert.equal(doc.child(3).child(0).marks.length, 2);
  assert.equal(doc.child(5).type.name, "equation");
  assert.equal(doc.child(6).firstChild.marks[0].attrs.href, "/learn/quadratic");
  assert.ok(doc.eq(readNote(writeNote(doc))));
  const p = emptyProgress();
  p.workspace.notes.push({...note(),body:writeNote(doc)});
  assert.ok(doc.eq(readNote(readProgress(JSON.stringify(p)).workspace.notes[0].body)));
});

test("visual notebook keeps literal punctuation, blank lines, unclosed blocks and unsafe links as text", () => {
  const s=noteSchema;
  const doc=s.node("doc",null,["# не заголовок","- текст","1. текст","", "x * y * z, $5, $6, [a](b), &#42;"].map(
    text=>s.node("paragraph",null,text?s.text(text):null)
  ));
  assert.ok(doc.eq(readNote(writeNote(doc))));
  const unsafe=readNote("[bad](javascript:alert(1))\n$$\nнедописано");
  assert.equal(unsafe.firstChild.firstChild.marks.length,0);
  assert.ok(unsafe.eq(readNote(writeNote(unsafe))));
  assert.equal(readNote("$$x^2$$").lastChild.type.name,"paragraph");
});

test("lesson imports render as an editable block followed by the original link", () => {
  for (const lesson of lessons) {
    if(!lesson.formula)continue;
    const doc=readNote("# "+lesson.title+"\n\n$$\n"+lesson.formula+"\n$$\n\n[Урок](/learn/"+lesson.id+")\n\n");
    assert.equal(doc.child(2).attrs.latex,lesson.formula.trim());
    assert.ok(doc.eq(readNote(writeNote(doc))));
  }
});
const stamp = "2026-11-17T10:00:00.000Z";
function note(id = "n1") {
  return {
    id,
    title: "Discriminant",
    body: "$D=b^2-4ac$",
    category: "Algebra",
    tags: ["exam"],
    topicIds: ["quadratic"],
    favorite: true,
    createdAt: stamp,
    updatedAt: stamp,
  };
}
function savedProblem(id = "p1", sourceProblemId = null) {
  return {
    ...note(id),
    prompt: "Find a root",
    formula: "x^2=4",
    solution: "$x=2$ or $x=-2$",
    notes: "Both roots matter",
    difficulty: "basic",
    source: "Notebook",
    sourceProblemId,
    status: "review",
    reviewEnabled: true,
    reviewRequestedOn: "2026-11-17",
  };
}

test("Workspace migrates old saves without altering lessons, attempts, tasks or legacy graphs", () => {
  const p = emptyProgress();
  delete p.workspace;
  delete p.workspaceLocale;
  p.graphs = [{ id: "old", title: "Old graph", expressions: ["a*x"], a: 2 }];
  p.completedLessons.quadratic = "2026-11-16";
  const migrated = readProgress(JSON.stringify(p));
  assert.deepEqual(migrated.workspace, emptyWorkspace());
  assert.deepEqual(migrated.graphs, p.graphs);
  assert.deepEqual(migrated.completedLessons, p.completedLessons);
  assert.equal(migrated.workspaceLocale, "ru");
});
test("Workspace preserves documents and collection membership, rejects damaged data", () => {
  const ws = emptyWorkspace();
  ws.notes = [note()];
  ws.problems = [savedProblem()];
  ws.collections = [{ id: "c1", title: "Roots", createdAt: stamp }];
  ws.collectionItems = [{ collectionId: "c1", problemId: "p1" }];
  ws.recent = [
    { kind: "problem", id: "p1", at: stamp },
    { kind: "note", id: "n1", at: stamp },
  ];
  assert.deepEqual(readWorkspace(JSON.parse(JSON.stringify(ws))), ws);
  const removed = removeMaterial(ws, "problem", "p1");
  assert.equal(removed.notes.length, 1);
  assert.equal(removed.collections.length, 1);
  assert.equal(removed.collectionItems.length, 0);
  assert.equal(removed.recent.length, 1);
  assert.equal(ws.problems.length, 1);
  assert.deepEqual(mergeWorkspace(ws, ws), ws);
  const guest = emptyWorkspace();
  guest.notes = [note("n2")];
  assert.equal(mergeWorkspace(ws, guest).notes.length, 2);
  const full = emptyWorkspace();
  full.notes = Array.from({ length: 100 }, (_, i) => note(String(i)));
  assert.throws(() => mergeWorkspace(full, guest));
  assert.equal(full.notes.length, 100);
  for (const broken of [
    { ...ws, notes: [{ ...note(), body: null }] },
    { ...ws, notes: [note(), note()] },
    { ...ws, collectionItems: [{ collectionId: "missing", problemId: "p1" }] },
    {
      ...ws,
      problems: [{ ...savedProblem(), reviewRequestedOn: "2026-02-31" }],
    },
    { ...ws, problems: [{ ...savedProblem(), solution: "a".repeat(20001) }] },
  ])
    assert.throws(() => readWorkspace(broken));
  const p = emptyProgress();
  p.workspace = ws;
  p.workspaceLocale = "kk";
  p.graphs = [
    {
      id: "g",
      title: "Parameters",
      expressions: ["a*x^2+b*x+c"],
      a: 2,
      b: -3,
      c: 1,
      description: "Roots",
      topicIds: ["quadratic"],
      createdAt: stamp,
      updatedAt: stamp,
    },
  ];
  assert.deepEqual(readProgress(JSON.stringify(p)), p);
  const active = addActivity(ws, {
    kind: "note",
    id: "n1",
    at: stamp,
    action: "edited",
  });
  assert.equal(
    addActivity(active, {
      kind: "note",
      id: "n1",
      at: "2026-11-17T10:00:01Z",
      action: "edited",
    }).activity.length,
    1,
  );
});
test("Notebook safely parses math, formatting, lists and links without interpreting HTML", () => {
  for (const unsafe of [
    "javascript:alert(1)",
    "data:text/html,<svg>",
    "//evil.test",
    "/\\evil.test",
    "java\nscript:alert(1)",
  ])
    assert.equal(safeHref(unsafe), null);
  assert.equal(safeHref("/workspace/lab/id"), "/workspace/lab/id");
  assert.equal(safeHref("https://example.com"), "https://example.com/");
  assert.equal(
    inlineTokens("[bad](javascript:alert(1))").some((t) => t.kind === "link"),
    false,
  );
  assert.deepEqual(inlineTokens("<img src=x onerror=alert(1)>"), [
    { kind: "text", text: "<img src=x onerror=alert(1)>" },
  ]);
  const parsed = textBlocks(
    "# Heading\n\nA **bold** $x^2$ idea.\n\n- one\n- two\n\n1. first\n2. second\n\n$$\n\\frac{1}{2}\n$$",
  );
  assert.deepEqual(
    parsed.map((b) => b.kind),
    ["heading", "paragraph", "list", "list", "math"],
  );
  assert.equal(parsed[2].ordered, false);
  assert.equal(parsed[3].ordered, true);
  assert.equal(parsed[4].text, "\\frac{1}{2}");
  assert.equal(textBlocks("$$\nx^2")[0].kind, "paragraph");
  assert.equal(insertMarkup("abc", 1, 2, "**", "**").value, "a**b**c");
  for (const tex of [
    "\\frac{1}{2}",
    "x^{2}",
    "\\sqrt{x}",
    "\\sum_{k=1}^{n} k",
    "\\int_0^1 x^2\\,dx",
    "\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix}",
  ])
    assert.doesNotThrow(() =>
      katex.renderToString(tex, { throwOnError: true, trust: false }),
    );
  const unsafe = katex.renderToString("\\href{javascript:alert(1)}{click}", {
    trust: false,
    strict: "ignore",
  });
  assert.ok(!unsafe.includes('href="javascript:'));
});
test("One revision queue deduplicates Practice saves and isolates personal self-assessment from grades", () => {
  const p = emptyProgress();
  p.workspace.problems = [
    savedProblem(),
    savedProblem("practice-quadratic-roots", "quadratic-roots"),
  ];
  p.attempts = [
    {
      id: "a1",
      problemId: "quadratic-roots",
      correct: true,
      date: "2026-11-16",
    },
  ];
  let queue = revisionQueue(p, "2026-11-17");
  assert.equal(queue.length, 2);
  assert.equal(queue.filter((r) => r.id === "quadratic-roots").length, 1);
  assert.equal(queue.find((r) => r.id === "saved:p1").ready, true);
  p.workspace.problems[0].reviewRequestedOn = null;
  p.attempts.push({
    id: "a2",
    problemId: "saved:p1",
    correct: true,
    date: "2026-11-17",
  });
  queue = revisionQueue(p, "2026-11-17");
  assert.equal(queue.find((r) => r.id === "saved:p1").due, "2026-11-18");
  assert.equal(courseAttempts(p).length, 1);
  assert.equal(weeklyReport(p, "2026-11-17").solved, 1);
  p.workspace.problems[0].reviewEnabled = false;
  assert.equal(revisionQueue(p, "2026-11-17").length, 1);
});
test("Math Lab evaluates three independent parameters and keeps old calls valid", () => {
  const fn = compileExpression("a*x^2+b*x+c");
  assert.equal(fn(2, 3, 4, 5), 25);
  assert.equal(fn(2, 3, -4, 5), 9);
  assert.equal(compileExpression("a*x")(2, 3), 6);
});
test("graph parser permits school formulas and rejects code/assignments", () => {
  assert.equal(compileExpression("a*x^2+1")(3, 2), 19);
  assert.ok(Math.abs(compileExpression("sin(pi/2)")(0, 1) - 1) < 1e-10);
  assert.equal(compileExpression("y=log(e)")(0, 1), 1);
  assert.ok(Number.isNaN(compileExpression("1/x")(0, 1)));
  assert.ok(Number.isNaN(compileExpression("sqrt(x)")(-1, 1)));
  for (const source of [
    "x=4",
    "f(x)=x",
    "[1,2]",
    'import("fs")',
    "x.constructor",
    "100!",
    "sum(1,2)",
    "random()",
  ])
    assert.throws(() => compileExpression(source));
});
test("old progress migrates and malformed saves are rejected", () => {
  const old = emptyProgress();
  delete old.soundMuted;
  old.soundEnabled = false;
  delete old.soundVolume;
  delete old.graphs;
  delete old.lastLesson;
  old.completedLessons.quadratic = "2026-11-15";
  const result = readProgress(JSON.stringify(old));
  assert.equal(readProgress(null).soundMuted, false);
  assert.equal(result.soundMuted, false);
  assert.equal(result.soundVolume, 0.25);
  const muted = { ...result, soundMuted: true, soundVolume: 0.5 };
  assert.deepEqual(readProgress(JSON.stringify(muted)), muted);
  assert.deepEqual(result.graphs, []);
  assert.equal(result.completedLessons.quadratic, "2026-11-15");
  assert.throws(() => readProgress('{"version":2}'));
  const malformed = emptyProgress();
  malformed.attempts = [
    { id: "1", problemId: "x", correct: true, date: "2026-02-30" },
  ];
  assert.throws(() => readProgress(JSON.stringify(malformed)));
});
test("all school and olympiad lessons, linked tasks, examples and formulas are valid", () => {
  assert.equal(lessons.length, 29);
  assert.equal(problems.length, 100);
  assert.equal(new Set(lessons.map((l) => l.id)).size, 29);
  assert.equal(new Set(problems.map((p) => p.id)).size, 100);
  let count = 0;
  function formulas(value) {
    if (!value || typeof value !== "object") return;
    for (const [k, v] of Object.entries(value)) {
      if (k === "formula" && typeof v === "string") {
        katex.renderToString(v, {
          throwOnError: true,
          strict: "error",
          trust: false,
        });
        count++;
      } else formulas(v);
    }
  }
  for (const l of lessons) {
    assert.equal(l.examples.length, 2);
    assert.ok(l.theory.steps.length >= 5);
    for (const id of l.problemIds)
      assert.equal(problems.find((p) => p.id === id).lessonId, l.id);
  }
  for (const p of problems) {
    assert.ok(Number.isFinite(p.answer));
    assert.ok(p.explanation.steps.length >= 4);
  }
  formulas(lessons);
  formulas(problems);
  assert.ok(count > 350);
  assert.equal(
    problems.find((p) => p.id === "log-value").answer,
    Math.log2(1 / 16),
  );
  assert.equal(
    problems.find((p) => p.id === "sequence-sum").answer,
    [2, 5, 8, 11, 14, 17, 20, 23].reduce((a, b) => a + b),
  );
});

const {
  revisionQueue,
  weeklyReport,
  achievements,
  topicProgress,
  lessonBlocks,
} = require("../src/lib/learning.ts");
test("redesign preserves old saves and validates new preferences", () => {
  const old = emptyProgress();
  delete old.focusMode;
  delete old.lessonPositions;
  old.tasks = [
    {
      id: "t",
      title: "My plan",
      date: "2026-11-16",
      minutes: 20,
      category: "Теория",
      done: false,
    },
  ];
  old.attempts = [
    {
      id: "a",
      problemId: "quadratic-roots",
      date: "2026-11-16",
      correct: true,
    },
  ];
  const restored = readProgress(JSON.stringify(old));
  assert.equal(restored.focusMode, false);
  assert.deepEqual(restored.lessonPositions, {});
  assert.deepEqual(restored.tasks, old.tasks);
  assert.deepEqual(restored.attempts, old.attempts);
  restored.focusMode = true;
  restored.lessonPositions = { quadratic: "theory-1" };
  assert.deepEqual(readProgress(JSON.stringify(restored)), restored);
  restored.lessonPositions = { quadratic: 88, derivative: "idea" };
  assert.deepEqual(readProgress(JSON.stringify(restored)).lessonPositions, {
    derivative: "idea",
  });
});
test("review uses spaced days, resets after an error and ignores same-day farming", () => {
  const p = emptyProgress();
  let id = 0;
  const attempt = (date, correct) =>
    p.attempts.push({
      id: String(++id),
      problemId: "quadratic-roots",
      date,
      correct,
      answer: "3", hintsUsed: 0, solutionViewed: false,
      independent: !p.attempts.some(a => a.problemId === "quadratic-roots" && a.date === date),
    });
  assert.deepEqual(revisionQueue(p, "2026-11-16"), []);
  attempt("2026-11-16", false);
  assert.equal(revisionQueue(p, "2026-11-16")[0].ready, true);
  attempt("2026-11-16", true);
  attempt("2026-11-16", true);
  assert.equal(revisionQueue(p, "2026-11-16")[0].due, "2026-11-17");
  assert.equal(revisionQueue(p, "2026-11-16")[0].ready, false);
  attempt("2026-11-17", true);
  assert.equal(revisionQueue(p, "2026-11-17")[0].due, "2026-11-18");
  attempt("2026-11-20", true);
  assert.equal(revisionQueue(p, "2026-11-20")[0].due, "2026-11-23");
  attempt("2026-11-21", false);
  assert.equal(revisionQueue(p, "2026-11-21")[0].due, "2026-11-21");
  attempt("2026-11-21", true);
  assert.equal(revisionQueue(p, "2026-11-21")[0].due, "2026-11-22");
});
test("weekly reports and achievements reflect actual learning", () => {
  const p = emptyProgress();
  assert.ok(achievements(p).every((a) => !a.earned));
  p.completedLessons.quadratic = "2026-11-16";
  p.attempts = [
    {
      id: "1",
      problemId: "quadratic-roots",
      date: "2026-11-10",
      correct: false,
    },
    {
      id: "2",
      problemId: "quadratic-roots",
      date: "2026-11-11",
      correct: true,
    },
    {
      id: "3",
      problemId: "quadratic-double",
      date: "2026-11-16",
      correct: true,
    },
    {
      id: "4",
      problemId: "quadratic-double",
      date: "2026-11-16",
      correct: true,
    },
    { id: "5", problemId: "log-value", date: "2026-11-09", correct: true },
  ];
  assert.deepEqual(weeklyReport(p, "2026-11-16"), {
    days: 3,
    lessons: 1,
    solved: 2,
    attempts: 4,
  });
  assert.equal(topicProgress(p, "quadratic", "2026-11-16").state, "learning");
  assert.deepEqual(
    achievements(p).map((a) => a.earned),
    [true, false, true, false],
  );
});
test("lesson blocks preserve all theory and examples in each explanation mode", () => {
  for (const lesson of lessons)
    for (const level of ["foundations", "standard", "advanced"]) {
      const blocks = lessonBlocks(lesson, level);
      assert.equal(new Set(blocks.map((b) => b.id)).size, blocks.length);
      assert.equal(
        blocks.filter((b) => b.kind === "example").length,
        lesson.examples.length,
      );
      assert.equal(
        blocks
          .filter((b) => b.kind === "theory")
          .flatMap((b) =>
            lesson.theory.steps.slice(b.index * 2, b.index * 2 + 2),
          ).length,
        lesson.theory.steps.length,
      );
      assert.equal(
        blocks.some((b) => b.kind === "foundations"),
        level === "foundations",
      );
      assert.equal(
        blocks.some((b) => b.kind === "advanced"),
        level === "advanced",
      );
    }
});

test("visit art draws all six once per cycle, including after storage errors", () => {
  const { pickDesign, visitDesign } = require("../src/lib/visit-art.ts");
  for (const seed of [null, "{", "null", '{"last":5,"remaining":[5,5,77,"3"]}']) {
    let saved = seed;
    let previous;
    for (let cycle = 0; cycle < 4; cycle++) {
      const seen = new Set();
      for (let i = 0; i < 6; i++) {
        const draw = pickDesign(saved, () => cycle % 2 ? 0 : .999);
        assert.notEqual(draw.last, previous);
        seen.add(draw.last);
        previous = draw.last;
        saved = JSON.stringify(draw);
      }
      assert.deepEqual([...seen].sort(), [1, 2, 3, 4, 5, 6]);
    }
  }
  assert.equal(visitDesign(), visitDesign());
});
