"use client";

import Link from "next/link";
import { useExamText } from "./exam-locale";

const sections = [
  {
    href: "/preparation", label: "prepNav",
    tabs: [
      { href: "/preparation", label: "allExamTracks", paths: ["/preparation", "/path", "/setup"] },
      { href: "/mock-exams", label: "mock", paths: ["/mock-exams"] },
      { href: "/demo", label: "examSampleExtra", paths: ["/demo", "/training"] },
    ],
  },
  {
    href: "/learn", label: "mathNav",
    tabs: [
      { href: "/learn", label: "lessonsTab", paths: ["/learn", "/dashboard"] },
      { href: "/tree", label: "tree", paths: ["/tree"] },
      { href: "/practice", label: "practice", paths: ["/practice"] },
      { href: "/workspace/review", label: "review", paths: ["/workspace/review"] },
    ],
  },
] as const;

export function studyLocation(path: string) {
  for (const section of sections) {
    const tab = section.tabs.find(item => item.paths.some(prefix => path === prefix || path.startsWith(prefix + "/")));
    if (tab) return { section, tab };
  }
}

export function StudyTabs({ path, location }: { path: string; location: NonNullable<ReturnType<typeof studyLocation>> }) {
  const { locale, t } = useExamText();
  const { section, tab: active } = location;
  // Track pages have their own lesson list, and lessons have a direct link back to that list.
  if (path.startsWith("/preparation/")) return null;
  return (
    <nav className="preparation-tabs" data-exams={section.href === "/preparation" || undefined} aria-label={t(section.label)} lang={locale}>
      {section.tabs.map(tab => (
        <Link href={tab.href} key={tab.href} aria-current={active === tab ? (path === tab.href ? "page" : "location") : undefined}>
          {t(tab.label)}
        </Link>
      ))}
    </nav>
  );
}
