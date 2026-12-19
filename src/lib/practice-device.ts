import {readPractice, type PracticeRun} from "./practice-run";
import type {Progress} from "./progress-data";

// Pages and the account API deploy separately. Older APIs accept the payload
// but discard unknown fields. Keep only the new rounds in this per-user store.
type Store = Pick<Storage, "getItem" | "setItem">;
type Runs = Record<string,PracticeRun>;
export const deviceKey = (id:string) => "ornek-study-account-rounds-v1:"+id;

function stored(store:Store, id:string):Runs {
  const raw=store.getItem(deviceKey(id));
  return raw===null?{}:readPractice(JSON.parse(raw));
}
function combine(base:Runs, extra:Runs){
  const merged={...base};
  for(const [key,r] of Object.entries(extra)){
    if(!merged[key]||r.updated>merged[key].updated)merged[key]=r;
  }
  return merged;
}
export function restoreRounds(store:Store,id:string,progress:Progress):Progress {
  const runs=stored(store,id);
  if(!Object.keys(runs).length)return progress;
  return {...progress,examPreparation:{...progress.examPreparation,
    practiceRuns:combine(progress.examPreparation.practiceRuns??{},runs)}};
}
export function saveRounds(store:Store,id:string,progress:Progress){
  const runs=progress.examPreparation.practiceRuns;
  if(!runs)return;
  const previous=stored(store,id);
  store.setItem(deviceKey(id),JSON.stringify(combine(previous,runs)));
}
