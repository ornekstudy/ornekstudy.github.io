"use client";
import { workspaceItemHref } from "@/lib/workspace/href";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  FileText,
  ChartSpline,
  Bookmark,
  Plus,
  Search,
} from "lucide-react";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import { useProgress } from "@/lib/progress";
import {
  MaterialRows,
  TopicFilter,
  WorkspaceEmpty,
  materialMatches,
} from "./shared";

export function WorkspaceHome() {
  const { t } = useWorkspaceText(),
    router = useRouter(),
    params = useSearchParams();
  const ws = useWorkspace();
  const { progress } = useProgress();
  const [query, setQuery] = useState(""),
    [topic, setTopic] = useState(params.get("topic") ?? ""),
    [tab, setTab] = useState<"recent" | "favorites" | "activity">("recent");
  function create(kind: "note" | "problem") {
    const id =
      kind === "note"
        ? ws.createNote(t("untitled"))
        : ws.createProblem(t("untitled"));
    router.push(workspaceItemHref(kind === "note" ? "notebook" : "library", id));
  }
  const matching = ws.items.filter(
    (item) =>
      materialMatches(item, query) &&
      (!topic || item.topicIds?.includes(topic)),
  );
  const feed =
    query || topic
      ? matching
      : tab === "favorites"
        ? ws.items.filter((i) => i.favorite)
        : tab === "recent"
          ? ws.data.recent.flatMap((ref) => {
              const item = ws.items.find(
                (i) => i.id === ref.id && i.kind === ref.kind,
              );
              return item ? [{ ...item, updatedAt: ref.at }] : [];
            })
          : ws.data.activity.flatMap((ref) => {
              const item = ws.items.find(
                (i) => i.id === ref.id && i.kind === ref.kind,
              );
              return item
                ? [
                    {
                      ...item,
                      id: `${item.id}:${ref.at}:${ref.action}`,
                      updatedAt: ref.at,
                      meta: t(ref.action),
                    },
                  ]
                : [];
            });
  function exportData() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            version: 1,
            exportedAt: new Date().toISOString(),
            workspace: ws.data,
            math_experiments: progress.graphs,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ornek-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="ws-page">
      <header className="ws-page-header">
        <div>
          <h1>{t("myMaterials")}</h1>
        </div>
        <details className="ws-create-menu">
          <summary className="button">
            <Plus size={17} />
            {t("new")}
          </summary>
          <div className="ws-popover">
            <button
              disabled={ws.data.notes.length >= 100}
              onClick={() => create("note")}
            >
              <FileText size={17} />
              {t("newNote")}
            </button>
            <button
              disabled={ws.data.problems.length >= 200}
              onClick={() => create("problem")}
            >
              <Bookmark size={17} />
              {t("newProblem")}
            </button>
            <button
              disabled={progress.graphs.length >= 30}
              onClick={() => {
                const id = ws.createExperiment(t("untitled"));
                if (id) router.push(workspaceItemHref("lab", id));
              }}
            >
              <ChartSpline size={17} />
              {t("newExperiment")}
            </button>
          </div>
        </details>
      </header>
      {(ws.items.length > 0 || topic || query) && <div className="ws-toolbar">
        <label className="ws-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
          />
        </label>
        <TopicFilter value={topic} onChange={setTopic} />
      </div>}
      {!query && !topic && (
        <div className="ws-areas">
          {[
            {
              href: "/workspace/notebook",
              label: "notebook" as const,
              intro: "notebookIntro" as const,
              icon: FileText,
              count: ws.data.notes.length,
            },
            {
              href: "/workspace/library",
              label: "library" as const,
              intro: "libraryIntro" as const,
              icon: Bookmark,
              count: ws.data.problems.length,
            },
            {
              href: "/workspace/lab",
              label: "lab" as const,
              intro: "graphListIntro" as const,
              icon: ChartSpline,
              count: progress.graphs.length,
            },
          ].map(({ href, label, intro, icon: Icon, count }) => (
            <Link key={href} href={href} data-tool={label}>
              <div className="ws-area-top">
                <Icon size={23} strokeWidth={1.4} />
                {count > 0 && <span>{count}</span>}
              </div>
              <h2>{t(label)}</h2>
              <p>{t(intro)}</p>
              <ArrowUpRight className="ws-area-arrow" size={18} />
            </Link>
          ))}
        </div>
      )}
      {(ws.items.length > 0 || query || topic) && <section className="ws-feed">
        <div className="ws-feed-top">
          {query || topic ? (
            <h2>
              {t("all")} <span className="muted">{feed.length}</span>
            </h2>
          ) : (
            <div
              className="ws-feed-tabs"
              role="group"
              aria-label={t("activity")}
            >
              {(["recent", "favorites", "activity"] as const).map((v) => (
                <button
                  key={v}
                  aria-pressed={tab === v}
                  className={tab === v ? "active" : ""}
                  onClick={() => setTab(v)}
                >
                  {t(v)}
                </button>
              ))}
            </div>
          )}
        </div>
        {feed.length ? (
          <MaterialRows items={feed.slice(0, query || topic ? 100 : 6)} />
        ) : (
          <WorkspaceEmpty
            title={query || topic ? t("nothingFound") : t("nothingYet")}
            description={
              query || topic
                ? t("changeSearch")
                : tab === "favorites"
                  ? t("noFavorites")
                  : ws.items.length
                    ? t("noRecent")
                    : t("firstNote")
            }
          >
            {!query && !topic && ws.data.notes.length < 100 && (
              <button
                className="button secondary"
                onClick={() => create("note")}
              >
                <Plus size={16} />
                {t("newNote")}
              </button>
            )}
            {(query || topic) && (
              <button
                className="text-button"
                onClick={() => {
                  setQuery("");
                  setTopic("");
                }}
              >
                {t("clearFilters")}
              </button>
            )}
          </WorkspaceEmpty>
        )}
      </section>}
      <footer className="ws-home-footer">
        <Link href="/workspace/review" className="text-link">
          {t("revision")} <ArrowRight size={14} />
        </Link>
        <button
          className="text-button"
          title={t("exportHint")}
          onClick={exportData}
        >
          <Download size={14} />
          {t("export")}
        </button>
      </footer>
    </div>
  );
}
