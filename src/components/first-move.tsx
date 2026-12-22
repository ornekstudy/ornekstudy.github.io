"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { Opener } from "@/lib/lessons/opener";
import css from "./nine-guide.module.css";

export function FirstMove({ task }: { task: Opener }) {
  const [selected, select] = useState<string>();
  const [prompt, options, answer, hint, reasoning] = task;
  const correct = selected === answer;
  return <div className={css.quiz} data-first-move="" role="group" aria-label={prompt}>
    <h3>{prompt}</h3>
    <div className={css.options} style={{gridTemplateColumns: `repeat(${options.length},minmax(0,1fr))`}}>
      {options.map(option => <button key={option} type="button"
        aria-pressed={selected === option} data-right={selected === option ? correct : undefined}
        onClick={() => select(option)}>{option}</button>)}
    </div>
    <div role="status" data-right={correct}>
      {selected && <><strong>{correct ? "Верно. " : "Попробуй ещё. "}</strong>{correct ? reasoning : hint}</>}
    </div>
  </div>;
}

// Keep a single figure mounted while switching from the warm-up to the worked example.
export function GuidedOpening({task, picture, children, frame, change, extra, check}: {
  task: Opener;
  picture: ReactNode;
  children: ReactNode;
  frame: number;
  change: (step: number) => void;
  extra: ReactNode;
  check: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  return <>
    <div className={css.panel}>
      <div className={css.display} data-opening={!expanded}>
        {picture}
        <div hidden={expanded}><FirstMove task={task}/></div>
        {expanded && children}
      </div>
      <div className={css.actions}>
        <button type="button" className={css.toggle} aria-expanded={expanded}
          onClick={() => {change(0); setExpanded(!expanded);}}>
          {expanded ? "К вопросу" : "Разобрать по шагам"}<ChevronDown size={16} aria-hidden/>
        </button>
        {expanded && <div className={css.pager}>
          <button type="button" disabled={!frame} aria-label="Назад по разбору" onClick={() => change(frame-1)}>←</button>
          <span>{frame+1} / 3</span>
          <button type="button" disabled={frame===2} aria-label="Дальше по разбору" onClick={() => change(frame+1)}>→</button>
        </div>}
      </div>
      {expanded && extra}
    </div>
    <details className={css.transfer}>
      <summary>Попробовать на другом примере<ChevronDown size={16} aria-hidden/></summary>
      {check}
    </details>
  </>;
}
