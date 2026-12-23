"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  mergeWorkspace,
  type WorkspaceData,
  type WorkspaceLocale,
} from "./workspace/data";
import { todayKey } from "./dates";
import { editedSchedule, hasExamCredit, mergeCalendars, studyHistory, withStudyDay, withWeek } from "./streak";
import { accountsOrigin } from "./published-site";
import { restoreRounds, saveRounds } from "./practice-device";
import type { ExplanationLevel } from "./content-types";
import { mergeProgress, progressDigest, recoverProgress, ProgressConflict } from "./progress-merge";
import { importGuestPreparation, readPreparation, type ExamPreparation } from "./exams";
import {
  emptyProgress,
  hasStudyData,
  readProgress,
  combineSupport,
  type Progress,
  type Task,
  type Theme,
  type AttemptEvidence,
} from "./progress-data";
export type { Progress, Task, Attempt, Theme } from "./progress-data";
const STORAGE_KEY = "ornek-study-progress-v1";
const DRAFT_KEY = "ornek-study-pending-v1:";
const GUEST_IMPORT_KEY = "ornek-study-guest-import-seen:";
type GuestImportState = "none" | "offer" | "available";

function guestImportState(userId: string): GuestImportState {
  try {
    const guest = readProgress(localStorage.getItem(STORAGE_KEY));
    if (hasStudyData(guest)) return localStorage.getItem(GUEST_IMPORT_KEY + userId) ? "available" : "offer";
  } catch {
    // An unreadable guest save must not prevent using the signed-in account.
  }
  return "none";
}
function initialAccountLocale(progress: Progress): WorkspaceLocale {
  try {
    return readProgress(localStorage.getItem(STORAGE_KEY)).workspaceLocale;
  } catch {
    // A guest-storage failure must not prevent opening an account.
    return progress.workspaceLocale;
  }
}

type SyncStatus = "loading" | "savedDevice" | "savedAccount" | "saving" | "unsaved";
type Context = {
  progress: Progress;
  devicePractice: boolean;
  ready: boolean;
  storageError: string | null;
  syncStatus: SyncStatus;
  saveTask: (task: Task) => void;
  addPlan: (tasks: Omit<Task,"id">[],from:string) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  completeLesson: (id: string) => void;
  recordAttempt: (id: string, correct: boolean, evidence?: AttemptEvidence) => void;
  recordSupport: (id: string, hintsUsed: number, solutionViewed: boolean) => void;
  setSolutionMode: (mode: Progress["solutionMode"]) => void;
  conflict: boolean;
  resolveConflict: (choice: "local" | "remote") => void;
  exportProgress: () => void;
  setTheme: (theme: Theme) => void;
  setExplanationLevel: (level: ExplanationLevel) => void;
  setSound: (enabled: boolean, volume: number) => void;
  setLastLesson: (id: string) => void;
  setFocusMode: (enabled: boolean) => void;
  setLessonPosition: (id: string, block: string) => void;
  setGraphs: (graphs: Progress["graphs"]) => void;
  importGuest: () => boolean;
  guestImport: GuestImportState;
  dismissGuestImport: () => void;
  retrySave: () => void;
  updateWorkspace: (change: (data: WorkspaceData) => WorkspaceData) => void;
  setWorkspaceLocale: (locale: WorkspaceLocale) => void;
  updateExam: (change: (exam: ExamPreparation) => ExamPreparation, reviewSolved?:boolean) => void;
};
const ProgressContext = createContext<Context | null>(null);
export function ProgressProvider({
  children,
  userId,
}: {
  children: ReactNode;
  userId?: string;
}) {
  const [progress, setProgress] = useState(emptyProgress);
  const devicePractice = useRef(false);
  const [localOnly, setLocalOnly] = useState(false);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("loading");
  const [conflict, setConflict] = useState(false);
  const [guestImport, setGuestImport] = useState<GuestImportState>("none");
  const acknowledged = useRef(emptyProgress());
  // Compare the last validated payload before doing a full cross-tab merge.
  const guestPayload = useRef<string | null>(null);
  const current = useRef(progress),
    loaded = useRef(false),
    revision = useRef(0),
    pending = useRef<Progress | null>(null),
    submitted = useRef<string[]>([]),
    saving = useRef(false),
    active = useRef(true),
    unsaved = useRef(false),
    conflicted = useRef(false);
  const draftKey = DRAFT_KEY + (userId ?? "guest");
  const saveDraft = useCallback(() => {
    try {
      if (!unsaved.current) sessionStorage.removeItem(draftKey);
      else sessionStorage.setItem(draftKey, JSON.stringify({
        submitted: submitted.current,
        base: acknowledged.current,
        local: current.current,
        revision: revision.current,
      }));
    } catch {
      // Keep the in-memory draft and unload warning if browser storage is full.
    }
  }, [draftKey]);
  const flush = useCallback(async (choice?: "local" | "remote") => {
    if (!userId) {
      if (!pending.current) return;
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const merged = stored === guestPayload.current && !conflicted.current
          ? readProgress(JSON.stringify(current.current))
          : mergeProgress(acknowledged.current, current.current, readProgress(stored), choice);
        const serialized = JSON.stringify(merged);
        localStorage.setItem(STORAGE_KEY, serialized);
        guestPayload.current = serialized;
        current.current = merged;
        acknowledged.current = merged;
        setProgress(merged);
        pending.current = null;
        unsaved.current = false;
        saveDraft();
        conflicted.current = false;
        setConflict(false);
        setStorageError(null);
        setSyncStatus("savedDevice");
      } catch (e) {
        saveDraft();
        if (e instanceof ProgressConflict) {
          conflicted.current = true;
          setConflict(true);
        }
        setSyncStatus("unsaved");
        setStorageError(
          e instanceof ProgressConflict ? e.message : "Изменения не сохранены в браузере. Освободи место или скачай полную копию прогресса перед закрытием вкладки.",
        );
      }
      return;
    }
    if (saving.current || !pending.current || (conflicted.current && !choice)) return;
    saving.current = true;
    setSyncStatus("saving");
    let snapshot = pending.current;
    pending.current = null;
    try {
      for (let retry = 0; retry < 4; retry++) {
      if (devicePractice.current && snapshot.examPreparation.practiceRuns) {
        try {
          saveRounds(localStorage,userId,snapshot);
        } catch {
          throw new Error("Не удалось сохранить тренировку на устройстве. Проверь доступ к хранилищу браузера и повтори сохранение.");
        }
      }
      const digest = await progressDigest(snapshot);
      if (!submitted.current.includes(digest)) submitted.current.push(digest);
      saveDraft();
      const res = await fetch(accountsOrigin + "/api/progress", {
        credentials: "include",
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerId: userId,
          revision: revision.current,
          progress: snapshot,
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          const latest = await fetch(accountsOrigin + "/api/progress", { credentials: "include", cache: "no-store" });
          if (!latest.ok) throw new Error("Не удалось получить актуальное сохранение. Повтори попытку.");
          const remote = await latest.json();
          const fresh = readProgress(JSON.stringify(remote.progress));
          const remoteProgress = devicePractice.current && snapshot.examPreparation.practiceRuns
            ? restoreRounds(localStorage,userId,fresh) : fresh;
          // Include edits made while this request was in flight.
          const beforeMerge = current.current;
          const recovered = await recoverProgress(acknowledged.current, beforeMerge, remoteProgress,
            revision.current, remote.revision, submitted.current, choice);
          const merged = mergeProgress(beforeMerge, current.current, recovered, choice);
          submitted.current = [];
          revision.current = remote.revision;
          acknowledged.current = remoteProgress;
          current.current = merged;
          snapshot = merged;
          pending.current = null;
          saveDraft();
          if (active.current) setProgress(merged);
          continue;
        }
        throw new Error(result.error || "Не удалось сохранить прогресс.");
      }
      submitted.current = [];
      revision.current = result.revision;
      acknowledged.current = snapshot;
      conflicted.current = false;
      if (active.current) setConflict(false);
      if (active.current) {
        setStorageError(null);
        setSyncStatus(pending.current ? "saving" : "savedAccount");
      }
      unsaved.current = !!pending.current;
      saveDraft();
      return;
      }
      throw new Error("Сохранение часто меняется в другой вкладке. Закрой лишнюю вкладку и повтори сохранение.");
    } catch (e) {
      pending.current = current.current;
      saveDraft();
      if (e instanceof ProgressConflict) {
        conflicted.current = true;
        if (active.current) setConflict(true);
      }
      if (active.current) {
        setStorageError(
          e instanceof Error
            ? e.message
            : "Нет связи с сервером. Не закрывай страницу до сохранения.",
        );
        setSyncStatus("unsaved");
      }
    } finally {
      saving.current = false;
    }
  }, [userId, saveDraft]);
  useEffect(() => {
    active.current = true;
    let cancelled = false;
    async function load() {
      try {
        let restored: Progress;
        if (userId) {
          const res = await fetch(accountsOrigin + "/api/progress", { credentials: "include", cache: "no-store" });
          if (!res.ok)
            throw new Error("Не удалось загрузить аккаунт. Обнови страницу.");
          const result = await res.json();
          restored = readProgress(JSON.stringify(result.progress));
          if (accountsOrigin && !cancelled) {
            devicePractice.current = result.practiceVersion !== 1;
            setLocalOnly(devicePractice.current);
            // Preserve locally completed series when the account server catches up.
            try {
              restored = restoreRounds(localStorage,userId,restored);
            } catch {
              setStorageError("Не удалось открыть сохранённые на устройстве тренировки. Данные аккаунта доступны.");
            }
          }
          revision.current = result.revision;
          acknowledged.current = restored;
        } else {
          const stored = localStorage.getItem(STORAGE_KEY);
          restored = readProgress(stored);
          guestPayload.current = stored;
        }
        if (cancelled) return;
        acknowledged.current = restored;
        if (userId) setGuestImport(guestImportState(userId));
        // An untouched account borrows only the browser language until its first save.
        current.current = userId && revision.current === 0
          ? { ...restored, workspaceLocale: initialAccountLocale(restored) }
          : restored;
        setProgress(current.current);

        setSyncStatus(userId ? "savedAccount" : "savedDevice");
        const rawDraft = sessionStorage.getItem(draftKey);
        if (rawDraft) {
          const draft = JSON.parse(rawDraft);
          if (!Number.isSafeInteger(draft.revision) || draft.revision < 0 || !draft.base || !draft.local)
            throw new Error("Не удалось прочитать резервную копию правок этой вкладки.");
          const base = readProgress(JSON.stringify(draft.base));
          const local = readProgress(JSON.stringify(draft.local));
          try {
            const receipts = Array.isArray(draft.submitted) ? draft.submitted.filter((value: unknown) =>
              typeof value === "string" && /^[a-f0-9]{64}$/.test(value)) : [];
            const recovered = await recoverProgress(base, local, restored, draft.revision, revision.current, receipts);
            if (cancelled) return;
            current.current = recovered;
            submitted.current = revision.current === draft.revision ? receipts : [];
          } catch (e) {
            // Preserve both versions until the user resolves the overlap.
            current.current = local;
            acknowledged.current = base;
            revision.current = draft.revision;
            conflicted.current = true;
            setConflict(true);
            setStorageError(e instanceof Error ? e.message : "Выбери версию несохранённых правок.");
          }
          setProgress(current.current);
          pending.current = current.current;
          unsaved.current = true;
          setSyncStatus("unsaved");
          if (!conflicted.current) void flush();
        }
        loaded.current = true;
        setReady(true);
      } catch (e) {
        if (!cancelled) {
          setStorageError(
            e instanceof Error ? e.message : "Не удалось загрузить прогресс.",
          );
          // Do not overwrite an unreadable save with an empty profile.
        }
      }
    }
    void load();
    const interval = setInterval(() => {
      if (pending.current && !saving.current && !conflicted.current)
        void flush();
    }, 1500);
    const before = (e: BeforeUnloadEvent) => {
      if (unsaved.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const sync = (e: StorageEvent) => {
      if (!userId && e.key === STORAGE_KEY) {
        if (unsaved.current) {
          setStorageError(
            "В другой вкладке изменены данные. Текущие несохранённые изменения остаются здесь: экспортируй Workspace перед обновлением страницы.",
          );
          return;
        }
        try {
          const stored = localStorage.getItem(STORAGE_KEY);
          const value = readProgress(stored);
          guestPayload.current = stored;
          current.current = value;
          acknowledged.current = value;
          setProgress(value);
        } catch {
          setStorageError("Не удалось прочитать изменения из другой вкладки.");
        }
      }
    };
    window.addEventListener("beforeunload", before);
    window.addEventListener("storage", sync);
    return () => {
      cancelled = true;
      active.current = false;
      clearInterval(interval);
      window.removeEventListener("beforeunload", before);
      window.removeEventListener("storage", sync);
    };
  }, [userId, flush, draftKey]);
  useEffect(() => {
    if (!ready) return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const theme =
        progress.theme === "system"
          ? media.matches
            ? "dark"
            : "light"
          : progress.theme;
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [progress.theme, ready]);
  const update = useCallback(
    (change: (value: Progress) => Progress) => {
      if (!loaded.current) return;
      const next = change(current.current);
      if (next === current.current) return;
      current.current = next;
      setProgress(next);
      if (userId) {
        pending.current = next;
        unsaved.current = true;
        saveDraft();
        void flush();
      } else {
        pending.current = next;
        unsaved.current = true;
        if (!conflicted.current) void flush();
      }
    },
    [userId, flush, saveDraft],
  );
  const saveTask = useCallback(
    (task: Task) => {
      const cleaned = { ...task, title: task.title.trim() };
      if (
        !cleaned.title ||
        !Number.isFinite(cleaned.minutes) ||
        cleaned.minutes <= 0
      )
        return;
      update((value) => {
        const tasks = value.tasks.some((item) => item.id === cleaned.id)
          ? value.tasks.map((item) => (item.id === cleaned.id ? cleaned : item))
          : [...value.tasks, cleaned];
        return editedSchedule(value,tasks,cleaned.id,todayKey());
      });
    },
    [update],
  );

  const deleteTask = useCallback(
    (id: string) => {
      update((value) => editedSchedule(value,value.tasks.filter(task=>task.id!==id),id,todayKey()));
    },
    [update],
  );

  const toggleTask = useCallback(
    (id: string) => {
      update((value) => ({
        ...value,
        tasks: value.tasks.map((task) =>
          task.id === id ? { ...task, done: !task.done } : task,
        ),
      }));
    },
    [update],
  );

  const completeLesson = useCallback(
    (id: string) => {
      if (!id) return;
      update((value) =>
        Object.hasOwn(value.completedLessons, id)
          ? value
          : {
              ...value,
              completedLessons: { ...value.completedLessons, [id]: todayKey() },
            },
      );
    },
    [update],
  );

  const recordAttempt = useCallback(
    (problemId: string, correct: boolean, evidence?: AttemptEvidence) => {
      if (!problemId) return;
      update((value) => ({
        ...value,
        workspace: {
          ...value.workspace,
          problems: value.workspace.problems.map((p) =>
            (p.sourceProblemId ?? `saved:${p.id}`) === problemId
              ? { ...p, reviewRequestedOn: null, ...(p.sourceProblemId ? { status: correct ? "solved" as const : "review" as const } : {}) }
              : p,
          ),
        },
        attempts: [
          ...value.attempts,
          { id: crypto.randomUUID(), problemId, correct, date: todayKey(), answeredAt: new Date().toISOString(), ...evidence },
        ],
      }));
    },
    [update],
  );

  const recordSupport = useCallback((id: string, hintsUsed: number, solutionViewed: boolean) => {
    update(v => {
      const old = v.practiceSupport[id];
      const support = combineSupport(old, { date: todayKey(), hintsUsed, solutionViewed })!;
      if (old && JSON.stringify(old) === JSON.stringify(support)) return v;
      return { ...v, practiceSupport: { ...v.practiceSupport, [id]: support } };
    });
  }, [update]);

  const setTheme = useCallback(
    (theme: Theme) => {
      update((value) => ({ ...value, theme }));
    },
    [update],
  );

  const setExplanationLevel = useCallback(
    (explanationLevel: ExplanationLevel) => {
      update((value) => ({ ...value, explanationLevel }));
    },
    [update],
  );

  const setSound = useCallback(
    (soundEnabled: boolean, soundVolume: number) =>
      update((v) => ({ ...v, soundMuted: !soundEnabled, soundVolume })),
    [update],
  );
  const setLastLesson = useCallback(
    (lastLesson: string) =>
      update((v) => (v.lastLesson === lastLesson ? v : { ...v, lastLesson })),
    [update],
  );
  const setFocusMode = useCallback(
    (focusMode: boolean) => update((v) => ({ ...v, focusMode })),
    [update],
  );
  const setLessonPosition = useCallback(
    (id: string, block: string) =>
      update((v) =>
        v.lessonPositions[id] === block
          ? v
          : { ...v, lessonPositions: { ...v.lessonPositions, [id]: block } },
      ),
    [update],
  );
  const setGraphs = useCallback(
    (graphs: Progress["graphs"]) => update((v) => ({ ...v, graphs })),
    [update],
  );
  const updateWorkspace = useCallback(
    (change: (data: WorkspaceData) => WorkspaceData) =>
      update((v) => ({ ...v, workspace: change(v.workspace) })),
    [update],
  );
  const setWorkspaceLocale = useCallback(
    (workspaceLocale: WorkspaceLocale) =>
      update((v) => ({ ...v, workspaceLocale })),
    [update],
  );
  const updateExam = useCallback(
    (change: (exam: ExamPreparation) => ExamPreparation, reviewSolved=false) =>
      update(value => {
        const next=change(value.examPreparation);
        if(next===value.examPreparation)return value;
        const examPreparation=readPreparation(next);
        const today=todayKey();
        const earned=value.studyCalendar[today]!=="studied"&&(reviewSolved||hasExamCredit(value.examPreparation,next));
        return {...value,examPreparation,studyCalendar:earned?withStudyDay(value.studyCalendar,today):value.studyCalendar};
      }),
    [update],
  );
  const dismissGuestImport = useCallback(() => {
    if (!userId) return;
    setGuestImport(state => state === "offer" ? "available" : state);
    try {
      localStorage.setItem(GUEST_IMPORT_KEY + userId, "1");
    } catch {
      // A blocked browser store only means the offer can reappear next visit.
    }
  }, [userId]);
  const importGuest = useCallback(() => {
    if (!userId || !loaded.current) return false;
    try {
      const guest = readProgress(localStorage.getItem(STORAGE_KEY));
      const graphIds = new Set(
        [...current.current.graphs, ...guest.graphs].map((g) => g.id),
      );
      if (graphIds.size > 30)
        throw new Error(
          "После переноса получится больше 30 экспериментов. Освободи место в Math Lab; данные пока не изменены.",
        );
      update((v) => ({
        ...v,
        tasks: [
          ...v.tasks,
          ...guest.tasks.filter((t) => !v.tasks.some((x) => x.id === t.id)),
        ],
        attempts: [
          ...v.attempts,
          ...guest.attempts.filter(
            (t) => !v.attempts.some((x) => x.id === t.id),
          ),
        ],
        completedLessons: { ...guest.completedLessons, ...v.completedLessons },
        studyCalendar: mergeCalendars(studyHistory(v),studyHistory(guest)),
        examPreparation: importGuestPreparation(v.examPreparation, guest.examPreparation),
        practiceSupport: Object.fromEntries([...new Set([...Object.keys(guest.practiceSupport), ...Object.keys(v.practiceSupport)])].map(id => [id, combineSupport(guest.practiceSupport[id], v.practiceSupport[id])!])),
        workspace: mergeWorkspace(v.workspace, guest.workspace),
        lessonPositions: { ...guest.lessonPositions, ...v.lessonPositions },
        lastLesson: v.lastLesson ?? guest.lastLesson,
        graphs: [
          ...v.graphs,
          ...guest.graphs.filter((g) => !v.graphs.some((x) => x.id === g.id)),
        ],
      }));
      dismissGuestImport();
      return true;
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? error.message
          : "Гостевой прогресс недоступен.",
      );
      return false;
    }
  }, [dismissGuestImport, update, userId]);
  return (
    <ProgressContext.Provider
      value={{
        progress,
        devicePractice: localOnly,
        ready,
        storageError,
        syncStatus,
        saveTask,
        addPlan: (tasks,from) => {
          if(!tasks.length) return;
          const additions=tasks.map(task=>({...task,id:crypto.randomUUID()}));
          update(p=>{
            const scheduled=[...p.tasks,...additions];
            return {...p,tasks:scheduled,studyCalendar:withWeek(p.studyCalendar,from,scheduled)};
          });
        },
        deleteTask,
        toggleTask,
        completeLesson,
        recordAttempt,
        recordSupport,
        setSolutionMode: mode => update(v => ({ ...v, solutionMode: mode })),
        conflict,
        resolveConflict: choice => void flush(choice),
        exportProgress: () => {
          const url = URL.createObjectURL(new Blob([JSON.stringify(current.current, null, 2)], { type: "application/json" }));
          const link = document.createElement("a");
          link.href = url; link.download = `ornek-progress-${todayKey()}.json`; link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        setTheme,
        setExplanationLevel,
        setSound,
        setLastLesson,
        setGraphs,
        setFocusMode,
        setLessonPosition,
        importGuest,
        guestImport,
        dismissGuestImport,
        updateWorkspace,
        setWorkspaceLocale,
        updateExam,
        retrySave: () => { conflicted.current = false; void flush(); },
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}
export function useProgress() {
  const value = useContext(ProgressContext);
  if (!value) throw new Error("ProgressProvider required");
  return value;
}
