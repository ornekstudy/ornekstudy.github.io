"use client";
import { examTopics } from "@/lib/exam-lessons";
import { linearReview, reviewHref } from "@/lib/linear-review";
import { localize } from "@/lib/exams";
import { useExamText } from "../exam-locale";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { revisionQueue } from "@/lib/learning";
import { todayKey } from "@/lib/dates";
import { useWorkspaceText } from "@/lib/workspace/i18n";
import type { MessageKey } from "@/lib/workspace/messages";
import { WorkspaceEmpty } from "./shared";
export function WorkspaceReview() {
  const { progress } = useProgress(),
    { t, date } = useWorkspaceText();
  const exam = useExamText();
  const repairs = Object.values(examTopics).flat().flatMap(lesson => {
    const repair = linearReview(progress.examPreparation,todayKey(),lesson)[0];
    return repair ? [{lesson, repair}] : [];
  });
  const queue = revisionQueue(progress, todayKey()),
    ready = queue.filter((r) => r.ready),
    upcoming = queue.filter((r) => !r.ready);
  return (
    <div className="ws-page">
      <header className="ws-page-header">
        <div>
          <p className="eyebrow">SMART REVISION</p>
          <h1>{t("revision")}</h1>
          <p>{t("reviewIntro")}</p>
        </div>
        <RotateCcw size={26} strokeWidth={1.4} />
      </header>
      {repairs.map(({lesson,repair}) => <section key={lesson.id} className="ws-review-group"><h2>{exam.t(repair.ready ? repair.round ? "repairDelayed" : "repairNew" : "repairScheduled")}</h2>
        <Link className="ws-review-row" href={reviewHref(lesson.track, lesson)}><strong>{exam.trackName(lesson.track)} · {localize(lesson.title, exam.locale)}</strong><time dateTime={repair.due}>{date(repair.due)}</time><ArrowRight size={17} /></Link>
      </section>)}
      {!ready.length && !repairs.length && (
        <WorkspaceEmpty title={t("noRevision")} description={t("revisionHelp")}>
          <Link className="button secondary" href="/workspace/library">
            {t("library")}
          </Link>
        </WorkspaceEmpty>
      )}
      {[
        { title: t("due"), items: ready },
        { title: t("upcoming"), items: upcoming },
      ]
        .filter((group) => group.items.length)
        .map((group) => (
          <section key={group.title} className="ws-review-group">
            <h2>
              {group.title} <span className="muted">{group.items.length}</span>
            </h2>
            <div className="ws-material-list">
              {group.items.map((item) => (
                <Link className="ws-review-row" href={item.href} key={item.id}>
                  <span>
                    <strong>{item.title}</strong>
                    <small>
                      {t(item.kind === "practice" ? "course" : "personal")} ·{" "}
                      {t(item.reasonKey as MessageKey)}
                    </small>
                  </span>
                  <time>{date(item.due)}</time>
                  <ArrowRight size={17} />
                </Link>
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}
