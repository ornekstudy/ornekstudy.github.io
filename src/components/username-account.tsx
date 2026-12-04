"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { localize, type Localized } from "@/lib/exams";
import { accountsOrigin } from "@/lib/published-site";
import { maximumPasswordLength, minimumPasswordLength, usernamePattern } from "@/lib/username-credentials";
import { hostedSessionEvent } from "./account-boundary";
import { useExamText } from "./exam-locale";

const copy = {
  login: ["Войти", "Кіру", "Sign in"],
  register: ["Регистрация", "Тіркелу", "Register"],
  create: ["Создать аккаунт", "Аккаунт ашу", "Create account"],
  name: ["Имя на сайте", "Сайттағы атың", "Display name"],
  username: ["Логин", "Логин", "Username"],
  usernameHelp: ["От 3 до 24 символов. Латинские буквы, цифры и подчёркивание.", "3–24 таңба. Латын әріптері, сандар және астыңғы сызық.", "Use 3–24 letters, numbers, or underscores."],
  password: ["Пароль", "Құпиясөз", "Password"],
  passwordHelp: ["От 10 символов. Используй случайный пароль или фразу из несвязанных слов.", "Кемінде 10 таңба. Кездейсоқ құпиясөзді не байланыссыз сөздерден құралған тіркесті қолдан.", "Use at least 10 characters. Try a random password or a phrase made from unrelated words."],
  weak: ["Этот пароль легко угадать. Попробуй фразу из нескольких несвязанных слов.", "Бұл құпиясөзді табу оңай. Бір-біріне қатысы жоқ бірнеше сөзден тіркес құрап көр.", "This password is easy to guess. Try a phrase made from several unrelated words."],
  short: ["В пароле должно быть хотя бы 10 символов.", "Құпиясөзде кемінде 10 таңба болуы керек.", "Use at least 10 characters."],
  taken: ["Этот логин уже занят. Выбери другой.", "Бұл логин бос емес. Басқасын таңда.", "This username is taken. Pick another."],
  invalid: ["Проверь логин и пароль.", "Логин мен құпиясөзді тексер.", "Check your username and password."],
  retry: ["Слишком много попыток. Подожди минуту.", "Әрекет тым көп. Бір минут күт.", "Too many attempts. Wait a minute."],
  error: ["Не удалось выполнить действие. Попробуй ещё раз.", "Әрекет орындалмады. Қайталап көр.", "That did not work. Try again."],
  recover: ["Забыли пароль?", "Құпиясөзді ұмыттың ба?", "Forgot password?"],
  code: ["Резервный код", "Резервтік код", "Recovery code"],
  invalidCode: ["Проверь логин и код. Возможно, этот код уже использован.", "Логин мен кодты тексер. Бұл код қолданылып қойған болуы мүмкін.", "Check the username and code. The code may have been used."],
  reset: ["Сменить пароль", "Құпиясөзді ауыстыру", "Reset password"],
  registered: ["Аккаунт создан. Войди со своим логином и паролем.", "Аккаунт ашылды. Логинің мен құпиясөзің арқылы кір.", "Account created. Sign in with your username and password."],
  resetSuccess: ["Пароль обновлён. Войди с новым паролем.", "Құпиясөз жаңартылды. Жаңа құпиясөзбен кір.", "Password updated. Sign in with your new password."],
  legacy: ["Войти через почту", "Пошта арқылы кіру", "Sign in with email"],
  guest: ["Продолжить без аккаунта", "Аккаунтсыз жалғастыру", "Continue without an account"],
  cookies: ["Браузер блокирует сохранение входа. Попробуй обновить браузер или открыть сайт в актуальном Chrome, Firefox или Safari.", "Браузер кіруді сақтауды бөгеп тұр. Браузерді жаңарт немесе жаңа Chrome, Firefox не Safari қолдан.", "The browser blocked the sign-in cookie. Update your browser or try a current Chrome, Firefox, or Safari."],
  codes: ["Резервные коды", "Резервтік кодтар", "Recovery codes"],
  codesHelp: ["Сохрани коды в надёжном месте. Каждый подходит для одного сброса пароля. Эти коды показываются один раз.", "Кодтарды қауіпсіз жерде сақта. Әр код құпиясөзді бір рет ауыстыруға жарайды. Бұл кодтар бір рет көрсетіледі.", "Store these codes somewhere safe. Each resets your password once. These codes are shown once."],
  download: ["Скачать коды", "Кодтарды жүктеп алу", "Download codes"],
  saved: ["Коды сохранены, продолжить", "Кодтар сақталды, жалғастыру", "I saved my codes, continue"],
  renew: ["Выпустить новые коды", "Жаңа кодтар шығару", "Generate new codes"],
  renewHelp: ["Введи текущий пароль. После выпуска новых кодов прежние перестанут действовать.", "Ағымдағы құпиясөзді енгіз. Жаңа кодтар шыққан соң ескілері жарамсыз болады.", "Enter your current password. New codes replace the previous codes."],
  renewSession: ["Войди в аккаунт заново, чтобы выпустить новые коды.", "Жаңа кодтар шығару үшін қайта кір.", "Sign in again to generate new codes."],
} as const satisfies Record<string, Localized>;

type Word = keyof typeof copy;
type Mode = "login" | "register" | "recover";

export async function submitAccount(path: string, body: Record<string, string> = {}) {
  const response = await fetch(accountsOrigin + "/api/auth/" + path, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json() as { code?: string; recoveryCodes?: string[] };
  return { ...result, ok: response.ok, status: response.status };
}

function actionError(status: number, code?: string): Word {
  if (status === 429) return "retry";
  switch (code) {
    case "WEAK_PASSWORD": return "weak";
    case "SHORT_PASSWORD": return "short";
    case "USERNAME_IS_ALREADY_TAKEN":
    case "USERNAME_TAKEN": return "taken";
    case "INVALID_RECOVERY_CODE": return "invalidCode";
    case "INVALID_PASSWORD": return "invalid";
    case "SESSION_NOT_FRESH": return "renewSession";
    default: return "error";
  }
}

function RevealCodes({ codes, done }: { codes: string[]; done: () => void }) {
  const { locale } = useExamText();
  const word = (key: Word) => localize(copy[key], locale);
  function download() {
    const text = "Ornek Study — " + word("codes") + "\n\n" + codes.join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ornek-recovery-codes.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="exam-feedback">
      <h2>{word("codes")}</h2>
      <p>{word("codesHelp")}</p>
      <ul>{codes.map(code => <li key={code}><code>{code}</code></li>)}</ul>
      <div className="exam-actions">
        <button type="button" className="button secondary" onClick={download}>{word("download")}</button>
        <button type="button" className="button" onClick={done}>{word("saved")}</button>
      </div>
    </div>
  );
}

export function UsernameAccountForm({ embedded = false }: { embedded?: boolean }) {
  const { locale, t } = useExamText();
  const word = (key: Word) => localize(copy[key], locale);
  const [mode, setMode] = useState<Mode>("login");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Word>();
  const [codes, setCodes] = useState<string[]>();
  const login = mode === "login";

  function switchMode(next: Mode) {
    setMessage(undefined);
    setMode(next);
  }

  async function openAccount() {
    if (accountsOrigin || embedded) {
      // Do not reload away from the form if the browser discarded the session cookie.
      try {
        const endpoint = accountsOrigin ? accountsOrigin + "/api/site-session" : "/api/auth/get-session";
        const response = await fetch(endpoint, { credentials: "include", cache: "no-store" });
        const session = response.ok ? await response.json() : null;
        if (!session?.user) {
          setCodes(undefined);
          setMessage("cookies");
          return;
        }
      } catch {
        setCodes(undefined);
        setMessage("error");
        return;
      }
      if (accountsOrigin) window.dispatchEvent(new Event(hostedSessionEvent));
      else location.reload();
      return;
    }
    // Refresh the account provider with the new session cookie.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    location.assign("/account");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const credentials = { username, password: String(fields.get("password")) };
    setMessage(undefined);
    setBusy(true);
    try {
      if (login) {
        if (accountsOrigin) {
          const result = await submitAccount("sign-in/username", credentials);
          if (result.ok) await openAccount();
          else setMessage(result.status === 400 || result.status === 401 ? "invalid" : actionError(result.status, result.code));
          return;
        }
        const result = await authClient.signIn.username(credentials);
        if (!result.error) await openAccount();
        else setMessage(result.error.status === 429 ? "retry" : "invalid");
        return;
      }
      const result = mode === "register"
        ? await submitAccount("register-username", { ...credentials, name: String(fields.get("name")) })
        : await submitAccount("recover-username", { ...credentials, code: String(fields.get("code")) });
      if (!result.ok) setMessage(actionError(result.status, result.code));
      else if (mode === "register" && result.recoveryCodes) setCodes(result.recoveryCodes);
      else if (mode === "recover") {
        setMode("login");
        setMessage("resetSuccess");
      }
    } catch {
      setMessage("error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="exam-panel exam-auth-form">
      {codes ? <RevealCodes codes={codes} done={() => {
        setCodes(undefined);
        setMode("login");
        setMessage("registered");
      }} /> : (
        <>
          <div className="track-tabs">
            {(["login", "register"] as const).map(tab => (
              <button key={tab} type="button" disabled={busy} aria-pressed={tab === mode} className={tab === mode ? "active" : ""}
                onClick={() => switchMode(tab)}>{word(tab)}</button>
            ))}
          </div>
          {message && <p className="feedback" role="status">{word(message)}</p>}
          <form key={mode} className="exam-answer-form" onSubmit={submit}>
            {mode === "register" && (
              <label>{word("name")}<input name="name" autoComplete="nickname" minLength={2} maxLength={60} required /></label>
            )}
            <label>{word("username")}<input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false}
              value={username} onChange={event => setUsername(event.target.value)} pattern={usernamePattern.source}
              minLength={3} maxLength={24} aria-describedby={mode === "register" ? "username-help" : undefined} required /></label>
            {mode === "register" && <p className="exam-muted" id="username-help">{word("usernameHelp")}</p>}
            {mode === "recover" && (
              <label>{word("code")}<input name="code" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={80} required /></label>
            )}
            <label>{word("password")}<input name="password" type="password" autoComplete={login ? "current-password" : "new-password"}
              minLength={login ? undefined : minimumPasswordLength} maxLength={maximumPasswordLength}
              aria-describedby={login ? undefined : "username-password-help"} required /></label>
            {!login && <p className="exam-muted" id="username-password-help">{word("passwordHelp")}</p>}
            <button type="submit" className="button" disabled={busy}>
              {busy ? t("loading") : word(login ? "login" : mode === "register" ? "create" : "reset")}
            </button>
          </form>
          {login && <button type="button" className="button secondary" disabled={busy} onClick={() => switchMode("recover")}>{word("recover")}</button>}
          {!embedded && <div className="exam-actions">
            <Link className="text-link" href="/">{word("guest")}</Link>
            {!accountsOrigin && <Link className="text-link" href="/account?email=1">{word("legacy")}</Link>}
          </div>}
        </>
      )}
    </section>
  );
}

export function RenewRecoveryCodes() {
  const { locale, t } = useExamText();
  const word = (key: Word) => localize(copy[key], locale);
  const [codes, setCodes] = useState<string[]>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Word>();
  async function renew(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const password = String(new FormData(form).get("password"));
    setBusy(true);
    setMessage(undefined);
    try {
      const result = await submitAccount("renew-recovery-codes", { password });
      if (result.ok && result.recoveryCodes) {
        form.reset();
        setCodes(result.recoveryCodes);
      } else setMessage(actionError(result.status, result.code));
    } catch {
      setMessage("error");
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="exam-disclosure">
      <summary>{word("codes")}</summary>
      {codes ? <RevealCodes codes={codes} done={() => setCodes(undefined)} /> : (
        <form className="exam-answer-form" onSubmit={renew}>
          <p>{word("renewHelp")}</p>
          {message && <p role="status">{word(message)}</p>}
          <label>{word("password")}<input name="password" type="password" autoComplete="current-password" maxLength={maximumPasswordLength} required /></label>
          <button type="submit" className="button secondary" disabled={busy}>{busy ? t("loading") : word("renew")}</button>
        </form>
      )}
    </details>
  );
}
