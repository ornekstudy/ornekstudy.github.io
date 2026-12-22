"use client";
import Link from "next/link";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CloudOff,
  FileText,
  ChartSpline,
  Bookmark,
  LoaderCircle,
  Star,
  X,
} from "lucide-react";
import { useProgress } from "@/lib/progress";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import { lessons } from "@/lib/content";
import type { MaterialKind } from "@/lib/workspace/data";

export function WorkspaceChrome({ children }: { children: ReactNode }) {
  const path = usePathname().replace(/\/$/, "");
  const { t, locale } = useWorkspaceText();
  const collection = ["/workspace/notebook", "/workspace/library", "/workspace/lab"].includes(path);
  return (
    <div className="workspace-app" lang={locale}>
      {collection && <EditorBack href="/workspace" label={t("myMaterials")} />}
      {children}
    </div>
  );
}
export function SaveStatus() {
  const { storageError, syncStatus, retrySave } = useProgress();
  const { t } = useWorkspaceText();
  const saving = syncStatus === "saving";
  return (
    <span
      className={`ws-save-state ${storageError ? "has-error" : ""}`}
      role="status"
    >
      {storageError ? (
        <CloudOff size={14} />
      ) : saving ? (
        <LoaderCircle size={14} className="ws-spin" />
      ) : (
        <Check size={14} />
      )}{" "}
      {storageError ? t("unsaved") : saving ? t("saving") : t("saved")}
      {storageError && (
        <button className="text-button" onClick={retrySave}>
          {t("retry")}
        </button>
      )}
    </span>
  );
}
export function MaterialIcon({
  kind,
  size = 20,
}: {
  kind: MaterialKind;
  size?: number;
}) {
  const Icon =
    kind === "note" ? FileText : kind === "problem" ? Bookmark : ChartSpline;
  return <Icon size={size} strokeWidth={1.5} />;
}
export function FavoriteButton({
  value,
  onClick,
}: {
  value: boolean;
  onClick: () => void;
}) {
  const { t } = useWorkspaceText();
  return (
    <button
      type="button"
      className={`icon-button ws-star ${value ? "selected" : ""}`}
      aria-label={value ? t("unfavorite") : t("favorite")}
      aria-pressed={value}
      onClick={onClick}
    >
      <Star size={17} fill={value ? "currentColor" : "none"} />
    </button>
  );
}
export function WorkspaceEmpty({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="ws-empty">
      <FileText size={32} strokeWidth={1.2} />
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </div>
  );
}
export function MissingMaterial() {
  const { t } = useWorkspaceText();
  return (
    <WorkspaceEmpty title={t("missing")} description={t("missingHint")}>
      <Link href="/workspace" className="button secondary">
        {t("backWorkspace")}
      </Link>
    </WorkspaceEmpty>
  );
}
export function ConfirmDelete({
  open,
  onClose,
  onConfirm,
  title,
  description,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId();
  const { t } = useWorkspaceText();
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    else if (!open && ref.current?.open) ref.current.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="ws-dialog"
      aria-labelledby={id}
      onCancel={onClose}
    >
      <div className="section-title">
        <h2 id={id}>{title ?? t("deleteTitle")}</h2>
        <button
          className="icon-button"
          aria-label={t("close")}
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>
      <p className="muted">{description ?? t("deleteBody")}</p>
      <div className="ws-dialog-actions">
        <button className="button secondary" onClick={onClose}>
          {t("cancel")}
        </button>
        <button
          className="button danger-button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {t("delete")}
        </button>
      </div>
    </dialog>
  );
}
export function TopicPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const { t } = useWorkspaceText();
  return (
    <fieldset className="ws-topics">
      <legend>{t("topics")}</legend>
      <p>{t("contentLanguage")}</p>
      <div>
        {lessons.map((l) => (
          <label key={l.id}>
            <input
              type="checkbox"
              checked={value.includes(l.id)}
              onChange={(e) =>
                onChange(
                  e.target.checked
                    ? [...value, l.id]
                    : value.filter((id) => id !== l.id),
                )
              }
            />
            <span>{l.title}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function TagsInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const { t } = useWorkspaceText();
  return (
    <label>
      {t("tags")}
      <input
        maxLength={600}
        defaultValue={value.join(", ")}
        onChange={(e) =>
          onChange(
            [
              ...new Set(
                e.target.value
                  .split(",")
                  .map((x) => x.trim().slice(0, 40))
                  .filter(Boolean),
              ),
            ].slice(0, 12),
          )
        }
      />
    </label>
  );
}
export function TopicFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const { t } = useWorkspaceText();
  return (
    <select
      aria-label={t("topics")}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{t("noTopic")}</option>
      {lessons.map((l) => (
        <option key={l.id} value={l.id}>
          {l.title}
        </option>
      ))}
    </select>
  );
}
export function MaterialTitle({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useWorkspaceText();
  return (
    <div className="ws-title">
      <h1 className="sr-only">{value || t("untitled")}</h1>
      <textarea
        className="ws-title-input"
        rows={1}
        aria-label={t("title")}
        value={value}
        maxLength={120}
        placeholder={t("untitled")}
        onFocus={event => { if (value === t("untitled")) event.currentTarget.select(); }}
        onChange={event => onChange(event.target.value.replace(/[\r\n]+/g, " "))}
        onKeyDown={event => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
      />
    </div>
  );
}

export function EditorBack({ href, label }: { href: string; label: string }) {
  return (
    <Link className="text-link" href={href}>
      <ArrowLeft size={16} />
      {label}
    </Link>
  );
}
export type MaterialRow = {
  id: string;
  kind: MaterialKind;
  title: string;
  href: string;
  updatedAt?: string;
  meta?: string;
  favorite?: boolean;
};
export function MaterialRows({
  items,
  onFavorite,
}: {
  items: MaterialRow[];
  onFavorite?: (item: MaterialRow) => void;
}) {
  const { t, date } = useWorkspaceText();
  return (
    <div className="ws-material-list">
      {items.map((item) => (
        <div className="ws-material-row" key={`${item.kind}:${item.id}`}>
          <Link href={item.href} className="ws-material-open">
            <span className="ws-file-icon" data-kind={item.kind}>
              <MaterialIcon kind={item.kind} />
            </span>
            <span className="ws-material-name">
              <strong>{item.title || t("untitled")}</strong>
              <small>{item.meta ?? t(item.kind)}</small>
            </span>
            <time>{date(item.updatedAt)}</time>
          </Link>
          {onFavorite && (
            <FavoriteButton
              value={!!item.favorite}
              onClick={() => onFavorite(item)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
export function materialMatches(
  item: {
    title: string;
    body?: string;
    prompt?: string;
    solution?: string;
    notes?: string;
    source?: string;
    description?: string;
    category?: string;
    tags?: string[];
  },
  query: string,
) {
  return [
    item.title,
    item.body,
    item.prompt,
    item.solution,
    item.notes,
    item.source,
    item.description,
    item.category,
    ...(item.tags ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase()
    .includes(query.toLocaleLowerCase().trim());
}
