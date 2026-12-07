"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { Eraser, PenLine, Plus, Trash2, Undo2 } from "lucide-react";
import { localize, type Locale } from "@/lib/exams";
import { examText, type ExamTextKey } from "@/lib/exam-text";
import {
  maxInkPoints, maxInkStrokes, maxPaperHeight, maxScratchpadText, paperHeight, paperWidth, readScratchpadDrawing, scratchpadKey,
  type InkPoint, type InkStroke, type ScratchpadDrawing,
} from "@/lib/scratchpad";
import { useAccount } from "./account-boundary";
import { useExamText } from "./exam-locale";

type Translate = (key: ExamTextKey) => string;

function readLocal(key: string) {
  try { return sessionStorage.getItem(key); }
  catch { return null; }
}

function saveLocal(key: string, value: string) {
  try {
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function pointOnPaper(event: PointerEvent<HTMLCanvasElement>): InkPoint {
  const rect = event.currentTarget.getBoundingClientRect();
  const scaled = (relative: number, displaySize: number, paperSize: number) =>
    Math.round(Math.min(paperSize, Math.max(0, relative * paperSize / displaySize)));
  return [
    scaled(event.clientX - rect.left, rect.width, event.currentTarget.width),
    scaled(event.clientY - rect.top, rect.height, event.currentTarget.height),
  ];
}

function paint(context: CanvasRenderingContext2D, tool: InkStroke["tool"], from: InkPoint, to?: InkPoint) {
  const width = tool === "eraser" ? 28 : 5;
  context.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
  context.lineWidth = width;
  context.lineCap = "round";
  context.strokeStyle = context.fillStyle = "#252525";
  context.beginPath();
  if (to) {
    context.moveTo(...from);
    context.lineTo(...to);
    context.stroke();
  } else {
    context.arc(...from, width / 2, 0, 2 * Math.PI);
    context.fill();
  }
}

function Drawing({ storageKey, t }: { storageKey: string; t: Translate }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<{ pointerId: number; stroke: InkStroke } | null>(null);
  const [drawing, setDrawing] = useState(() => readScratchpadDrawing(readLocal(storageKey)));
  const { height, strokes } = drawing;
  const [extensionMessage, setExtensionMessage] = useState(false);
  const [tool, setTool] = useState<InkStroke["tool"]>("pen");
  const [saved, setSaved] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  const pointCount = strokes.reduce((total, stroke) => total + stroke.points.length, 0);
  const full = strokes.length >= maxInkStrokes || pointCount >= maxInkPoints;

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, paperWidth, height);
    for (const { tool, points } of strokes) {
      paint(context, tool, points[0]);
      for (let i = 1; i < points.length; i++) paint(context, tool, points[i - 1], points[i]);
    }
  }, [height, strokes]);

  function update(next: ScratchpadDrawing) {
    setDrawing(next);
    const hasDraft = next.strokes.length > 0 || next.height > paperHeight;
    setSaved(saveLocal(storageKey, hasDraft ? JSON.stringify(next) : ""));
  }

  function start(event: PointerEvent<HTMLCanvasElement>) {
    if (full || active.current || !event.isPrimary || event.button !== 0 || confirmClear) return;
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    const point = pointOnPaper(event);
    event.currentTarget.setPointerCapture(event.pointerId);
    active.current = { pointerId: event.pointerId, stroke: { tool, points: [point] } };
    paint(context, tool, point);
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const drawing = active.current;
    if (!drawing || drawing.pointerId !== event.pointerId || pointCount + drawing.stroke.points.length >= maxInkPoints) return;
    const { points, tool } = drawing.stroke;
    const last = points[points.length - 1];
    const point = pointOnPaper(event);
    if (last[0] === point[0] && last[1] === point[1]) return;
    points.push(point);
    const context = event.currentTarget.getContext("2d");
    if (context) paint(context, tool, last, point);
  }

  function finish(event: PointerEvent<HTMLCanvasElement>) {
    if (active.current?.pointerId !== event.pointerId) return;
    if (event.type === "pointerup") move(event);
    const { stroke } = active.current;
    active.current = null;
    update({ height, strokes: [...strokes, stroke] });
  }

  return (
    <>
      <div className="scratchpad-tools">
        <button className="button secondary" type="button" aria-pressed={tool === "pen"} onClick={() => setTool("pen")}>
          <PenLine size={16} aria-hidden="true" />{t("scratchpadPen")}
        </button>
        <button className="button secondary" type="button" aria-pressed={tool === "eraser"} onClick={() => setTool("eraser")}>
          <Eraser size={16} aria-hidden="true" />{t("scratchpadEraser")}
        </button>
        <button className="icon-button" type="button" aria-label={t("scratchpadUndo")} title={t("scratchpadUndo")}
          disabled={!strokes.length} onClick={() => { if (!active.current) update({ height, strokes: strokes.slice(0, -1) }); }}>
          <Undo2 size={17} aria-hidden="true" />
        </button>
        <button className="icon-button" type="button" aria-label={t("scratchpadClear")} title={t("scratchpadClear")}
          aria-expanded={confirmClear} disabled={!strokes.length}
          onClick={() => { if (!active.current) setConfirmClear(!confirmClear); }}>
          <Trash2 size={17} aria-hidden="true" />
        </button>
      </div>
      {confirmClear && <div className="scratchpad-confirm">
        <p>{t("scratchpadClearQuestion")}</p>
        <button type="button" className="button secondary" onClick={() => { update({ height, strokes: [] }); setConfirmClear(false); }}>{t("scratchpadConfirm")}</button>
        <button type="button" className="button secondary" onClick={() => setConfirmClear(false)}>{t("scratchpadCancel")}</button>
      </div>}
      <div className="scratchpad-paper" data-eraser={tool === "eraser" || undefined}>
        <canvas ref={canvas} width={paperWidth} height={height} aria-label={t("scratchpadPaper")}
          onPointerDown={start} onPointerMove={move} onPointerUp={finish}
          onPointerCancel={finish} onLostPointerCapture={finish} />
      </div>
      <div className="scratchpad-paper-footer">
        <button className="button secondary" type="button" disabled={height >= maxPaperHeight || full}
          onClick={() => {
            if (active.current) return;
            update({ height: height + paperHeight, strokes });
            setExtensionMessage(true);
          }}>
          <Plus size={16} aria-hidden="true" />{t("scratchpadExtend")}
        </button>
        <span className="scratchpad-caption" role="status">
          {height >= maxPaperHeight ? t("scratchpadMaxHeight") : extensionMessage ? t("scratchpadExtended") : ""}
        </span>
      </div>
      {full && <p className="scratchpad-notice" role="status">{t("scratchpadInkLimit")}</p>}
      {!saved && <p className="scratchpad-notice" role="status">{t("scratchpadSaveError")}</p>}
    </>
  );
}

function Editor({ storageKey, t }: { storageKey: string; t: Translate }) {
  const textId = useId();
  const textKey = storageKey + ":text";
  const [mode, setMode] = useState<"ink" | "text">("ink");
  const [notes, setNotes] = useState(() => (readLocal(textKey) ?? "").slice(0, maxScratchpadText));
  const [saved, setSaved] = useState(true);
  return (
    <div className="scratchpad-editor">
      <p className="scratchpad-caption">{t("scratchpadLocal")}</p>
      <div className="scratchpad-modes" role="group" aria-label={t("scratchpad")}>
        <button className="button secondary" type="button" aria-pressed={mode === "ink"} onClick={() => setMode("ink")}>{t("scratchpadDraw")}</button>
        <button className="button secondary" type="button" aria-pressed={mode === "text"} onClick={() => setMode("text")}>{t("scratchpadText")}</button>
      </div>
      <div hidden={mode !== "ink"}>
        <Drawing storageKey={storageKey + ":ink"} t={t} />
      </div>
      <div hidden={mode !== "text"}>
        <label htmlFor={textId}>{t("scratchpadNotes")}</label>
        <textarea id={textId} rows={7} maxLength={maxScratchpadText} value={notes} onChange={event => {
          const next = event.target.value;
          setNotes(next);
          setSaved(saveLocal(textKey, next));
        }} />
        {!saved && <p className="scratchpad-notice" role="status">{t("scratchpadSaveError")}</p>}
      </div>
    </div>
  );
}

// A history entry survives a refresh. A fresh visit to the same lesson gets its own draft.
function visitAttempt() {
  const page = location.pathname + location.search;
  const previous = history.state?.ornekScratchpad;
  if (previous?.page === page && typeof previous.id === "string") return previous.id;
  const id = "visit:" + crypto.randomUUID();
  history.replaceState({ ...history.state, ornekScratchpad: { page, id } }, "");
  return id;
}

function Scratchpad({ userId, questionId, runId, locale }: {
  userId?: string; questionId: string; runId?: string; locale: Locale;
}) {
  const [storageKey, setStorageKey] = useState<string>();
  const t: Translate = key => localize(examText[key], locale);
  return (
    <details className="scratchpad" lang={locale} onToggle={event => { if (event.currentTarget.open && !storageKey) {
        setStorageKey(scratchpadKey(userId, questionId, runId ?? visitAttempt()));
      } }}>
      <summary>
        <PenLine size={17} aria-hidden="true" />
        {t("scratchpad")}
      </summary>
      {storageKey && <Editor storageKey={storageKey} t={t} />}
    </details>
  );
}

export function PracticeScratchpad({ questionId, runId }: { questionId: string; runId?: string }) {
  const user = useAccount();
  const { locale } = useExamText();
  return <Scratchpad key={JSON.stringify([user?.id, questionId, runId])} userId={user?.id} questionId={questionId} runId={runId} locale={locale} />;
}
