"use client";
import { workspaceItemHref } from "@/lib/workspace/href";
import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Minus, RotateCcw, Save, Trash2 } from "lucide-react";
import { compileExpression, niceStep, sampleCurve } from "@/lib/graph-math";
import { useProgress } from "@/lib/progress";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import type { MathExperiment } from "@/lib/workspace/data";
import {
  ConfirmDelete,
  EditorBack,
  FavoriteButton,
  MaterialTitle,
  MissingMaterial,
  SaveStatus,
  TopicPicker,
} from "./workspace/shared";
const colors = ["#5478c9", "#b97742", "#8472bb", "#ca6587", "#398fa7"];
const W = 800,
  H = 500;
export function GraphPage({
  experimentId,
  workspaceMode = false,
}: {
  experimentId?: string;
  workspaceMode?: boolean;
}) {
  const { progress, setGraphs } = useProgress();
  const { t, date } = useWorkspaceText(),
    router = useRouter();
  const { openMaterial, recordExperiment, createNote, deleteMaterial } =
    useWorkspace();
  const initial = progress.graphs.find((g) => g.id === experimentId);
  const [editingId, setEditingId] = useState<string | null>(
    initial?.id ?? null,
  );
  const [expressions, rawExpressions] = useState(
    initial?.expressions ?? ["x^2", "a*x+1"],
  );
  const [a, rawA] = useState(initial?.a ?? 1),
    [b, rawB] = useState(initial?.b ?? 0),
    [c, rawC] = useState(initial?.c ?? 0);
  const [view, setView] = useState({ x: 0, y: 0, span: 16 });
  const [tableX, setTableX] = useState("2"),
    [title, rawTitle] = useState(initial?.title ?? ""),
    [description, rawDescription] = useState(initial?.description ?? ""),
    [notice, setNotice] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const activeGraph = progress.graphs.find((g) => g.id === editingId);
  useEffect(() => {
    if (initial?.id) openMaterial("experiment", initial.id);
  }, [initial?.id, openMaterial]);
  function persist(patch: Partial<MathExperiment>) {
    if (!workspaceMode || !editingId) return;
    setGraphs(
      progress.graphs.map((g) =>
        g.id === editingId
          ? { ...g, ...patch, updatedAt: new Date().toISOString() }
          : g,
      ),
    );
    recordExperiment(editingId, "edited");
  }
  function setExpressions(value: string[]) {
    rawExpressions(value);
    persist({ expressions: value });
  }
  function setA(value: number) {
    rawA(value);
    persist({ a: value });
  }
  function setB(value: number) {
    rawB(value);
    persist({ b: value });
  }
  function setC(value: number) {
    rawC(value);
    persist({ c: value });
  }
  function setTitle(value: string) {
    rawTitle(value);
    persist({ title: value });
  }
  function setDescription(value: string) {
    rawDescription(value);
    persist({ description: value });
  }
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(
    null,
  );
  const curves = useMemo(
    () =>
      expressions.map((expression) => {
        try {
          return { fn: compileExpression(expression), error: "" };
        } catch (e) {
          return {
            fn: null,
            error: e instanceof Error ? e.message : "Проверь запись функции.",
          };
        }
      }),
    [expressions],
  );
  const scale = W / view.span,
    ySpan = H / scale,
    minX = view.x - view.span / 2,
    maxY = view.y + ySpan / 2;
  const sx = (x: number) => (x - minX) * scale,
    sy = (y: number) => (maxY - y) * scale;
  const step = niceStep(view.span);
  const xs = Array.from(
    { length: Math.ceil(view.span / step) + 1 },
    (_, i) => Math.ceil(minX / step) * step + i * step,
  );
  const ys = Array.from(
    { length: Math.ceil(ySpan / step) + 1 },
    (_, i) => Math.floor(maxY / step) * step - i * step,
  );
  const plots = useMemo(() => curves.map(({ fn }) =>
    fn ? sampleCurve(px => (maxY - fn(minX + px / scale, a, b, c)) * scale, W, H)
      : { path: "", unresolved: false },
  ), [curves, minX, maxY, scale, a, b, c]);
  function zoom(factor: number) {
    setView((v) => ({
      ...v,
      span: Math.max(0.05, Math.min(1000, v.span * factor)),
    }));
  }
  const valueX = Number(tableX.replace(",", "."));
  if (workspaceMode && !initial) return <MissingMaterial />;
  return (
    <div className={`stack graph-page ${workspaceMode ? "ws-lab-editor" : ""}`}>
      {workspaceMode && (
        <div className="ws-editor-navigation">
          <EditorBack href="/workspace/lab" label={t("lab")} />
          <div className="ws-document-actions">
            <SaveStatus />
            <FavoriteButton
              value={!!activeGraph?.favorite}
              onClick={() => persist({ favorite: !activeGraph?.favorite })}
            />
            <button
              className="icon-button"
              aria-label={t("delete")}
              onClick={() => setDeleteId(editingId)}
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      )}
      <header className="page-header">
        <div>
          {workspaceMode ? (
            <MaterialTitle value={title} onChange={setTitle} />
          ) : (
            <h1>{t("graphTitle")}</h1>
          )}
          {!workspaceMode && <p className="muted">{t("labIntro")}</p>}
        </div>
        {!workspaceMode && <Link className="button secondary" href="/workspace/lab">
          {t("lab")}
        </Link>}
      </header>
      {workspaceMode && (
        <details className="ws-properties">
          <summary>{t("details")}</summary>
          <div className="ws-properties-content">
            <label>
              {t("description")}
              <textarea
                rows={3}
                maxLength={2000}
                value={description}
                placeholder={t("experimentDescription")}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            <TopicPicker
              value={activeGraph?.topicIds ?? []}
              onChange={(topicIds) => persist({ topicIds })}
            />
            <span className="muted small-text">
              {t("modified")} {date(activeGraph?.updatedAt)}
            </span>
          </div>
        </details>
      )}
      <div className="graph-layout">
        <section
          className="card stack graph-controls"
          aria-label={t("functions")}
        >
          <h2>{t("functions")}</h2>
          {expressions.map((expression, index) => (
            <div key={index}>
              <label
                htmlFor={`function-${index}`}
                style={{ color: colors[index] }}
              >
                y{index + 1} =
              </label>
              <div className="flex gap-2">
                <input
                  id={`function-${index}`}
                  aria-label={`${t("function")} ${index + 1}`}
                  maxLength={150}
                  value={expression}
                  onChange={(e) =>
                    setExpressions(
                      expressions.map((v, i) =>
                        i === index ? e.target.value : v,
                      ),
                    )
                  }
                />
                <button
                  className="icon-button"
                  disabled={expressions.length === 1}
                  aria-label={`${t("removeFunction")} ${index + 1}`}
                  onClick={() =>
                    setExpressions(expressions.filter((_, i) => i !== index))
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {curves[index].error && (
                <p className="field-error" role="status">
                  {t("graphError")}
                </p>
              )}
            </div>
          ))}
          <button
            className="button secondary"
            disabled={expressions.length >= 5}
            onClick={() => setExpressions([...expressions, "sin(x)"])}
          >
            <Plus size={16} />
            {t("addFunction")}
          </button>
          <div className="ws-parameters">
            {[
              { name: "a", value: a, change: setA },
              { name: "b", value: b, change: setB },
              { name: "c", value: c, change: setC },
            ].map((parameter) => (
              <label key={parameter.name}>
                <span>
                  {t("parameter")} {parameter.name}
                  <output>{parameter.value}</output>
                </span>
                <input
                  aria-label={t("parameter") + " " + parameter.name}
                  type="range"
                  min="-10"
                  max="10"
                  step="0.1"
                  value={parameter.value}
                  onChange={(e) => parameter.change(Number(e.target.value))}
                />
              </label>
            ))}
          </div>
          <details>
            <summary>{t("notation")}</summary>
            <p className="muted">{t("notationHelp")}</p>
          </details>
          <div className="preset-row">
            {["x^2", "sin(x)", "1/x", "abs(x)", "log(x)"].map((v) => (
              <button
                className="pill"
                key={v}
                onClick={() => setExpressions([v])}
              >
                {v}
              </button>
            ))}
          </div>
        </section>
        <section className="card graph-canvas-card">
          <div className="section-title">
            <h2>{t("plane")}</h2>
            <div className="flex gap-2">
              <button
                className="icon-button"
                aria-label={t("zoomIn")}
                onClick={() => zoom(0.7)}
              >
                <Plus size={18} />
              </button>
              <button
                className="icon-button"
                aria-label={t("zoomOut")}
                onClick={() => zoom(1.4)}
              >
                <Minus size={18} />
              </button>
              <button
                className="icon-button"
                aria-label={t("resetZoom")}
                onClick={() => setView({ x: 0, y: 0, span: 16 })}
              >
                <RotateCcw size={17} />
              </button>
            </div>
          </div>
          <svg
            className="graph-canvas"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={t("plane")}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = {
                px: e.clientX,
                py: e.clientY,
                x: view.x,
                y: view.y,
              };
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              const ratio = W / e.currentTarget.getBoundingClientRect().width;
              setView((v) => ({
                ...v,
                x: Math.max(
                  -1e6,
                  Math.min(
                    1e6,
                    drag.current!.x -
                      ((e.clientX - drag.current!.px) * ratio) / scale,
                  ),
                ),
                y: Math.max(
                  -1e6,
                  Math.min(
                    1e6,
                    drag.current!.y +
                      ((e.clientY - drag.current!.py) * ratio) / scale,
                  ),
                ),
              }));
            }}
          >
            <defs>
              <clipPath id="graph-clip">
                <rect width={W} height={H} />
              </clipPath>
            </defs>
            <g clipPath="url(#graph-clip)">
              {xs.map((x) => (
                <g key={x}>
                  <line
                    x1={sx(x)}
                    x2={sx(x)}
                    y1="0"
                    y2={H}
                    className={Math.abs(x) < step / 100 ? "axis" : "grid-line"}
                  />
                  <text
                    x={sx(x) + 4}
                    y={Math.min(H - 8, Math.max(16, sy(0) + 17))}
                  >
                    {Number(x.toPrecision(4))}
                  </text>
                </g>
              ))}
              {ys.map((y) => (
                <g key={y}>
                  <line
                    x1="0"
                    x2={W}
                    y1={sy(y)}
                    y2={sy(y)}
                    className={Math.abs(y) < step / 100 ? "axis" : "grid-line"}
                  />
                  <text
                    x={Math.min(W - 35, Math.max(5, sx(0) + 5))}
                    y={sy(y) - 5}
                  >
                    {Number(y.toPrecision(4))}
                  </text>
                </g>
              ))}
              {plots.map(({ path }, i) => (
                <path
                  key={i}
                  d={path}
                  stroke={colors[i]}
                  fill="none"
                  strokeWidth="2.5"
                />
              ))}
            </g>
          </svg>
          <p className="muted small-text">{t("graphHelp")}</p>
          {plots.some(plot => plot.unresolved) && (
            <p className="muted small-text" role="status">{t("graphUnresolved")}</p>
          )}
          <div className="preset-row">
            {[
              ["←", -1, 0],
              ["↑", 0, 1],
              ["↓", 0, -1],
              ["→", 1, 0],
            ].map(([label, x, y]) => (
              <button
                key={label}
                className="pill"
                aria-label={`${t("pan")} ${label}`}
                onClick={() =>
                  setView((v) => ({
                    ...v,
                    x: v.x + (Number(x) * v.span) / 5,
                    y: v.y + (Number(y) * v.span) / 5,
                  }))
                }
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="two-column">
        <section className="card stack">
          <h2>{t("values")}</h2>
          <label>
            {t("valueX")}
            <input
              value={tableX}
              maxLength={20}
              inputMode="decimal"
              onChange={(e) => setTableX(e.target.value)}
            />
          </label>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t("function")}</th>
                  <th>y · x = {tableX || "…"}</th>
                </tr>
              </thead>
              <tbody>
                {curves.map(({ fn }, i) => {
                  const y =
                    tableX.trim() && Number.isFinite(valueX) && fn
                      ? fn(valueX, a, b, c)
                      : NaN;
                  return (
                    <tr key={i}>
                      <td style={{ color: colors[i] }}>{expressions[i]}</td>
                      <td>
                        {Number.isFinite(y)
                          ? Number(y.toPrecision(8))
                          : t("undefined")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        <section className="card stack">
          {workspaceMode ? (
            <>
              <p className="muted">{t("saved")}</p>
              <button
                className="button secondary"
                disabled={progress.workspace.notes.length >= 100}
                onClick={() => {
                  const noteId = createNote(
                    title || t("untitled"),
                    `[${(title || t("experiment")).replace(/[\[\]]/g, "")}](${workspaceItemHref("lab", editingId ?? "")})\n\n${description}`,
                    activeGraph?.topicIds ?? [],
                  );
                  router.push(workspaceItemHref("notebook", noteId));
                }}
              >
                {t("experimentNote")}
              </button>
              <Link className="text-link" href="/workspace/lab">
                {t("lab")}
              </Link>
            </>
          ) : (
            <>
              <h2>{t("saveExperiment")}</h2>
              <label>
                {t("title")}
                <input
                  maxLength={80}
                  value={title}
                  placeholder={t("untitled")}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label>
                {t("description")}
                <textarea
                  rows={3}
                  value={description}
                  maxLength={2000}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>
              <button
                className="button secondary"
                disabled={
                  curves.some((c) => c.error) ||
                  (!editingId && progress.graphs.length >= 30)
                }
                onClick={() => {
                  const id = editingId ?? crypto.randomUUID(),
                    now = new Date().toISOString();
                  const record: MathExperiment = {
                    ...activeGraph,
                    id,
                    title: title.trim() || t("untitled"),
                    description,
                    expressions: [...expressions],
                    a,
                    b,
                    c,
                    createdAt: activeGraph?.createdAt ?? now,
                    updatedAt: now,
                  };
                  setGraphs(
                    editingId
                      ? progress.graphs.map((g) => (g.id === id ? record : g))
                      : [...progress.graphs, record],
                  );
                  recordExperiment(id, editingId ? "edited" : "created");
                  setEditingId(id);
                  setNotice(t("experimentSaved"));
                }}
              >
                <Save size={16} />
                {editingId ? t("saveChanges") : t("saveExperiment")}
              </button>
              <p role="status" className="muted">
                {notice}
              </p>
              {progress.graphs.map((g) => (
                <div className="saved-graph" key={g.id}>
                  <button
                    className="text-button"
                    onClick={() => {
                      setExpressions(g.expressions);
                      setA(g.a);
                      setB(g.b ?? 0);
                      setC(g.c ?? 0);
                      setDescription(g.description ?? "");
                      setEditingId(g.id);
                      setTitle(g.title);
                      setView({ x: 0, y: 0, span: 16 });
                    }}
                  >
                    {g.title}
                  </button>
                  <button
                    className="icon-button"
                    aria-label={`${t("delete")} ${g.title}`}
                    onClick={() => setDeleteId(g.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </>
          )}
        </section>
      </div>
      <ConfirmDelete
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          setGraphs(progress.graphs.filter((g) => g.id !== deleteId));
          if (deleteId) deleteMaterial("experiment", deleteId);
          if (workspaceMode) router.push("/workspace/lab");
          else if (editingId === deleteId) setEditingId(null);
        }}
      />
    </div>
  );
}
