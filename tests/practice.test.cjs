require("./register.cjs");
const {test}=require("node:test");
const assert=require("node:assert/strict");
const katex=require("katex");
const bank=require("../src/lib/practice-bank");
const p=require("../src/lib/practice-run");
const {readPreparation,emptyPreparation,trackIds,importGuestPreparation}=require("../src/lib/exams");
const {emptyProgress,readProgress,hasStudyData}=require("../src/lib/progress-data");
const {mergeProgress}=require("../src/lib/progress-merge");
const settings={direction:"sat-math",topics:["linear-functions","linear-equations"],minutes:5,length:5,level:"adaptive"};
const base={topic:"linear-equations",level:2,seed:1234};
test("hosted account fallback isolates users, survives older servers and preserves newer results",()=>{
  const {restoreRounds,saveRounds}=require("../src/lib/practice-device");
  const data=new Map();
  const store={getItem:key=>data.get(key)??null,setItem:(key,s)=>data.set(key,s)};
  const empty=emptyProgress();
  const withRun=r=>({...empty,examPreparation:p.storePractice(empty.examPreparation,r)});
  const first=bank.startPractice(settings,[],1000);
  const done={...first,updated:2000,finished:2000};
  const other=bank.startPractice(settings,[],3000);
  saveRounds(store,"user-a",withRun(done));
  saveRounds(store,"user-a",withRun(first));
  saveRounds(store,"user-a",withRun(other));
  const restored=restoreRounds(store,"user-a",empty);
  assert.equal(restored.examPreparation.practiceRuns[first.id].finished,2000);
  assert.equal(restored.examPreparation.practiceRuns[other.id].started,3000);
  assert.equal(restoreRounds(store,"user-b",empty),empty);
  const newer={...done,finished:4000,updated:4000};
  assert.equal(restoreRounds(store,"user-a",withRun(newer)).examPreparation.practiceRuns[first.id].finished,4000);
  assert.deepEqual(Object.keys(JSON.parse([...data.values()][0])).sort(),[first.id,other.id].sort());
});
test("practice scoring keeps retries separate, counts first answers only, excludes unused endless slots",()=>{
  const first=p.attempt(base,"2",false);
  const corrected=p.attempt({...first,hint:true},"3",true);
  assert.equal(corrected.first,"2");assert.equal(corrected.outcome,"miss");assert.equal(corrected.solved,true);
  const help=p.attempt({...base,hint:true},"4",true),solo=p.attempt(base,"4",true);
  assert.equal(p.attempt(solo,"3",false),solo);
  const items=[solo,help,corrected,{...base,skipped:true},base];
  assert.deepEqual(p.result({items,length:5}),{solo:1,help:1,miss:1,skipped:2,answered:3,total:5,percent:20});
  assert.equal(p.result({items,length:0}).percent,25);
  assert.equal(p.result({items:[base],length:5}).percent,null);
  assert.equal(p.result({items:[{...base,skipped:true}],length:0}).percent,null);
  assert.equal(p.result({items:[solo,solo,corrected],length:0}).percent,67);
});
test("practice adaptive step, weak skills and time limit",()=>{
  const a=p.attempt(base,"3",true),b=p.attempt(base,"4",false);
  assert.equal(p.difficulty("adaptive",[]),2);
  assert.equal(p.difficulty("adaptive",[a,a]),3);
  assert.equal(p.difficulty("adaptive",[a,b]),1);
  assert.equal(p.difficulty("adaptive",[{...a,level:1},a]),2);
  assert.equal(p.difficulty("adaptive",[{...a,outcome:"help",level:3}]),2);
  assert.deepEqual(p.weakTopics([{items:[b,a]}]),[]);
  assert.deepEqual(p.weakTopics([{items:[b]},{items:[a]}]),[base.topic]);
  const r=bank.startPractice(settings,[],1000);
  assert.equal(p.endTime(r,300999),undefined);assert.equal(p.endTime(r,301401),301000);
  assert.equal(p.endTime({...r,minutes:0},1e8),undefined);assert.equal(p.endTime({...r,finished:1100},1e8),1100);
});
test("practice persistence, guest import, old data and simultaneous series",()=>{
  const r=bank.startPractice(settings,[],1000);
  r.items=[p.attempt(base,"4",false),{...base,seed:1111,hint:true}];
  const old=emptyPreparation(),saved=p.storePractice(old,r);
  assert.deepEqual(readPreparation(old),old);
  const before=emptyProgress(),guest={...before,examPreparation:saved};
  assert.equal(hasStudyData(guest),true);
  assert.deepEqual(readProgress(JSON.stringify(guest)).examPreparation,saved);
  assert.deepEqual(importGuestPreparation(old,saved).practiceRuns[r.id],r);
  const other=bank.startPractice(settings,[],12345);
  const merged=mergeProgress(before,guest,{...before,examPreparation:p.storePractice(old,other)});
  assert.equal(p.practiceHistory(merged.examPreparation).length,2);
  for(const patch of [{minutes:-1},{items:[]},{direction:"unknown"},{items:[{...base,seed:-2}]}]){
    assert.throws(()=>readPreparation(p.storePractice(old,{...r,...patch})));
  }
});
test("practice expanded expressions, unordered roots, numeric fractions and figures",()=>{
  const eq=bank.problem({...base,seed:0},"sat-math","ru");
  assert.equal(bank.check(eq,"4 + 2*x"),true);assert.equal(bank.check(eq,"2х + 4"),true);
  assert.equal(bank.check(eq,"4x+2"),false);assert.equal(bank.check(eq,"2x;alert()"),null);
  const roots=bank.problem({...base,seed:0,topic:"quadratic"},"grade10","ru");
  assert.equal(bank.check(roots,"4|2"),true);assert.equal(bank.check(roots,"2"),false);
  for(const [direction,topic,seed,answer] of [
    ["sat-math","sat-right",5,"7/2"],["sat-math","linear-functions",0,"1"],["unt-literacy","frequency-tables",0,"2/7"],
    ["unt-literacy","chart-parts",0,"4"],["grade11","derivative",0,"4x+2"]]){
    const q=bank.problem({...base,topic,seed},direction,"ru");
    assert.equal(bank.check(q,answer),true,topic);
    assert.equal(bank.check(q,"1/0"),null);
  }
});
test("practice catalog covers all seven directions, generates readable formulas and solvable prompts",()=>{
  let count=0;
  for(const direction of [...trackIds,...p.schoolIds]){
    const topics=bank.catalog(direction,"ru").flatMap(c=>c.topics);
    for(const {id:topic} of topics){
      count++;
      for(let seed=0;seed<72;seed++){
        const item={topic,seed:seed*241,level:1+seed%3};
        const q=bank.problem(item,direction,"ru");
        assert.ok(q.prompt&&q.hint&&q.steps.length,topic);
        if(direction==="sat-math")assert.doesNotMatch(q.prompt,/[а-яё]/i);
        assert.equal(bank.check(q,bank.shownAnswer(q).replaceAll(", ","|")),true,topic);
        if(q.options)assert.equal(new Set(q.options).size,q.options.length);
        if(seed<6)for(const formula of [q.formula,...q.steps.map(s=>s.formula)])if(formula)katex.renderToString(formula,{strict:"ignore",throwOnError:true});
      }
    }
  }
  assert.equal(count,102);
});
test("practice multi-topic rotation and fresh problems in a second round",()=>{
  const items=[];const random=()=>0.123;
  for(let i=0;i<10;i++)items.push(bank.nextItem(settings,items,[],random));
  assert.equal(items.filter(i=>i.topic===settings.topics[0]).length,5);
  const seen=new Set(items.map(i=>bank.fingerprint(i,settings.direction)));
  assert.equal(seen.size,10);
  assert.ok(!seen.has(bank.fingerprint(bank.nextItem(settings,[],items,random),settings.direction)));
});
