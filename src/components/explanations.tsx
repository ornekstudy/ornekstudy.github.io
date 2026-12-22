"use client";

import katex from "katex";
import { Check } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { localize, type Locale, type Localized } from "@/lib/exams";
import type {
  Explanation,
  ExplanationLevel,
  ExplanationStep,
} from "@/lib/content-types";

export function Formula({ value }: { value: string }) {
  return (
    <div
      className="formula"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(value, {
          throwOnError: false,
          displayMode: true,
          trust: false,
        }),
      }}
    />
  );
}

const levels: {
  value: ExplanationLevel;
  title: Localized;
  description: Localized;
}[] = [
  {
    value: "foundations",
    title: ["С основ", "Негізінен", "Start with basics"],
    description: ["Разберём обозначения, знаки и базовые действия.", "Белгілер мен негізгі амалдарды түсіндіреміз.", "Review the notation, signs, and basic operations."],
  },
  {
    value: "standard",
    title: ["База уже есть", "Негізін білемін", "I know the basics"],
    description: ["Подробно изучим тему с опорой на 7–9 класс.", "7–9 сыныптағы білімге сүйеніп, тақырыпты талдаймыз.", "Learn the method using grades 7–9 mathematics."],
  },
  {
    value: "advanced",
    title: ["Хочу подробнее", "Толығырақ білгім келеді", "Show me more detail"],
    description: ["Добавим доказательства, обобщения и другие методы.", "Дәлелдер, жалпылаулар және басқа тәсілдер қосылады.", "Explore proofs, generalizations, and other methods."],
  },
];

export function ReaderTools({locale="ru",children,goal}:{locale?:Locale;children?:React.ReactNode;goal?:string}){
  const {progress}=useProgress();
  const current=levels.find(level=>level.value===progress.explanationLevel)!;
  return <details className="reader-tools">
    <summary>{localize(children?["Объяснение и инструменты","Түсіндіру және құралдар","Explanation and tools"]:["Объяснение","Түсіндіру","Explanation"],locale)} · {localize(current.title,locale)}</summary>
    {goal && <p className="reader-goal muted">{goal}</p>}
    <ExplanationSelector locale={locale}/>
    {children}
  </details>;
}

export function ExplanationSelector({ locale = "ru" }: { locale?: Locale }) {
  const { progress, setExplanationLevel } = useProgress();
  return <ExplanationOptions locale={locale} value={progress.explanationLevel} onChange={setExplanationLevel} />;
}

export function ExplanationOptions({ locale = "ru", value, onChange }: {
  locale?: Locale;
  value: ExplanationLevel;
  onChange: (value: ExplanationLevel) => void;
}) {
  const title = localize(["Как тебе объяснять?", "Қалай түсіндірген ыңғайлы?", "How much detail would you like?"], locale);
  return (
    <section
      className="explanation-picker"
      aria-labelledby="explanation-level-title"
    >
      <div className="section-title">
        <h2 id="explanation-level-title">{title}</h2>
        <span className="muted small-text">{localize(["Можно менять в любой момент", "Кез келген уақытта өзгерте аласың", "Change this anytime"], locale)}</span>
      </div>
      <div
        className="explanation-options"
        role="group"
        aria-labelledby="explanation-level-title"
      >
        {levels.map((level) => (
          <button
            type="button"
            key={level.value}
            className={`explanation-option ${value === level.value ? "selected" : ""}`}
            aria-pressed={value === level.value}
            onClick={() => onChange(level.value)}
          >
            <span className="explanation-option-title">
              {localize(level.title, locale)}
              {value === level.value && <Check size={15} />}
            </span>
            <span>{localize(level.description, locale)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function ExplanationSteps({ steps, afterFirst }: { afterFirst?: React.ReactNode; steps: readonly (Omit<ExplanationStep, "title"> & { title?: string })[] }) {
  return (
    <ol className="explanation-steps">
      {steps.map((step, index) => (
        <li key={`${index}-${step.title}`}>
          <div className="step-number" aria-hidden="true">
            {index + 1}
          </div>
          <div className="step-content">
            {step.title && <h3>{step.title}</h3>}
            <p>{step.text}</p>
            {step.formula && <Formula value={step.formula} />}
            {index === 0 && afterFirst}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ExplanationBody({ explanation }: { explanation: Explanation }) {
  const { progress } = useProgress();
  return (
    <div className="explanation-body">
      {progress.explanationLevel === "foundations" &&
        explanation.foundations.length > 0 && (
          <section className="foundation-section">
            <h3 className="explanation-section-title">
              Сначала разберём основу
            </h3>
            <ExplanationSteps steps={explanation.foundations} />
          </section>
        )}
      <ExplanationSteps steps={explanation.steps} />
      {progress.explanationLevel === "advanced" &&
        explanation.advanced.length > 0 && (
          <section className="advanced-section">
            <h3 className="explanation-section-title">
              Доказательства и дополнительные идеи
            </h3>
            <ExplanationSteps steps={explanation.advanced} />
          </section>
        )}
    </div>
  );
}
