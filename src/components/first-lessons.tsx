import { StudyArt } from "./study-art";
import Link from "next/link";
import {ArrowRight} from "lucide-react";
import {examTopics,examTopicHref} from "@/lib/exam-lessons";
import {localize, trackIds} from "@/lib/exams";
import {useExamText} from "./exam-locale";

export function FirstLessons({ illustrated = false }: { illustrated?: boolean } = {}) {
  const {t,locale,trackName}=useExamText();
  return <div className="first-lessons" id="first-lessons">
    <h2>{t("firstChoice")}{illustrated && <StudyArt place="intro" />}</h2>
    {trackIds.map(track=>{
      const first=examTopics[track][0];
      return <Link href={examTopicHref(first)} key={track} data-track={track}>
        <span><strong>{trackName(track)}</strong><small>{localize(first.title,locale)} · {first.minutes} {t("minute")}</small></span>
        <ArrowRight size={19} aria-hidden="true"/>
      </Link>;
    })}
  </div>;
}

