"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen, CalendarDays, ChartNoAxesCombined, ChartSpline, Check, ClipboardList, FlaskConical, House,
  LayoutDashboard, Library, Moon, NotebookPen, PanelsTopLeft, Route, Settings2, Sun, UserRound, Wrench,
} from "lucide-react";
import { useAccount } from "./account-boundary";
import { StudyIntro } from "./study-intro";
import { accountEntry } from "@/lib/study-entry";
import { BrandImage } from "./brand-image";
import { LocaleControl, useExamText } from "./exam-locale";
import { StudyTabs, studyLocation } from "./study-navigation";
import { useProgress } from "@/lib/progress";
import { playSound } from "@/lib/sounds";
import { accountsOrigin } from "@/lib/published-site";

const Formula = dynamic(() => import("./explanations").then(module => module.Formula));
const FocusToggle = dynamic(() => import("./learning-feedback").then(module => module.FocusToggle));

const primary = [
  { href: "/today", label: "today", icon: House, tone: "today" },
  { href: "/preparation", label: "prep", mobileLabel: "prepShort", icon: Route, tone: "exam" },
  { href: "/learn", label: "learnMath", mobileLabel: "mathShort", icon: BookOpen, tone: "math" },
  { href: "/questions", label: "drillQuestions", icon: ClipboardList, tone: "practice" },
  { href: "/progress", label: "progress", icon: ChartNoAxesCombined, tone: "results" },
  { href: "/planner", label: "scheduleTab", icon: CalendarDays, tone: "plan" },
] as const;
const mobilePrimary = primary.filter(item => item.href !== "/planner");
const tools = [
  { href: "/workspace", label: "workspace", icon: PanelsTopLeft },
  { href: "/workspace/notebook", label: "notebook", icon: NotebookPen },
  { href: "/workspace/library", label: "library", icon: Library },
  { href: "/workspace/lab", label: "lab", icon: FlaskConical },
  { href: "/graph", label: "graph", icon: ChartSpline },
  { href: "/dashboard", label: "schoolDashboard", icon: LayoutDashboard },
  { href: "/settings", label: "settings", icon: Settings2 },
] as const;
type NavItem = typeof primary[number];

export function Shell({ children, compactAccount = false }: { children: React.ReactNode; compactAccount?: boolean }) {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const { ready, progress, storageError, syncStatus, retrySave, setTheme, conflict, resolveConflict, exportProgress, devicePractice } = useProgress();
  const shownStatus = devicePractice && pathname === "/questions" && syncStatus === "savedAccount" ? "savedDevice" : syncStatus;
  const { t, locale } = useExamText();
  const user = useAccount();
  const toolMenu = useRef<HTMLDivElement>(null);
  const examLesson = /^\/preparation\/[^/]+\/study(?:\/[^/]+)?$/.test(pathname);
  const focus = progress.focusMode && (pathname.startsWith("/learn/") || pathname === "/practice" || examLesson);
  const study = studyLocation(pathname);
  const navPath = study?.section.href ?? (pathname === "/" ? "/today" : pathname === "/analytics" ? "/progress" : pathname);
  const current = primary.find(item => navPath === item.href);
  const tool = [...tools].reverse().find(item => pathname === item.href || pathname.startsWith(item.href + "/"));
  const heading = pathname === "/account" ? t("account")
    : study && study.section.href !== pathname ? t(study.tab.label)
    : tool ? t(tool.label) : current ? t(current.label) : "Ornek Study";
  const legacy = ["/dashboard", "/tree", "/analytics", "/practice", "/planner"].includes(pathname) || pathname.startsWith("/learn");
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  useEffect(() => { toolMenu.current?.hidePopover(); }, [pathname]);
  useEffect(() => {
    if (!ready) return;
    const click = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("button:not(:disabled),a"))
        playSound("click", !progress.soundMuted, progress.soundVolume);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [ready, progress.soundMuted, progress.soundVolume]);

  const accountEnabled = process.env.NEXT_PUBLIC_ORNEK_GUEST !== "1" || Boolean(accountsOrigin);
  if (accountEnabled && pathname === "/account" && (!user || compactAccount)) {
    return <div className={compactAccount ? undefined : "public-account"}>
      {!compactAccount && <Link href="/" className="account-home" aria-label="Ornek Study"><BrandImage variant="wordmark" /></Link>}
      <main>{children}</main>
    </div>;
  }
  if (accountEnabled && !user && pathname === "/") return <StudyIntro />;

  function navLink(item: NavItem, mobile = false) {
    const { href, label, icon: Icon } = item;
    const visibleLabel = mobile && "mobileLabel" in item ? item.mobileLabel : label;
    const active = mobile && current?.href === "/planner" ? href === "/today" : current?.href === href;
    return <Link key={href} href={href} data-tone={item.tone}
      className={(mobile ? "exam-mobile-link" : "nav-link") + (active ? " active" : "")}
      aria-label={visibleLabel === label ? undefined : t(label)}
      aria-current={active ? (pathname === href ? "page" : "location") : undefined}>
      <span className="primary-nav-icon" aria-hidden="true"><Icon size={20} strokeWidth={1.8} /></span>
      <span className="primary-nav-label">{t(visibleLabel)}</span>
    </Link>;
  }

  return (
    <div className={"app-shell exam-shell" + (focus ? " focus-shell" : "")}>
      <a href="#main" className="skip-link">{t("skip")}</a>
      {!focus && <aside className="sidebar exam-sidebar">
        <Link href="/" className="brand-home" aria-label="Ornek Study">
          <BrandImage variant="wordmark" />
        </Link>
        <nav className="main-nav" aria-label={t("nav")}>
          {primary.map(item => navLink(item))}
        </nav>
        <div className="sidebar-formulas" aria-hidden="true">
          <Formula value="a^2 + b^2 = c^2" />
          <Formula value="\sin^2 x + \cos^2 x = 1" />
          <Formula value="\int_0^1 x\,dx = \tfrac12" />
        </div>
      </aside>}
      <div className="main-shell">
        <header className="topbar">
          {!focus && <Link href="/" className="brand-home-mobile" aria-label="Ornek Study">
            <BrandImage variant="wordmark" />
            <BrandImage variant="icon" />
          </Link>}
          <div className="breadcrumb"><span>{focus ? t("focus") : "Ornek Study"}</span><strong>{heading}</strong></div>
          <div className="top-actions">
            <span className="save-status">{ready && !storageError && <Check size={13} aria-hidden="true" />}{t(ready ? shownStatus : "loading")}</span>
            {focus && <FocusToggle />}
            <LocaleControl />
            <button className="icon-button theme-switch" aria-label={t("theme")} title={t("theme")}
              onClick={() => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")}>
              <Sun className="sun-icon" size={18} /><Moon className="moon-icon" size={18} />
            </button>
            {!focus && accountEnabled && <Link href={user ? "/account" : accountEntry(pathname)} className="account-link" aria-label={t(user ? "account" : "signIn")}
              onNavigate={event => {
                if (user || (!location.search && !location.hash)) return;
                event.preventDefault();
                router.push(accountEntry(pathname + location.search + location.hash));
              }}>
              <UserRound size={18} aria-hidden="true" /><span>{user?.name ?? t("signIn")}</span>
            </Link>}
            {!focus && <>
              <button type="button" className="preparation-tools button secondary" popoverTarget="study-tools" aria-label={t("myTools")}>
                <Wrench size={16} aria-hidden="true" /><span>{t("myTools")}</span>
              </button>
              <div className="preparation-tools-menu" id="study-tools" popover="auto" ref={toolMenu}>
                <strong>{t("myTools")}</strong>
                {tools.map(({ href, label, icon: Icon }) => <Link href={href} key={href} onClick={() => toolMenu.current?.hidePopover()}>
                  <Icon size={16} aria-hidden="true" />{t(label)}
                </Link>)}
              </div>
            </>}
          </div>
        </header>
        <main id="main" tabIndex={-1} lang={legacy ? "ru" : undefined}>
          {storageError && <div role="alert" className="storage-warning" lang={locale}>
            {locale === "ru" ? storageError : t(ready ? "storageIssue" : "loadIssue")}{" "}
            <button className="text-button" onClick={exportProgress}>{t("export")}</button>{" "}
            {conflict && <div className="flex flex-wrap gap-3">
              <button className="button secondary" onClick={() => resolveConflict("local")}>{t("keepMine")}</button>
              <button className="button secondary" onClick={() => resolveConflict("remote")}>{t("keepRemote")}</button>
            </div>}
            <button className="text-button" onClick={retrySave}>{t("retry")}</button>{" "}
            <button className="text-button" onClick={() => location.reload()}>{t("reload")}</button>
          </div>}
          {ready ? <>{study && !focus && <StudyTabs path={pathname} location={study} />}{children}</> : !storageError && <div className="loading-state" role="status" lang={locale}><span className="loading-orbit" />{t("loading")}</div>}
        </main>
        {!focus && <footer className="footer"><Link href="/" aria-label="Ornek Study"><BrandImage variant="lockup" /></Link></footer>}
      </div>
      {!focus && <nav className="mobile-nav exam-mobile-nav" aria-label={t("nav")}>
        {mobilePrimary.map(item => navLink(item, true))}
      </nav>}
    </div>
  );
}
