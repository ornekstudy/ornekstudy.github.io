"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import katex from "katex";
import {
  Bold,
  Italic,
  Heading2,
  List,
  Link2,
  Sigma,
  Plus,
  X,
} from "lucide-react";
import {
  inlineTokens,
  textBlocks,
  insertMarkup,
  safeHref,
} from "@/lib/workspace/markup";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import { useProgress } from "@/lib/progress";
import { materialHref } from "@/lib/workspace/data";
import type { MessageKey } from "@/lib/workspace/messages";

export function UserFormula({
  value,
  display = false,
}: {
  value: string;
  display?: boolean;
}) {
  const { t } = useWorkspaceText();
  let html = "";
  try {
    html = katex.renderToString(value, {
      displayMode: display,
      throwOnError: true,
      trust: false,
      maxExpand: 100,
      maxSize: 10,
      strict: "ignore",
    });
  } catch {
    return (
      <span className="ws-math-error" role="status">
        {t("formulaError")}: <code>{value}</code>
      </span>
    );
  }
  return (
    <span
      className={display ? "ws-math-block" : "ws-math-inline"}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
function Inline({ text }: { text: string }) {
  return (
    <>
      {inlineTokens(text).map((token, i) => {
        if (token.kind === "math")
          return <UserFormula key={i} value={token.text} />;
        if (token.kind === "boldItalic") return <strong key={i}><em>{token.text}</em></strong>;
        if (token.kind === "bold") return <strong key={i}>{token.text}</strong>;
        if (token.kind === "italic") return <em key={i}>{token.text}</em>;
        if (token.kind === "code") return <code key={i}>{token.text}</code>;
        if (token.kind === "link")
          return (
            <a
              key={i}
              href={token.href}
              target={token.href?.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
            >
              {token.text}
            </a>
          );
        return <span key={i}>{token.text}</span>;
      })}
    </>
  );
}
export function MathRichText({ value }: { value: string }) {
  const { t } = useWorkspaceText();
  return (
    <div className="ws-rich-text">
      {value.trim() ? (
        textBlocks(value).map((block, i) => {
          if (block.kind === "math")
            return (
              <div key={i}>
                <UserFormula value={block.text ?? ""} display />
              </div>
            );
          if (block.kind === "heading") {
            const Tag =
              block.level === 1 ? "h2" : block.level === 2 ? "h3" : "h4";
            return (
              <Tag key={i}>
                <Inline text={block.text ?? ""} />
              </Tag>
            );
          }
          if (block.kind === "list") {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag key={i}>
                {block.items?.map((item, j) => (
                  <li key={j}>
                    <Inline text={item} />
                  </li>
                ))}
              </Tag>
            );
          }
          return (
            <p key={i}>
              <Inline text={block.text ?? ""} />
            </p>
          );
        })
      ) : (
        <p className="muted">{t("emptyPreview")}</p>
      )}
    </div>
  );
}
export function MathEditor({
  value,
  onChange,
  label,
  maxLength = 20000,
  placeholder,
  initialPreview = false,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  maxLength?: number;
  placeholder?: string;
  initialPreview?: boolean;
}) {
  const { t } = useWorkspaceText(),
    { progress } = useProgress();
  const [preview, setPreview] = useState(initialPreview),
    [linkError, setLinkError] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null),
    linkDialog = useRef<HTMLDialogElement>(null),
    url = useRef<HTMLInputElement>(null),
    linkLabel = useRef<HTMLInputElement>(null);
  const id = useId();
  function insert(before: string, after = "", placeholder = "") {
    const el = textarea.current;
    if (!el) return;
    const result = insertMarkup(
      value,
      el.selectionStart,
      el.selectionEnd,
      before,
      after,
      placeholder,
    );
    if (result.value.length > maxLength) return;
    onChange(result.value);
    requestAnimationFrame(() => {
      textarea.current?.focus();
      textarea.current?.setSelectionRange(result.start, result.end);
    });
  }
  const tools: {
    label: MessageKey;
    icon: ReactNode;
    before: string;
    after?: string;
    placeholder: string;
  }[] = [
    {
      label: "bold",
      icon: <Bold size={16} />,
      before: "**",
      after: "**",
      placeholder: t("content"),
    },
    {
      label: "italic",
      icon: <Italic size={16} />,
      before: "*",
      after: "*",
      placeholder: t("content"),
    },
    {
      label: "heading",
      icon: <Heading2 size={18} />,
      before: "\n## ",
      placeholder: t("heading"),
    },
    {
      label: "list",
      icon: <List size={17} />,
      before: "\n- ",
      placeholder: t("content"),
    },
  ];
  const math: {
    label: MessageKey;
    before: string;
    after: string;
    placeholder: string;
  }[] = [
    { label: "inlineMath", before: "$", after: "$", placeholder: "x^2" },
    {
      label: "blockMath",
      before: "\n$$\n",
      after: "\n$$\n",
      placeholder: "x^2+y^2=r^2",
    },
    { label: "fraction", before: "$\\frac{", after: "}{2}$", placeholder: "1" },
    { label: "power", before: "$", after: "^{2}$", placeholder: "x" },
    { label: "root", before: "$\\sqrt{", after: "}$", placeholder: "x" },
    {
      label: "sum",
      before: "\n$$\n\\sum_{k=1}^{n} ",
      after: "\n$$\n",
      placeholder: "k",
    },
    {
      label: "integral",
      before: "\n$$\n\\int_0^1 ",
      after: "\\,dx\n$$\n",
      placeholder: "x^2",
    },
    {
      label: "matrix",
      before: "\n$$\n\\begin{pmatrix}",
      after: "\\end{pmatrix}\n$$\n",
      placeholder: "1 & 0 \\\\ 0 & 1",
    },
  ];
  return (
    <div className="ws-editor">
      <div className="ws-editor-top">
        <label htmlFor={id}>{label}</label>
        <div className="ws-segment" role="group" aria-label={label}>
          <button
            type="button"
            aria-pressed={!preview}
            className={!preview ? "active" : ""}
            onClick={() => setPreview(false)}
          >
            {t("editor")}
          </button>
          <button
            type="button"
            aria-pressed={preview}
            className={preview ? "active" : ""}
            onClick={() => setPreview(true)}
          >
            {t("preview")}
          </button>
        </div>
      </div>
      {!preview && (
        <div className="ws-format-bar">
          {tools.map((tool) => (
            <button
              key={tool.label}
              type="button"
              className="icon-button"
              title={t(tool.label)}
              aria-label={t(tool.label)}
              onClick={() => insert(tool.before, tool.after, tool.placeholder)}
            >
              {tool.icon}
            </button>
          ))}
          <button
            className="icon-button"
            type="button"
            title={t("link")}
            aria-label={t("link")}
            onClick={() => {
              setLinkError(false);
              linkDialog.current?.showModal();
            }}
          >
            <Link2 size={17} />
          </button>
          <details className="ws-formula-menu">
            <summary aria-label={t("formula")}>
              <Sigma size={17} />
              <span>{t("formula")}</span>
            </summary>
            <div className="ws-math-tools">
              {math.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() =>
                    insert(item.before, item.after, item.placeholder)
                  }
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
          </details>
          <details className="ws-experiment-insert">
            <summary title={t("insertExperiment")}>
              <Plus size={16} />
              <span>{t("lab")}</span>
            </summary>
            <div>
              {progress.graphs.length ? (
                progress.graphs.map((g) => (
                  <button
                    type="button"
                    key={g.id}
                    onClick={() =>
                      insert(
                        `\n[${g.title.replace(/[\[\]]/g, "")}](${materialHref("experiment", g.id)})\n`,
                      )
                    }
                  >
                    {g.title}
                  </button>
                ))
              ) : (
                <p>{t("noExperiments")}</p>
              )}
            </div>
          </details>
        </div>
      )}
      {preview ? (
        <MathRichText value={value} />
      ) : (
        <textarea
          id={id}
          className="ws-writing-area"
          value={value}
          maxLength={maxLength}
          placeholder={placeholder ?? t("editorPlaceholder")}
          ref={textarea}
          spellCheck
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (
              (e.ctrlKey || e.metaKey) &&
              ["b", "i"].includes(e.key.toLowerCase())
            ) {
              e.preventDefault();
              insert(
                e.key.toLowerCase() === "b" ? "**" : "*",
                e.key.toLowerCase() === "b" ? "**" : "*",
                t("content"),
              );
            }
          }}
        />
      )}
      <div className="ws-editor-help">
        <span>{t("editorHint")}</span>
        <span>
          {value.length.toLocaleString()} / {maxLength.toLocaleString()}
        </span>
      </div>
      <dialog className="ws-dialog" ref={linkDialog} aria-label={t("link")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const href = safeHref(url.current?.value ?? "");
            if (!href) {
              setLinkError(true);
              return;
            }
            insert(
              `[${(linkLabel.current?.value || t("linkText")).replace(/[\[\]]/g, "")}](${href})`,
            );
            linkDialog.current?.close();
          }}
        >
          <div className="section-title">
            <h2>{t("link")}</h2>
            <button
              type="button"
              className="icon-button"
              aria-label={t("close")}
              onClick={() => linkDialog.current?.close()}
            >
              <X size={18} />
            </button>
          </div>
          <label>
            {t("linkText")}
            <input ref={linkLabel} maxLength={120} />
          </label>
          <label>
            URL
            <input ref={url} maxLength={1000} placeholder="https://" required />
          </label>
          {linkError && (
            <p className="field-error" role="alert">
              {t("invalidLink")}
            </p>
          )}
          <div className="ws-dialog-actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => linkDialog.current?.close()}
            >
              {t("cancel")}
            </button>
            <button className="button">{t("insert")}</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
