import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { Rule } from "@/lib/lessons/rule";

// Leave the lesson's worked steps and diagrams in place. The extra check is optional.
export function LessonRule({ rule, children }: { rule?: Rule; children: ReactNode }) {
  if (!rule) return <>{children}</>;
  const [, introduction, question, answer] = rule;
  return <>
    <p className="rule-introduction">{introduction}</p>
    {children}
    <details className="rule-check">
      <summary><span>{question}</span><ChevronDown size={18} aria-hidden /></summary>
      <p>{answer}</p>
    </details>
  </>;
}
