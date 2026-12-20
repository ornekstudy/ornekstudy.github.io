"use client";

import { SoundSettings } from "./sound-settings";
import { LocaleControl, useExamText } from "./exam-locale";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useProgress } from "@/lib/progress";

export function SettingsPage() {
  const { progress, setTheme, setSolutionMode, exportProgress } = useProgress();
  const { t } = useExamText();
  const themes = [{ value: "light", icon: Sun }, { value: "dark", icon: Moon }, { value: "system", icon: Monitor }] as const;
  return (
    <div className="exam-page settings-page">
      <header className="exam-heading"><h1>{t("settings")}</h1></header>
      <section className="exam-panel">
        <div className="exam-horizontal"><h2>{t("language")}</h2><LocaleControl /></div>
        <p>{t("schoolLanguage")}</p>
      </section>
      <section className="exam-panel">
        <h2>{t("appearance")}</h2>
        <div className="theme-options">
          {themes.map(({ value, icon: Icon }) => (
            <button key={value} aria-pressed={progress.theme === value} onClick={() => setTheme(value)}
              className={progress.theme === value ? "theme-option selected" : "theme-option"}>
              <Icon size={22} aria-hidden="true" />
              <span>{t(value === "system" ? "systemTheme" : value)}</span>
              {progress.theme === value && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </section>
      <SoundSettings />
      <section className="exam-panel">
        <h2>{t("solutions")}</h2>
        <label>{t("solutionTiming")}
          <select value={progress.solutionMode} onChange={e => setSolutionMode(e.target.value as typeof progress.solutionMode)}>
            <option value="after-attempt">{t("onRequest")}</option>
            <option value="always">{t("byPrompt")}</option>
          </select>
        </label>
        <p>{t("solutionHelp")}</p>
      </section>
      <section className="exam-panel">
        <h2>{t("data")}</h2>
        <p>{t("dataHelp")}</p>
        <button className="button secondary" onClick={exportProgress}>{t("export")}</button>
      </section>
    </div>
  );
}
