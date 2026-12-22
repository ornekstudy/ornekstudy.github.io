"use client";
import { CollectionArt } from "./collection-art";
import { workspaceItemHref } from "@/lib/workspace/href";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import {
  FavoriteButton,
  MaterialRows,
  TopicFilter,
  WorkspaceEmpty,
  materialMatches,
} from "./shared";
export function MathLab() {
  const ws = useWorkspace(),
    { t } = useWorkspaceText(),
    router = useRouter();
  const [query, setQuery] = useState(""),
    [topic, setTopic] = useState(""),
    [favorite, setFavorite] = useState(false);
  const items = ws.graphs
    .filter(
      (g) =>
        materialMatches(g, query) &&
        (!topic || g.topicIds?.includes(topic)) &&
        (!favorite || g.favorite),
    )
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    .map((g) => ({
      ...g,
      kind: "experiment" as const,
      href: workspaceItemHref("lab", g.id),
      meta: g.description || g.expressions.join(" · "),
    }));
  const hasItems = ws.graphs.length > 0;
  const createButton = (
    <button
      className="button"
      disabled={ws.graphs.length >= 30}
      onClick={() => {
        const id = ws.createExperiment(t("untitled"));
        if (id) router.push(workspaceItemHref("lab", id));
      }}
    >
      <Plus size={17} />
      {t("newExperiment")}
    </button>
  );
  return (
    <div className="ws-page">
      <header className="ws-page-header">
        <h1>{t("lab")}</h1>
        {hasItems && createButton}
      </header>
      {!hasItems && (
        <div className="ws-first" data-tool="lab">
          <CollectionArt kind="lab" />
          <div>
            <p>{t("firstGraph")}</p>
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
                aria-label={t("search")}
                placeholder={t("search")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <TopicFilter value={topic} onChange={setTopic} />
            <FavoriteButton
              value={favorite}
              onClick={() => setFavorite(!favorite)}
            />
          </div>
          {items.length ? (
            <MaterialRows
              items={items}
              onFavorite={(item) =>
                ws.setGraphs(
                  ws.graphs.map((g) =>
                    g.id === item.id ? { ...g, favorite: !g.favorite } : g,
                  ),
                )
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
      {ws.graphs.length >= 30 && <p className="ws-limit-hint">{t("experimentLimit")}</p>}
    </div>
  );
}
