"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useExamText } from "@/components/exam-locale";

// Old bookmarks also need to work in the static GitHub Pages build.
export default function LegacyDashboard() {
  const router = useRouter();
  const { t } = useExamText();
  useEffect(() => { router.replace("/today"); }, [router]);
  return <Link href="/today" replace>{t("today")}</Link>;
}
