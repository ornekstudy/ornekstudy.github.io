import { combineSupport, readProgress, type PracticeSupport, type Progress } from "./progress-data";

// The server normalizes progress before writing it. Hash the same representation so
// a reload can recognize a PUT that committed before its response reached this tab.
export async function progressDigest(value: Progress): Promise<string> {
  const normalized = readProgress(JSON.stringify(value));
  const bytes = new TextEncoder().encode(JSON.stringify(normalized));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function recoverProgress(base: Progress, local: Progress, remote: Progress,
  baseRevision: number, remoteRevision: number, submitted: readonly string[], choice?: "local" | "remote") {
  if (remoteRevision === baseRevision + 1 && submitted.length && submitted.includes(await progressDigest(remote))) {
    return local;
  }
  return mergeProgress(base, local, remote, choice);
}

export class ProgressConflict extends Error {
  constructor(public paths: string[]) {
    super("В двух вкладках изменено одно и то же поле. Скачай копию и выбери, какие правки этого поля сохранить. Остальные изменения будут объединены.");
  }
}

/** Three-way merge relative to the last acknowledged server save.
 * Deletions stay deleted unless the other side edited the same item.
 * No last-write-wins for student text: overlapping edits require a choice.
 */
export function mergeProgress(base: Progress, local: Progress, remote: Progress, choice?: "local" | "remote"): Progress {
  const conflicts: string[] = [];
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
  const key = (v: unknown): string | null => {
    if (!object(v)) return null;
    if (typeof v.id === "string") return String(v.kind ?? "") + ":" + v.id + (v.action ? ":" + v.action + ":" + v.at : "");
    if (v.collectionId && v.problemId) return v.collectionId + ":" + v.problemId;
    return null;
  };
  const merge = (b: unknown, l: unknown, r: unknown, path: string): unknown => {
    if (same(l, b)) return r;
    if (same(r, b) || same(l, r)) return l;
    if (path.startsWith("progress.studyCalendar.") && (l==="studied"||r==="studied")) return "studied";
    if (/^progress\.practiceSupport\.[^.]+$/.test(path))
      return combineSupport(l as PracticeSupport | undefined, r as PracticeSupport | undefined);
    if (path.endsWith(".updatedAt") || path.endsWith(".at"))
      return [l, r].sort().at(-1);
    if (object(l) && object(r) && (object(b) || b === undefined)) {
      const before = object(b) ? b : {};
      return Object.fromEntries([...new Set([...Object.keys(before), ...Object.keys(l), ...Object.keys(r)])]
        .map(k => [k, merge(before[k], l[k], r[k], path + "." + k)])
        .filter(([, v]) => v !== undefined));
    }
    if (Array.isArray(l) && Array.isArray(r) && Array.isArray(b) && [...b, ...l, ...r].every(v => key(v) !== null)) {
      const index = (a: unknown[]) => new Map(a.map(v => [key(v)!, v]));
      const bm = index(b), lm = index(l), rm = index(r);
      const values = [...new Set([...bm.keys(), ...lm.keys(), ...rm.keys()])]
        .map(k => merge(bm.get(k), lm.get(k), rm.get(k), path + "." + k))
        .filter(v => v !== undefined);
      if (path === "progress.attempts") return values.sort((a, z) => {
        const x = a as Record<string, string>, y = z as Record<string, string>;
        return x.date.localeCompare(y.date) || (x.answeredAt ?? "").localeCompare(y.answeredAt ?? "") || x.id.localeCompare(y.id);
      });
      if (path === "progress.workspace.recent" || path === "progress.workspace.activity")
        return values.sort((a, z) => String((z as Record<string, unknown>).at).localeCompare(String((a as Record<string, unknown>).at))).slice(0, path.endsWith("recent") ? 20 : 40);
      return values;
    }
    conflicts.push(path);
    return choice === "remote" ? r : l;
  };
  const merged = merge(base, local, remote, "progress");
  if (conflicts.length && !choice) throw new ProgressConflict(conflicts);
  try { return readProgress(JSON.stringify(merged)); }
  catch {
    throw new Error("Объединённые данные превышают лимит или содержат несовместимые связи. Скачай копию прогресса и освободи место в Workspace, затем повтори сохранение.");
  }
}
