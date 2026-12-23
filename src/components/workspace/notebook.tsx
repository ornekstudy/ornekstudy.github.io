"use client";
import { CollectionArt } from "./collection-art";
import { workspaceItemHref } from "@/lib/workspace/href";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, MoreHorizontal, Plus, Search, Trash2 } from "lucide-react";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import { lessons } from "@/lib/content";
import dynamic from "next/dynamic";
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

const VisualNote = dynamic(() => import("./visual-note"), { ssr: false });

export function NotebookPage() {
  const { t } = useWorkspaceText(),
    ws = useWorkspace(),
    router = useRouter();
  const [query, setQuery] = useState(""),
    [topic, setTopic] = useState(""),
    [favorite, setFavorite] = useState(false),
    [sort, setSort] = useState("updated");
  const items = ws.data.notes
    .filter(
      (n) =>
        materialMatches(n, query) &&
        (!topic || n.topicIds.includes(topic)) &&
        (!favorite || n.favorite),
    )
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title)
        : b.updatedAt.localeCompare(a.updatedAt),
    )
    .map((n) => ({
      ...n,
      kind: "note" as const,
      href: workspaceItemHref("notebook", n.id),
      meta: [n.category, ...n.tags].filter(Boolean).join(" · ") || t("note"),
    }));
  const hasItems = ws.data.notes.length > 0;
  const createButton = (
    <button
      className="button"
      disabled={ws.data.notes.length >= 100}
      onClick={() =>
        router.push(workspaceItemHref("notebook", ws.createNote(t("untitled"))))
      }
    >
      <Plus size={17} />
      {t("newNote")}
    </button>
  );
  return (
    <div className="ws-page">
      <header className="ws-page-header">
        <h1>{t("notebook")}</h1>
        {hasItems && createButton}
      </header>
      {!hasItems && (
        <div className="ws-first" data-tool="notebook">
          <CollectionArt kind="notebook" />
          <div>
            <p>{t("firstNote")}</p>
            <div className="ws-first-actions">
              {createButton}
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
                aria-label={t("searchNotes")}
                placeholder={t("searchNotes")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <TopicFilter value={topic} onChange={setTopic} />
            <FavoriteButton
              value={favorite}
              onClick={() => setFavorite(!favorite)}
            />
            <select
              aria-label={t("sort")}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="updated">{t("updatedSort")}</option>
              <option value="title">{t("titleSort")}</option>
            </select>
          </div>
          {items.length ? (
            <MaterialRows
              items={items}
              onFavorite={(item) =>
                ws.saveNote(item.id, { favorite: !item.favorite })
              }
            />
          ) : (
            <WorkspaceEmpty
              title={t("nothingFound")}
              description={t("changeSearch")}
            />
          )}
        </>
      )}
    </div>
  );
}
export function NoteEditor({ id }: { id: string }) {
  const ws = useWorkspace(),
    { t, date } = useWorkspaceText(),
    router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const note = ws.data.notes.find((n) => n.id === id);
  const { openMaterial } = ws;
  useEffect(() => {
    if (note?.id) openMaterial("note", id);
  }, [note?.id, id, openMaterial]);
  if (!note) return <MissingMaterial />;
  const save = (patch: Partial<typeof note>) => ws.saveNote(id, patch);
  function duplicate() {
    if (!note) return;
    const next = ws.createNote(
      `${note.title.slice(0, 100)} — ${t("copy")}`,
      note.body,
      note.topicIds,
    );
    ws.saveNote(next, { category: note.category, tags: note.tags });
    router.push(workspaceItemHref("notebook", next));
  }
  return (
    <article className="ws-document">
      <div className="ws-editor-navigation">
        <EditorBack href="/workspace/notebook" label={t("notebook")} />
        <div className="ws-document-actions">
          <SaveStatus />
          <FavoriteButton
            value={note.favorite}
            onClick={() => save({ favorite: !note.favorite })}
          />
          <details className="ws-actions-menu">
            <summary className="icon-button" aria-label={t("more")}>
              <MoreHorizontal size={19} />
            </summary>
            <div className="ws-popover">
              <button
                disabled={ws.data.notes.length >= 100}
                onClick={duplicate}
              >
                <Copy size={16} />
                {t("duplicate")}
              </button>
              <button onClick={() => setConfirm(true)}>
                <Trash2 size={16} />
                {t("delete")}
              </button>
            </div>
          </details>
        </div>
      </div>
      <MaterialTitle value={note.title} onChange={title => save({ title })} />
      <div className="ws-document-meta">
        <span>
          {t("modified")} {date(note.updatedAt)}
        </span>
        {note.topicIds.map((topic) => {
          const lesson = lessons.find((l) => l.id === topic);
          return lesson ? (
            <Link key={topic} href={`/learn/${topic}`}>
              {lesson.title}
            </Link>
          ) : null;
        })}
      </div>
      <details className="ws-properties">
        <summary>{t("details")}</summary>
        <div className="ws-properties-content">
          <div className="ws-field-row">
            <label>
              {t("category")}
              <input
                value={note.category}
                maxLength={80}
                onChange={(e) => save({ category: e.target.value })}
              />
            </label>
            <TagsInput
              key={id}
              value={note.tags}
              onChange={(tags) => save({ tags })}
            />
          </div>
          <TopicPicker
            value={note.topicIds}
            onChange={(topicIds) => save({ topicIds })}
          />
        </div>
      </details>
      <VisualNote
        key={id}
        value={note.body}
        onChange={(body) => save({ body })}
      />
      <ConfirmDelete
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          ws.deleteMaterial("note", id);
          router.push("/workspace/notebook");
        }}
      />
    </article>
  );
}
