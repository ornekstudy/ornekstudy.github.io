"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EditorView } from "prosemirror-view";
import {
  EditorState,
  NodeSelection,
  TextSelection,
  type Command,
} from "prosemirror-state";
import { baseKeymap, setBlockType, toggleMark } from "prosemirror-commands";
import { history, undo, redo, closeHistory } from "prosemirror-history";
import { keymap } from "prosemirror-keymap";
import { Slice, type Node } from "prosemirror-model";
import {
  Bold,
  Italic,
  Heading2,
  List,
  Link2,
  ChartSpline,
  Undo2,
  Redo2,
  MoreHorizontal,
  X,
} from "lucide-react";
import katex from "katex";
import { useProgress } from "@/lib/progress";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import { safeHref } from "@/lib/workspace/markup";
import { workspaceItemHref } from "@/lib/workspace/href";
import {
  noteSchema as schema,
  readNote,
  writeNote,
} from "@/lib/workspace/note-document";
import { FormulaPanel, type FormulaDraft } from "./formula-panel";
import "prosemirror-view/style/prosemirror.css";
import css from "./note.module.css";

const { paragraph, heading, formula, equation } = schema.nodes;
const bold = toggleMark(schema.marks.strong),
  italic = toggleMark(schema.marks.em);
const isMath = (n: Node | null) => n?.type === formula || n?.type === equation;
const leaveList: Command = ({ selection, tr }, dispatch) => {
  const line = selection.$from.parent;
  if (!selection.empty || !line.attrs.list || line.content.size) return false;
  dispatch?.(tr.setBlockType(selection.from, selection.to, paragraph));
  return true;
};

type Props = { value: string; onChange: (text: string) => void };
export default function VisualNote({ value, onChange }: Props) {
  const { t } = useWorkspaceText(),
    { progress } = useProgress();
  const mount = useRef<HTMLDivElement>(null),
    editor = useRef<EditorView | null>(null);
  const link = useRef<HTMLDialogElement>(null),
    graphs = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<FormulaDraft>();
  const [linkError, setLinkError] = useState(false),
    [limit, setLimit] = useState(false);
  const [active, setActive] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const lastBody = useRef(value);
  const latest = useRef({ value, onChange, t });
  useLayoutEffect(() => {
    latest.current = { value, onChange, t };
  });
  const label = t("content"),
    placeholder = t("editorPlaceholder");
  function showMath(v: EditorView) {
    const { selection: sel } = v.state;
    const n = sel instanceof NodeSelection ? sel.node : null;
    const editing = isMath(n);
    const rect = v.coordsAtPos(sel.from);
    const left = Math.max(
      12,
      Math.min(rect.left + 18, window.innerWidth - 432),
    );
    const top = Math.max(
      12,
      Math.min(rect.bottom + 10, window.innerHeight - 584),
    );
    setDraft({
      editing,
      latex: editing ? n!.attrs.latex : "",
      display: editing
        ? n!.type === equation
        : sel.$from.parent.content.size === 0,
      left,
      top,
    });
  }
  useEffect(() => {
    const target = mount.current!;
    const mathView = (n: Node) => {
      const display = n.type === equation;
      const dom = document.createElement(display ? "div" : "span");
      dom.className = display ? css.equation : css.inline;
      dom.setAttribute("role", "button");
      dom.setAttribute("aria-label", latest.current.t("editFormula"));
      dom.tabIndex = 0;
      dom.title = latest.current.t("noteHint");
      try {
        katex.render(n.attrs.latex, dom, {
          displayMode: display,
          trust: false,
          throwOnError: true,
          maxSize: 10,
          maxExpand: 100,
          strict: "ignore",
        });
      } catch {
        dom.textContent = latest.current.t("mathInvalid");
      }
      return { dom };
    };
    const state = EditorState.create({
      doc: readNote(latest.current.value),
      plugins: [
        history(),
        keymap({
          "Mod-z": undo,
          "Mod-y": redo,
          "Shift-Mod-z": redo,
          "Mod-b": bold,
          "Mod-i": italic,
          Enter: leaveList,
          Backspace: leaveList,
        }),
        keymap(baseKeymap),
      ],
    });
    const view = new EditorView(target, {
      state,
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        "data-placeholder": placeholder,
      },
      nodeViews: { formula: mathView, equation: mathView },
      clipboardTextSerializer: (slice) =>
        slice.content.textBetween(0, slice.content.size, "\n", (n) => {
          if (!isMath(n)) return "";
          return n.type === equation
            ? "$$" + n.attrs.latex + "$$"
            : "$" + n.attrs.latex + "$";
        }),
      handlePaste(v, e) {
        const plain = e.clipboardData?.getData("text/plain");
        if (!plain) return false;
        if (plain.length > 20000) {
          setLimit(true);
          return true;
        }
        const doc = readNote(plain);
        v.dispatch(
          v.state.tr
            .replaceSelection(Slice.maxOpen(doc.content))
            .scrollIntoView(),
        );
        return true;
      },
      handleClickOn(v, _pos, n, pos, e) {
        if (isMath(n)) {
          v.dispatch(
            v.state.tr.setSelection(NodeSelection.create(v.state.doc, pos)),
          );
          showMath(v);
          return true;
        }
        const a = e.target instanceof Element ? e.target.closest("a") : null;
        if (a) {
          e.preventDefault();
          window.open(a.href, "_blank", "noopener,noreferrer");
          return true;
        }
        return false;
      },
      handleKeyDown(v, event) {
        if (event.key !== "Enter" && event.key !== " ") return false;
        const sel = v.state.selection;
        const el =
          event.target instanceof Element
            ? event.target.closest("." + css.inline + ",." + css.equation)
            : null;
        if (el) {
          const pos = v.posAtDOM(
            el.parentNode!,
            Array.prototype.indexOf.call(el.parentNode!.childNodes, el),
          );
          v.dispatch(
            v.state.tr.setSelection(NodeSelection.create(v.state.doc, pos)),
          );
        } else if (!(sel instanceof NodeSelection && isMath(sel.node)))
          return false;
        showMath(v);
        return true;
      },
      dispatchTransaction(this: EditorView, tr) {
        const next = this.state.apply(tr);
        if (tr.docChanged) {
          const body = writeNote(next.doc);
          if (body.length > 20000) {
            setLimit(true);
            this.updateState(this.state);
            return;
          }
          setLimit(false);
          lastBody.current = body;
          latest.current.onChange(body);
        }
        this.updateState(next);
        const { $from } = next.selection;
        setActive([
          ...(next.storedMarks ?? $from.marks()).map((m) => m.type.name),
          $from.parent.type.name,
          ...($from.parent.attrs.list ? ["list"] : []),
        ]);
      },
    });
    editor.current = view;
    return () => {
      view.destroy();
      editor.current = null;
    };
  }, [label, placeholder]);

  // An import or a sync can replace the open note. Preserve the selection and
  // undo history on our own saves, but never carry history into a replaced note.
  useEffect(() => {
    const v = editor.current;
    if (!v || lastBody.current === value) return;
    lastBody.current = value;
    v.updateState(
      EditorState.create({ doc: readNote(value), plugins: v.state.plugins }),
    );
  }, [value]);

  function run(command: Command) {
    const v = editor.current!;
    command(v.state, v.dispatch, v);
    v.focus();
  }
  function finish() {
    setDraft(undefined);
    requestAnimationFrame(() => editor.current?.focus());
  }
  function apply(latex: string, display: boolean) {
    const v = editor.current!,
      { state } = v;
    const tr = closeHistory(state.tr);
    const node = (display ? equation : formula).create({ latex });
    if (
      draft?.editing &&
      state.selection instanceof NodeSelection &&
      state.selection.node.type === node.type
    ) {
      tr.setNodeMarkup(state.selection.from, node.type, node.attrs);
      tr.setSelection(
        TextSelection.near(tr.doc.resolve(state.selection.from + 1)),
      );
    } else tr.replaceSelectionWith(node, false);
    if (tr.doc.lastChild?.type === equation) {
      tr.insert(tr.doc.content.size, paragraph.create());
      tr.setSelection(TextSelection.atEnd(tr.doc));
    }
    if (writeNote(tr.doc).length > 20000) return false;
    v.dispatch(tr.scrollIntoView());
    finish();
    return true;
  }
  function insertLink(text: string, href: string) {
    const v = editor.current!;
    v.dispatch(
      v.state.tr.replaceSelectionWith(
        schema.text(text, [schema.mark("link", { href })]),
        false,
      ),
    );
    graphs.current?.close();
    link.current?.close();
    v.focus();
  }
  return (
    <section className={css.notebook}>
      <div
        className={css.bar}
        data-expanded={expanded}
        role="group"
        aria-label={label}
        onMouseDown={(e) => e.preventDefault()}
      >
        <button
          type="button"
          className={css.add}
          onClick={() => showMath(editor.current!)}
        >
          <span aria-hidden>ƒx</span>
          {t("noteFormula")}
        </button>
        <button
          type="button"
          title={t("bold")}
          aria-label={t("bold")}
          aria-pressed={active.includes("strong")}
          onClick={() => run(bold)}
        >
          <Bold />
        </button>
        <button
          type="button"
          title={t("italic")}
          aria-label={t("italic")}
          aria-pressed={active.includes("em")}
          onClick={() => run(italic)}
        >
          <Italic />
        </button>
        <button
          type="button"
          title={t("heading")}
          aria-label={t("heading")}
          aria-pressed={active.includes("heading")}
          onClick={() =>
            run(setBlockType(active.includes("heading") ? paragraph : heading))
          }
        >
          <Heading2 />
        </button>
        <button
          type="button"
          title={t("list")}
          aria-label={t("list")}
          aria-pressed={active.includes("list")}
          onClick={() =>
            run(
              setBlockType(paragraph, {
                list: active.includes("list") ? "" : "-",
              }),
            )
          }
        >
          <List />
        </button>
        <button
          type="button"
          className={css.more}
          aria-label={t("more")}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <MoreHorizontal />
        </button>
        <div className={css.extra}>
          <button
            type="button"
            title={t("link")}
            aria-label={t("link")}
            onClick={() => {
              const { doc, selection } = editor.current!.state;
              const form = link.current!.querySelector("form")!;
              form.reset();
              (form.elements.namedItem("text") as HTMLInputElement).value = doc
                .textBetween(selection.from, selection.to, " ")
                .slice(0, 120);
              setLinkError(false);
              link.current?.showModal();
            }}
          >
            <Link2 />
          </button>
          <button
            type="button"
            title={t("insertExperiment")}
            aria-label={t("insertExperiment")}
            onClick={() => graphs.current?.showModal()}
          >
            <ChartSpline />
          </button>
          <button
            type="button"
            title={t("noteUndo")}
            aria-label={t("noteUndo")}
            onClick={() => run(undo)}
          >
            <Undo2 />
          </button>
          <button
            type="button"
            title={t("noteRedo")}
            aria-label={t("noteRedo")}
            onClick={() => run(redo)}
          >
            <Redo2 />
          </button>
        </div>
      </div>
      <div className={css.paper} ref={mount} />
      <div className={css.help}>
        <span role="status">{limit ? t("noteLimit") : t("noteHint")}</span>
        {value.length > 18000 && <span>{value.length} / 20 000</span>}
      </div>
      {draft && (
        <FormulaPanel
          draft={draft}
          close={finish}
          apply={apply}
          remove={() => {
            const v = editor.current!;
            v.dispatch(closeHistory(v.state.tr).deleteSelection());
            finish();
          }}
        />
      )}
      <dialog className="ws-dialog" ref={link} aria-label={t("link")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const href = safeHref(String(data.get("url")));
            if (!href) {
              setLinkError(true);
              return;
            }
            insertLink(String(data.get("text")).trim() || href, href);
          }}
        >
          <h2>{t("link")}</h2>
          <label>
            {t("linkText")}
            <input name="text" maxLength={120} />
          </label>
          <label>
            URL
            <input
              name="url"
              required
              maxLength={1000}
              placeholder="https://"
            />
          </label>
          {linkError && <p role="alert">{t("invalidLink")}</p>}
          <div className="ws-dialog-actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => link.current?.close()}
            >
              {t("cancel")}
            </button>
            <button className="button">{t("insert")}</button>
          </div>
        </form>
      </dialog>
      <dialog
        className="ws-dialog"
        ref={graphs}
        aria-label={t("insertExperiment")}
      >
        <div className="section-title">
          <h2>{t("insertExperiment")}</h2>
          <button
            type="button"
            aria-label={t("close")}
            onClick={() => graphs.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        {!progress.graphs.length && <p>{t("noExperiments")}</p>}
        {progress.graphs.map((g) => (
          <button
            type="button"
            key={g.id}
            className={css.graph}
            onClick={() =>
              insertLink(
                g.title || t("experiment"),
                workspaceItemHref("lab", g.id),
              )
            }
          >
            {g.title || t("experiment")}
          </button>
        ))}
      </dialog>
    </section>
  );
}
