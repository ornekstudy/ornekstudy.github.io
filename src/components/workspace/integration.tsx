"use client";
import { workspaceItemHref } from "@/lib/workspace/href";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookmarkPlus, FilePlus2, ChartSpline, Sigma } from "lucide-react";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import type { Lesson } from "@/lib/content-types";

export function SavePracticeButton({ problemId }: { problemId: string }) {
  const ws = useWorkspace(),
    { t } = useWorkspaceText(),
    router = useRouter();
  const saved = ws.data.problems.find((p) => p.sourceProblemId === problemId);
  if (saved)
    return (
      <Link
        className="text-link ws-integration"
        href={workspaceItemHref("library", saved.id)}
      >
        <BookmarkPlus size={16} />
        {t("ownSolution")}
      </Link>
    );
  return (
    <button
      className="text-button ws-integration"
      disabled={ws.data.problems.length >= 200}
      onClick={() =>
        router.push(workspaceItemHref("library", ws.createProblem("", problemId)))
      }
    >
      <BookmarkPlus size={16} />
      {t("savePractice")}
    </button>
  );
}
export function LessonWorkspaceAction({ lesson }: { lesson: Lesson }) {
  const ws = useWorkspace(),
    { t } = useWorkspaceText(),
    router = useRouter();
  function create(formula: boolean) {
    const body = `# ${lesson.title}\n\n${formula ? `$$\n${lesson.formula}\n$$\n\n` : ""}[${t("openLesson")}](/learn/${lesson.id})\n\n`;
    router.push(
      workspaceItemHref("notebook", ws.createNote(lesson.title, body, [lesson.id])),
    );
  }
  return (
    <div className="ws-lesson-actions">
      <button
        className="text-button"
        disabled={ws.data.notes.length >= 100}
        onClick={() => create(false)}
      >
        <FilePlus2 size={16} />
        {t("createLinkedNote")}
      </button>
      <button
        className="text-button"
        disabled={ws.data.notes.length >= 100}
        onClick={() => create(true)}
      >
        <Sigma size={16} />
        {t("saveFormula")}
      </button>
      <Link className="text-link" href={`/workspace?topic=${lesson.id}`}>
        {t("myMaterials")}
      </Link>
      <Link className="text-link ws-integration" href="/workspace/lab">
        <ChartSpline size={16} aria-hidden="true" />{t("lab")}
      </Link>
    </div>
  );
}
