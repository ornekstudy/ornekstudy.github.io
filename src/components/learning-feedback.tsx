"use client";
import { Maximize2, Minimize2 } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { useExamText } from "./exam-locale";

export function FocusToggle() {
  const { progress, setFocusMode } = useProgress();
  const { t } = useExamText();
  return (
    <button
      className="button secondary focus-toggle"
      aria-pressed={progress.focusMode}
      onClick={() => setFocusMode(!progress.focusMode)}
    >
      {progress.focusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}{" "}
      {t(progress.focusMode ? "examReadExitFocus" : "examReadFocus")}
    </button>
  );
}
