"use client";
import { CollectionArt } from "./collection-art";
import { workspaceItemHref } from "@/lib/workspace/href";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  FolderPlus,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { useProgress } from "@/lib/progress";
import { libraryStatus, problemMastery } from "@/lib/mastery";
import { todayKey } from "@/lib/dates";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import type { ProblemStatus, SavedProblem } from "@/lib/workspace/data";
import { MathEditor, UserFormula } from "./math-editor";
import {
  ConfirmDelete,
  EditorBack,
  FavoriteButton,
  MaterialRows,
  MaterialTitle,
  MissingMaterial,
  SaveStatus,
  TagsInput,
  TopicFilter,
  TopicPicker,
  WorkspaceEmpty,
  materialMatches,
} from "./shared";
const statuses: ProblemStatus[] = [
  "not-started",
  "in-progress",
  "solved",
  "review",
];
export function ProblemLibrary() {
  const { progress } = useProgress();
  const ws = useWorkspace(),
    { t } = useWorkspaceText(),
    router = useRouter();
  const [query, setQuery] = useState(""),
    [topic, setTopic] = useState(""),
    [favorite, setFavorite] = useState(false),
    [status, setStatus] = useState(""),
    [difficulty, setDifficulty] = useState(""),
    [collection, setCollection] = useState(""),
    [sort, setSort] = useState("updated"),
    [confirm, setConfirm] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    name = useRef<HTMLInputElement>(null);
  const items = ws.data.problems
    .map(p => ({ ...p, status: libraryStatus(progress, p, todayKey()) }))
    .filter(
      (p) =>
        materialMatches(p, query) &&
        (!topic || p.topicIds.includes(topic)) &&
        (!favorite || p.favorite) &&
        (!status || p.status === status) &&
        (!difficulty || p.difficulty === difficulty) &&
        (!collection ||
          ws.data.collectionItems.some(
            (i) => i.collectionId === collection && i.problemId === p.id,
          )),
    )
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title)
        : sort === "added"
          ? b.createdAt.localeCompare(a.createdAt)
          : b.updatedAt.localeCompare(a.updatedAt),
    )
    .map((p) => ({
      ...p,
      kind: "problem" as const,
      href: workspaceItemHref("library", p.id),
      meta: `${t(p.status)} · ${t(p.difficulty)}${p.category ? ` · ${p.category}` : ""}`,
    }));
  const hasItems = ws.data.problems.length > 0 || ws.data.collections.length > 0;
  const createButton = (
    <button
      className="button"
      disabled={ws.data.problems.length >= 200}
      onClick={() =>
        router.push(workspaceItemHref("library", ws.createProblem(t("untitled"))))
      }
    >
      <Plus size={17} />
      {t("newProblem")}
    </button>
  );
  return (
    <div className="ws-page">
      <header className="ws-page-header">
        <h1>{t("library")}</h1>
        {hasItems && createButton}
      </header>
      {!hasItems && (
        <div className="ws-first" data-tool="library">
          <CollectionArt kind="library" />
          <div>
            <p>{t("firstProblem")}</p>
            <div className="ws-first-actions">
              {createButton}
              <button className="text-button" disabled={ws.data.collections.length >= 50}
                onClick={() => dialog.current?.showModal()}>
                <FolderPlus size={17} />{t("newCollection")}
              </button>
            </div>
          </div>
        </div>
      )}
      {hasItems && (
        <>
          <div className="ws-toolbar">
            <label className="ws-search">
              <Search size={17} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t("searchProblems")}
                placeholder={t("searchProblems")}
              />
            </label>
            <select
              aria-label={t("collections")}
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
            >
              <option value="">{t("allCollections")}</option>
              {ws.data.collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <FavoriteButton
              value={favorite}
              onClick={() => setFavorite(!favorite)}
            />
            <button
              className="icon-button"
              aria-label={t("newCollection")}
              title={t("newCollection")}
              disabled={ws.data.collections.length >= 50}
              onClick={() => dialog.current?.showModal()}
            >
              <FolderPlus size={19} />
            </button>
          </div>
          <details className="ws-filter-disclosure">
            <summary>
              <SlidersHorizontal size={15} />
              {t("filters")}
              {(status || difficulty || topic) && (
                <span className="ws-filter-dot" />
              )}
            </summary>
            <div className="ws-filter-row">
              <TopicFilter value={topic} onChange={setTopic} />
              <select
                aria-label={t("status")}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">{t("allStatuses")}</option>
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {t(s)}
                  </option>
                ))}
              </select>
              <select
                aria-label={t("difficulty")}
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="">{t("allDifficulties")}</option>
                {(["basic", "medium", "hard"] as const).map((s) => (
                  <option key={s} value={s}>
                    {t(s)}
                  </option>
                ))}
              </select>
              <select
                aria-label={t("sort")}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="updated">{t("updatedSort")}</option>
                <option value="added">{t("addedSort")}</option>
                <option value="title">{t("titleSort")}</option>
              </select>
            </div>
          </details>
          {collection && (
            <div className="ws-collection-heading">
              <h2>{ws.data.collections.find((c) => c.id === collection)?.title}</h2>
              <button
                className="icon-button"
                aria-label={t("deleteCollection")}
                onClick={() => setConfirm(true)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
          {items.length ? (
            <MaterialRows
              items={items}
              onFavorite={(p) => ws.saveProblem(p.id, { favorite: !p.favorite })}
            />
          ) : (
            <WorkspaceEmpty
              title={ws.data.problems.length ? t("nothingFound") : t("nothingYet")}
              description={
                ws.data.problems.length ? t("changeSearch") : t("firstProblem")
              }
            >
              {!ws.data.problems.length && <Link href="/learn" className="button secondary">
                {t("toLessons")} <ArrowUpRight size={15} />
              </Link>}
              {ws.data.problems.length > 0 && (
                <button
                  className="text-button"
                  onClick={() => {
                    setQuery("");
                    setStatus("");
                    setDifficulty("");
                    setCollection("");
                    setFavorite(false);
                    setTopic("");
                  }}
                >
                  {t("clearFilters")}
                </button>
              )}
            </WorkspaceEmpty>
          )}
        </>
      )}
      <dialog
        className="ws-dialog"
        ref={dialog}
        aria-label={t("newCollection")}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const title = name.current?.value.trim();
            if (!title) return;
            setCollection(ws.createCollection(title));
            dialog.current?.close();
            if (name.current) name.current.value = "";
          }}
        >
          <div className="section-title">
            <h2>{t("newCollection")}</h2>
            <button
              className="icon-button"
              type="button"
              aria-label={t("close")}
              onClick={() => dialog.current?.close()}
            >
              <X size={18} />
            </button>
          </div>
          <label>
            {t("collectionName")}
            <input ref={name} pattern={".*\\S.*"} required maxLength={80} />
          </label>
          <div className="ws-dialog-actions">
            <button className="button" type="submit">
              {t("new")}
            </button>
          </div>
        </form>
      </dialog>
      <ConfirmDelete
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t("deleteCollection")}
        description={t("collectionDeleteHint")}
        onConfirm={() => {
          ws.deleteCollection(collection);
          setCollection("");
        }}
      />
    </div>
  );
}
export function SavedProblemEditor({ id }: { id: string }) {
  const { progress } = useProgress();
  const ws = useWorkspace(),
    { t, date } = useWorkspaceText(),
    router = useRouter();
  const [confirm, setConfirm] = useState(false),
    [reviewNotice, setReviewNotice] = useState(false);
  const problem = ws.data.problems.find((p) => p.id === id),
    { openMaterial } = ws;
  useEffect(() => {
    if (problem?.id) openMaterial("problem", id);
  }, [problem?.id, id, openMaterial]);
  if (!problem) return <MissingMaterial />;
  const save = (patch: Partial<SavedProblem>) => ws.saveProblem(id, patch);
  return (
    <article className="ws-document ws-problem-editor">
      <div className="ws-editor-navigation">
        <EditorBack href="/workspace/library" label={t("library")} />
        <div className="ws-document-actions">
          <SaveStatus />
          <FavoriteButton
            value={problem.favorite}
            onClick={() => save({ favorite: !problem.favorite })}
          />
          <button
            className="icon-button"
            aria-label={t("delete")}
            onClick={() => setConfirm(true)}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
      <MaterialTitle value={problem.title} onChange={title => save({ title })} />
      <div className="ws-document-meta">
        <span>
          {t("added")} {date(problem.createdAt)}
        </span>
        <span>
          {t("modified")} {date(problem.updatedAt)}
        </span>
        {problem.sourceProblemId && (
          <Link href={`/practice?problem=${problem.sourceProblemId}`}>
            {t("originalProblem")} <ArrowUpRight size={13} />
          </Link>
        )}
      </div>
      <div className="ws-problem-status">
        {problem.sourceProblemId && <p className="muted" role="status">{t("originalStatus")}: {problemMastery(progress, problem.sourceProblemId, todayKey()).label}. Личное решение хранится отдельно ниже.</p>}
        <label>
          {t("status")}
          <select
            value={libraryStatus(progress, problem, todayKey())}
            disabled={!!problem.sourceProblemId}
            onChange={(e) => save({ status: e.target.value as ProblemStatus })}
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {t(s)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("difficulty")}
          <select
            value={problem.difficulty}
            onChange={(e) =>
              save({ difficulty: e.target.value as SavedProblem["difficulty"] })
            }
          >
            {(["basic", "medium", "hard"] as const).map((s) => (
              <option key={s} value={s}>
                {t(s)}
              </option>
            ))}
          </select>
        </label>
        <button
          className="button secondary"
          onClick={() =>
            save(
              problem.reviewEnabled
                ? {
                    reviewEnabled: false,
                    reviewRequestedOn: null,
                    status:
                      problem.status === "review"
                        ? "in-progress"
                        : problem.status,
                  }
                : { status: "review" },
            )
          }
        >
          <RotateCcw size={15} />
          {problem.reviewEnabled
            ? t(problem.sourceProblemId ? "cancelReviewRequest" : "stopReview")
            : t("sendReview")}
        </button>
      </div>
      <details className="ws-properties">
        <summary>{t("details")}</summary>
        <div className="ws-properties-content">
          <div className="ws-field-row">
            <label>
              {t("category")}
              <input
                value={problem.category}
                maxLength={80}
                onChange={(e) => save({ category: e.target.value })}
              />
            </label>
            <TagsInput
              key={id}
              value={problem.tags}
              onChange={(tags) => save({ tags })}
            />
          </div>
          <label>
            {t("source")}
            <input
              value={problem.source}
              maxLength={1000}
              onChange={(e) => save({ source: e.target.value })}
            />
          </label>
          <TopicPicker
            value={problem.topicIds}
            onChange={(topicIds) => save({ topicIds })}
          />
          <fieldset className="ws-collections-pick">
            <legend>{t("collections")}</legend>
            {ws.data.collections.length ? (
              ws.data.collections.map((c) => (
                <label key={c.id}>
                  <input
                    type="checkbox"
                    checked={ws.data.collectionItems.some(
                      (i) => i.collectionId === c.id && i.problemId === id,
                    )}
                    onChange={(e) =>
                      ws.setCollectionItem(c.id, id, e.target.checked)
                    }
                  />
                  {c.title}
                </label>
              ))
            ) : (
              <p className="muted">{t("noCollections")}</p>
            )}
          </fieldset>
        </div>
      </details>
      <MathEditor
        key={`${id}:prompt`}
        initialPreview={!!problem.prompt}
        label={t("prompt")}
        maxLength={10000}
        value={problem.prompt}
        onChange={(prompt) => save({ prompt })}
      />
      {problem.formula && <UserFormula display value={problem.formula} />}
      <details className="ws-properties">
        <summary>{t("formula")}</summary>
        <label className="sr-only" htmlFor="saved-formula">
          {t("formula")}
        </label>
        <textarea
          id="saved-formula"
          className="ws-formula-input"
          maxLength={2000}
          value={problem.formula}
          rows={3}
          onChange={(e) => save({ formula: e.target.value })}
        />
      </details>
      <MathEditor
        key={`${id}:solution`}
        label={t("solution")}
        value={problem.solution}
        onChange={(solution) =>
          save({
            solution,
            ...(problem.status === "not-started" && solution.trim()
              ? { status: "in-progress" as const }
              : {}),
          })
        }
      />
      <details className="ws-properties">
        <summary>{t("personalNotes")}</summary>
        <MathEditor
          key={`${id}:notes`}
          label={t("personalNotes")}
          value={problem.notes}
          maxLength={10000}
          onChange={(notes) => save({ notes })}
        />
      </details>
      {problem.reviewEnabled && (
        <section className="ws-review-panel">
          <h2>Smart Revision</h2>
          {problem.sourceProblemId ? (
            <Link
              className="button secondary"
              href={`/practice?problem=${problem.sourceProblemId}`}
            >
              {t("originalProblem")} <ArrowUpRight size={16} />
            </Link>
          ) : (
            <>
              <p>{t("selfReview")}</p>
              <div className="flex flex-wrap gap-3">
                <button
                  className="button"
                  onClick={() => {
                    ws.reviewProblem(id, true);
                    setReviewNotice(true);
                  }}
                >
                  <Check size={16} />
                  {t("recall")}
                </button>
                <button
                  className="button secondary"
                  onClick={() => {
                    ws.reviewProblem(id, false);
                    setReviewNotice(true);
                  }}
                >
                  <RotateCcw size={16} />
                  {t("retryRecall")}
                </button>
              </div>
            </>
          )}
          {reviewNotice && <p role="status">{t("reviewSaved")}</p>}
          <Link className="text-link" href="/workspace/review">
            {t("revision")} <ArrowUpRight size={14} />
          </Link>
        </section>
      )}
      <ConfirmDelete
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          ws.deleteMaterial("problem", id);
          router.push("/workspace/library");
        }}
      />
    </article>
  );
}
