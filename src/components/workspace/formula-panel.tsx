"use client";
import { useEffect, useRef, useState } from "react";
import type { MathfieldElement } from "mathlive";
import { ArrowLeft, ArrowRight, Check, Delete, X } from "lucide-react";
import katex from "katex";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import type { MessageKey } from "@/lib/workspace/messages";
import css from "./note.module.css";

type Key = string | [string, string, MessageKey?];
const keys: Record<string, Key[]> = {
  mathBase: [
    ["fraction", "\\frac{#?}{#?}", "fraction"],
    ["xⁿ", "^{#?}", "power"],
    ["√", "\\sqrt{#?}", "root"],
    "(",
    ")",
    "x",
    "7",
    "8",
    "9",
    ["÷", "\\div"],
    "y",
    "π",
    "4",
    "5",
    "6",
    ["×", "\\times"],
    "a",
    "b",
    "1",
    "2",
    "3",
    ["−", "-"],
    "=",
    "+",
    "0",
    ".",
    ",",
    ["±", "\\pm"],
    ["≤", "\\le"],
    ["≥", "\\ge"],
  ],
  mathFns: [
    ...["sin", "cos", "tan", "cot", "ln", "log"].map(
      (n): Key => [n, "\\" + n + "(#?)"],
    ),
    ["logₐ", "\\log_{#?}(#?)"],
    ["eˣ", "e^{#?}"],
    ["x₂", "_{#?}"],
    ["ⁿ√", "\\sqrt[#?]{#?}"],
    ["|x|", "\\left|#?\\right|"],
    "!",
    ["∑", "\\sum_{#?}^{#?}#?", "sum"],
    ["∫", "\\int_{#?}^{#?}#?\\,dx", "integral"],
    ["lim", "\\lim_{#?\\to #?}#?"],
    ["Δ", "\\Delta"],
    ["f′", "f'(#?)"],
    ["(⋯)", "\\begin{pmatrix}#?&#?\\\\#?&#?\\end{pmatrix}", "matrix"],
    "1",
    "2",
    "3",
    "4",
    "5",
    "x",
    "6",
    "7",
    "8",
    "9",
    "0",
    "y",
  ],
  mathSymbols: [
    "<",
    ">",
    ["≠", "\\ne"],
    ["≈", "\\approx"],
    ["≡", "\\equiv"],
    ["∞", "\\infty"],
    ["∈", "\\in"],
    ["∉", "\\notin"],
    ["∪", "\\cup"],
    ["∩", "\\cap"],
    ["∅", "\\emptyset"],
    ["→", "\\to"],
    ["∠", "\\angle"],
    ["°", "^{\\circ}"],
    ["⊥", "\\perp"],
    ["∥", "\\parallel"],
    ["△", "\\triangle"],
    ["%", "\\%"],
    ["α", "\\alpha"],
    ["β", "\\beta"],
    ["γ", "\\gamma"],
    ["θ", "\\theta"],
    ["φ", "\\varphi"],
    ["λ", "\\lambda"],
    ["ℕ", "\\mathbb{N}"],
    ["ℤ", "\\mathbb{Z}"],
    ["ℚ", "\\mathbb{Q}"],
    ["ℝ", "\\mathbb{R}"],
    ["⇒", "\\Rightarrow"],
    ["⇔", "\\Leftrightarrow"],
  ],
  mathLetters: [..."abcdefghijklmnopqrstuvwxyz", "A", "B", "C", "D"],
};
const tabs = ["mathBase", "mathFns", "mathSymbols", "mathLetters"] as const;
export type FormulaDraft = {
  latex: string;
  display: boolean;
  editing: boolean;
  top: number;
  left: number;
};
export function FormulaPanel({
  draft,
  close,
  apply,
  remove,
}: {
  draft: FormulaDraft;
  close: () => void;
  apply: (latex: string, display: boolean) => boolean;
  remove: () => void;
}) {
  const { t } = useWorkspaceText();
  const dialog = useRef<HTMLDialogElement>(null),
    host = useRef<HTMLDivElement>(null);
  const field = useRef<MathfieldElement | null>(null);
  const [display, setDisplay] = useState(draft.display);
  const [tab, setTab] = useState<(typeof tabs)[number]>("mathBase");
  const [error, setError] = useState<MessageKey>();
  const [guide, setGuide] = useState<MessageKey>("mathGuide");
  const [ready, setReady] = useState(false);
  const label = t("noteFormula");
  useEffect(() => {
    const panel = dialog.current!,
      box = host.current!;
    let cancelled = false;
    panel.showModal();
    import("mathlive")
      .then(({ MathfieldElement }) => {
        if (cancelled) return;
        // KaTeX fonts are already bundled with the app. No external font or audio requests.
        MathfieldElement.fontsDirectory = null;
        MathfieldElement.soundsDirectory = null;
        const input = new MathfieldElement();
        input.mathVirtualKeyboardPolicy = "manual";
        input.setAttribute("aria-label", label);
        input.setAttribute("inputmode", "none");
        input.setAttribute("smart-mode", "off");
        input.addEventListener("input", () => {
          setError(undefined);
          if (!input.value.includes("\\placeholder")) setGuide("mathGuide");
        });
        box.replaceChildren(input);
        input.menuItems = [];
        input.setValue(draft.latex);
        field.current = input;
        setReady(true);
        input.focus();
      })
      .catch(() => {
        if (!cancelled) setError("mathUnavailable");
      });
    return () => {
      cancelled = true;
      field.current = null;
      box.replaceChildren();
      panel.close();
    };
  }, [draft, label]);
  function commit() {
    const input = field.current;
    if (!input) return;
    const latex = input.value.trim();
    if (latex.includes("\\placeholder")) return setError("mathIncomplete");
    if (
      !latex ||
      latex.includes("$") ||
      latex.includes("\n") ||
      input.errors.length
    )
      return setError("mathInvalid");
    try {
      katex.renderToString(latex, {
        throwOnError: true,
        trust: false,
        maxExpand: 100,
        maxSize: 10,
        strict: "ignore",
      });
    } catch {
      return setError("mathInvalid");
    }
    if (!apply(latex, display)) setError("noteLimit");
  }
  function press(
    command: "moveToPreviousChar" | "moveToNextChar" | "deleteBackward",
  ) {
    field.current?.focus();
    field.current?.executeCommand(command);
  }
  return (
    <dialog
      className={css.panel}
      ref={dialog}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      style={{ left: draft.left, top: draft.top }}
    >
      <div className={css.row}>
        <div className={css.choice}>
          {[false, true].map((block) => (
            <button
              key={Number(block)}
              type="button"
              aria-pressed={block === display}
              onClick={() => setDisplay(block)}
            >
              {t(block ? "blockMath" : "inlineMath")}
            </button>
          ))}
        </div>
        <button type="button" aria-label={t("close")} onClick={close}>
          <X size={19} />
        </button>
      </div>
      <div
        className={css.mathfield}
        ref={host}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            commit();
          }
        }}
      />
      <div className={css.keypad} onMouseDown={(e) => e.preventDefault()}>
        <div className={css.tabs}>
          {tabs.map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
            >
              {t(key)}
            </button>
          ))}
        </div>
        <div className={css.grid}>
          {keys[tab].map((item) => {
            const [face, source, name] =
              typeof item === "string"
                ? [item, item === "π" ? "\\pi" : item]
                : item;
            return (
              <button
                type="button"
                key={face}
                disabled={!ready}
                title={name ? t(name) : undefined}
                aria-label={name ? t(name) : face}
                onClick={() => {
                  const input = field.current;
                  if (!input) return;
                  input.focus();
                  const template =
                    !input.value &&
                    (source.startsWith("^") || source.startsWith("_"))
                      ? "#?" + source
                      : source;
                  input.insert(template, {
                    format: "latex",
                    selectionMode: template.includes("#?")
                      ? "placeholder"
                      : "after",
                  });
                  if (template.includes("#?"))
                    setGuide(
                      face === "fraction" ? "fractionGuide" : "mathSlot",
                    );
                }}
              >
                {face === "fraction" ? (
                  <span className={css.frac}>
                    □<span>□</span>
                  </span>
                ) : (
                  face
                )}
              </button>
            );
          })}
        </div>
        <div className={css.row}>
          <span className={css.hint} role={error ? "alert" : "status"}>
            {t(error ?? (ready ? guide : "mathLoading"))}
          </span>
          <button
            type="button"
            aria-label={t("mathBack")}
            onClick={() => press("moveToPreviousChar")}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            type="button"
            aria-label={t("mathForward")}
            onClick={() => press("moveToNextChar")}
          >
            <ArrowRight size={17} />
          </button>
          <button
            type="button"
            aria-label={t("mathErase")}
            onClick={() => press("deleteBackward")}
          >
            <Delete size={19} />
          </button>
        </div>
      </div>
      <div className={css.row}>
        <button type="button" onClick={draft.editing ? remove : close}>
          {t(draft.editing ? "delete" : "cancel")}
        </button>
        <button
          type="button"
          className={css.confirm}
          disabled={!ready}
          onClick={commit}
        >
          <Check size={16} />
          {t(draft.editing ? "applyFormula" : "insert")}
        </button>
      </div>
    </dialog>
  );
}
