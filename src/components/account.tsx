"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { studyDestination } from "@/lib/study-entry";
import { authClient } from "@/lib/auth-client";
import { localize, type Localized } from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import { hostedSessionEvent, useAccount, useHostedAccountStatus } from "./account-boundary";
import { useExamText } from "./exam-locale";
import { RenewRecoveryCodes, submitAccount, UsernameAccountForm } from "./username-account";

const copy = {
  unavailable: ["Сейчас не удаётся подключиться к аккаунту. Обнови страницу чуть позже.", "Аккаунтқа қазір қосылу мүмкін болмады. Бетті сәл кейін жаңартып көр.", "We couldn’t connect to your account. Please refresh the page in a moment."],
  usernameLogin: ["Войти по логину", "Логин арқылы кіру", "Sign in with a username"],
  resume: ["Продолжай с того же места", "Тоқтаған жеріңнен жалғастыр", "Pick up where you left off"],
  description: ["Цели, планы, уроки и результаты в одном аккаунте.", "Мақсаттар, жоспарлар, сабақтар мен нәтижелер бір аккаунтта.", "Keep your goals, plans, lessons, and results in one account."],
  login: ["Вход", "Кіру", "Sign in"],
  register: ["Регистрация", "Тіркелу", "Register"],
  name: ["Имя", "Аты", "Name"],
  email: ["Почта", "Электрондық пошта", "Email"],
  password: ["Пароль", "Құпиясөз", "Password"],
  passwordHelp: ["Минимум 10 символов.", "Кемінде 10 таңба.", "Use at least 10 characters."],
  create: ["Создать аккаунт", "Аккаунт ашу", "Create account"],
  google: ["Продолжить с Google", "Google арқылы жалғастыру", "Continue with Google"],
  oauthError: ["Не удалось войти через Google. Попробуй снова или войди по почте.", "Google арқылы кіру сәтсіз болды. Қайтала немесе пошта арқылы кір.", "Google sign-in failed. Try again or sign in with email."],
  duplicate: ["Эта почта уже используется. Перейди ко входу.", "Бұл электрондық пошта тіркелген. Кіру бөліміне өт.", "This email is already registered. Sign in instead."],
  loginError: ["Не удалось войти. Проверь почту и пароль. После нескольких попыток подожди минуту.", "Кіру сәтсіз болды. Пошта мен құпиясөзді тексер. Бірнеше әрекеттен кейін бір минут күт.", "Could not sign in. Check your email and password. After several attempts, wait a minute."],
  registerError: ["Не удалось создать аккаунт. Проверь поля или попробуй другую почту.", "Аккаунт ашылмады. Өрістерді тексер немесе басқа пошта енгіз.", "Could not create an account. Check the fields or try a different email."],
  networkError: ["Нет связи с сервером. Попробуй снова.", "Сервермен байланыс жоқ. Қайта көр.", "Could not reach the server. Try again."],
  signOutError: ["Не удалось выйти. Проверь подключение и попробуй снова.", "Шығу сәтсіз болды. Байланысты тексеріп, қайта көр.", "Could not sign out. Check your connection and try again."],
  importGuest: ["Перенести прогресс", "Нәтижелерді көшіру", "Import progress"],
  importHelp: ["Добавь уроки, результаты задач, план и заметки из этого браузера. Если одна запись есть в обоих местах, сохранится версия из аккаунта.", "Осы браузердегі сабақтарыңды, есеп нәтижелерін, жоспарың мен жазбаларыңды қос. Бір жазба екі жерде де болса, аккаунттағы нұсқа сақталады.", "Bring your lessons, practice results, plan and notes from this browser. When an entry exists in both places, the account version takes priority."],
  imported: ["Гостевой прогресс сохранён в аккаунте.", "Қонақ ретінде оқығандағы нәтижелерің аккаунтта сақталды.", "Your guest progress is saved in your account."],
  signOut: ["Выйти из аккаунта", "Аккаунттан шығу", "Sign out"],
  about: ["О платформе", "Платформа туралы", "About Ornek"],
  mailOff: ["Отправка писем пока не настроена на этом сервере.", "Бұл серверде хат жіберу әлі бапталмаған.", "Email delivery is not configured on this server."],
  mailOutbox: ["В тестовом режиме письма сохраняются на компьютере в папку mail.", "Сынақ режимінде хаттар компьютердегі mail қалтасына сақталады.", "In test mode, email is stored in the local mail folder."],
  needVerify: ["Подтверди почту, чтобы войти. Если письма нет, запроси новое.", "Кіру үшін поштаңды раста. Хат келмесе, жаңасын сұра.", "Confirm your email to sign in. If the message is missing, request another one."],
  verifySent: ["Проверь папки «Входящие» и «Спам». Если почта ещё не подтверждена, туда придёт ссылка.", "«Кіріс» пен «Спам» қалталарын тексер. Пошта расталмаса, сілтеме сол жерге келеді.", "Check your inbox and spam folder. A link will arrive if your email still needs confirmation."],
  verifyTitle: ["Подтверждение почты", "Поштаны растау", "Confirm your email"],
  verifyAgain: ["Отправить письмо снова", "Хатты қайта жіберу", "Resend verification email"],
  verifyInvalid: ["Ссылка подтверждения устарела или недействительна. Запроси новую.", "Растау сілтемесі жарамсыз немесе мерзімі өткен. Жаңасын сұра.", "The verification link is invalid or has expired. Request a new one."],
  verified: ["Почта подтверждена. Войди со своим паролем.", "Пошта расталды. Құпиясөзіңмен кір.", "Email confirmed. Sign in with your password."],
  forgot: ["Забыли пароль?", "Құпиясөзіңді ұмыттың ба?", "Forgot password?"],
  recover: ["Восстановление пароля", "Құпиясөзді қалпына келтіру", "Recover your password"],
  sendReset: ["Отправить ссылку", "Сілтеме жіберу", "Send reset link"],
  resetSent: ["Если аккаунт с этой почтой существует, придёт письмо со ссылкой для сброса пароля.", "Осы поштаға тіркелген аккаунт болса, құпиясөзді қалпына келтіру сілтемесі келеді.", "If an account uses this email address, a password reset link will arrive."],
  resetTitle: ["Новый пароль", "Жаңа құпиясөз", "New password"],
  resetConfirm: ["Повтори новый пароль", "Жаңа құпиясөзді қайтала", "Repeat your new password"],
  passwordMismatch: ["Пароли должны совпадать.", "Құпиясөздер сәйкес болуы керек.", "The two passwords must match."],
  resetInvalid: ["Ссылка сброса устарела или уже использована. Запроси новую.", "Қалпына келтіру сілтемесі жарамсыз немесе қолданылған. Жаңасын сұра.", "This reset link has expired or has already been used. Request a new one."],
  savePassword: ["Сохранить новый пароль", "Жаңа құпиясөзді сақтау", "Save new password"],
  passwordChanged: ["Пароль обновлён. Войди с новым паролем.", "Құпиясөз жаңартылды. Жаңа құпиясөзбен кір.", "Password updated. Sign in with the new password."],
  sendFailed: ["Не удалось обработать запрос на письмо. Попробуй немного позже.", "Хат сұрауы орындалмады. Сәл кейінірек қайтала.", "Could not process the email request. Try again shortly."],
  slowDown: ["Слишком много попыток. Подожди минуту и попробуй снова.", "Әрекет тым көп. Бір минут күтіп, қайталап көр.", "Too many attempts. Wait a minute and try again."],
  backToLogin: ["Ко входу", "Кіруге оралу", "Back to sign in"],
  transferTitle: ["В этом браузере есть гостевой прогресс", "Бұл браузерде қонақ ретінде оқығандағы нәтижелерің бар", "This browser has guest progress"],
  later: ["Позже", "Кейінірек", "Later"],
} as const satisfies Record<string, Localized>;

type Message = keyof typeof copy;
type Mode = "login" | "register" | "verify" | "recover" | "reset";

export function GuestProgressActions() {
  const { importGuest, guestImport, dismissGuestImport, syncStatus } = useProgress();
  const { locale, t } = useExamText();
  const [imported, setImported] = useState(false);
  const word = (key: Message) => localize(copy[key], locale);
  if (guestImport === "none") return null;
  if (imported) return <p className="feedback" role="status">{syncStatus === "savedAccount" ? word("imported") : t(syncStatus)}</p>;
  return (
    <div className="exam-feedback">
      <h3>{word("transferTitle")}</h3>
      <p>{word("importHelp")}</p>
      <div className="exam-actions">
        <button type="button" className={guestImport === "offer" ? "button" : "button secondary"}
          disabled={syncStatus !== "savedAccount"} onClick={() => setImported(importGuest())}>{word("importGuest")}</button>
        {guestImport === "offer" && <button type="button" className="button secondary" onClick={dismissGuestImport}>{word("later")}</button>}
      </div>
    </div>
  );
}

export function AccountPage(props: Parameters<typeof AccountContent>[0]) {
  return <Suspense><AccountContent {...props} /></Suspense>;
}

function AccountContent({
  embedded = false,
  hosted = false,
  google,
  legacyEmail,
  mailMode,
  resetToken,
  initialMessage,
}: {
  embedded?: boolean;
  hosted?: boolean;
  google: boolean;
  legacyEmail: boolean;
  mailMode: "smtp" | "outbox" | "none";
  resetToken?: string;
  initialMessage: Message | null;
}) {
  const user = useAccount();
  const accountStatus = useHostedAccountStatus();
  const { syncStatus, ready, guestImport } = useProgress();
  const params = useSearchParams();
  const router = useRouter();
  const destination = studyDestination(params.get("next"));
  const accountHref = (query = "") => "/account" + (query || destination
    ? "?" + [query, destination && "next=" + encodeURIComponent(destination)].filter(Boolean).join("&") : "");
  const register = params.get("mode") === "register";
  useEffect(() => {
    if (!embedded && user && ready && destination && guestImport !== "offer" && syncStatus === "savedAccount") router.replace(destination);
  }, [user, ready, router, destination, embedded, guestImport, syncStatus]);
  const { locale, t } = useExamText();
  const word = (key: Message) => localize(copy[key], locale);
  const [mode, setMode] = useState<Mode>(
    resetToken !== undefined ? resetToken ? "reset" : "recover"
      : initialMessage === "verifyInvalid" ? "verify" : register ? "register" : "login",
  );
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(resetToken === "" ? "resetInvalid" : initialMessage);
  const emailEnabled = mailMode !== "none";
  const profile = mode !== "reset" && mode !== "recover" ? user : null;
  const choosingCredentials = mode === "login" || mode === "register";
  const title = mode === "recover" ? "recover" : mode === "verify" ? "verifyTitle" : mode === "reset" ? "resetTitle" : "resume";
  const mailHeaders = { headers: { "X-Ornek-Locale": locale } };

  function showMode(next: Mode) {
    setMode(next);
    setMessage(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const address = email.trim();
    const password = String(fields.get("password") ?? "");
    if (mode === "reset" && password !== fields.get("confirmPassword")) {
      setMessage("passwordMismatch");
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      switch (mode) {
        case "verify":
        case "recover": {
          const result = mode === "verify"
            ? await authClient.sendVerificationEmail({ email: address, callbackURL: accountHref("verified=1") }, mailHeaders)
            : await authClient.requestPasswordReset({ email: address, redirectTo: accountHref("reset=1") }, mailHeaders);
          setMessage(result.error
            ? result.error.status === 429 ? "slowDown" : "sendFailed"
            : mode === "verify" ? "verifySent" : "resetSent");
          break;
        }
        case "reset": {
          if (!resetToken) break;
          const result = await authClient.resetPassword({ newPassword: password, token: resetToken });
          if (result.error) {
            if (result.error.code === "INVALID_TOKEN") {
              setMode("recover");
              setMessage("resetInvalid");
            } else setMessage(result.error.status === 429 ? "slowDown" : "sendFailed");
          } else {
            // Drop the used token from the history entry.
            window.location.replace(accountHref("password=changed"));
          }
          break;
        }
        case "register":
        case "login": {
          const result = mode === "register"
            ? await authClient.signUp.email({
              email: address, password, name: String(fields.get("name")).trim(), callbackURL: accountHref("verified=1"),
            }, mailHeaders)
            : await authClient.signIn.email({ email: address, password, callbackURL: accountHref("verified=1") }, mailHeaders);
          if (result.error) {
            if (mode === "login" && result.error.code === "EMAIL_NOT_VERIFIED") {
              setMode("verify");
              setMessage("needVerify");
            } else if (result.error.status === 429) setMessage("slowDown");
            else if (result.error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") setMessage("duplicate");
            else setMessage(mode === "login" ? "loginError" : "registerError");
          } else if (mode === "register" && emailEnabled) {
            setMode("verify");
            setMessage("verifySent");
          } else {
            // Reload the account provider under the new session.
            location.reload();
          }
          break;
        }
      }
    } catch {
      setMessage("networkError");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      if (hosted) {
        const result = await submitAccount("sign-out");
        if (!result.ok) throw new Error();
        window.dispatchEvent(new Event(hostedSessionEvent));
        setBusy(false);
      } else {
        const result = await authClient.signOut();
        if (result.error) throw new Error();
        location.reload();
      }
    } catch {
      setMessage("signOutError");
      setBusy(false);
    }
  }

  async function signInGoogle() {
    setBusy(true);
    setMessage(null);
    try {
      const result = await authClient.signIn.social({
        provider: "google", callbackURL: accountHref(), errorCallbackURL: accountHref("error=google"),
      });
      if (result.error) setMessage("oauthError");
    } catch {
      setMessage("oauthError");
    } finally {
      setBusy(false);
    }
  }

  const submitLabel = mode === "login" ? "login" : mode === "register" ? "create"
    : mode === "verify" ? "verifyAgain" : mode === "recover" ? "sendReset" : "savePassword";

  return (
    <div className="exam-page">
      <header className="exam-heading">
        <h1>{profile || hosted ? t("account") : word(title)}</h1>
        {choosingCredentials && <p>{word("description")}</p>}
      </header>
      {hosted && accountStatus === "unavailable" && <p className="feedback" role="status">{word("unavailable")}</p>}
      {profile ? (
        <section className="exam-panel exam-form">
          <h2>{profile.name}</h2>
          <p>{profile.username ?? profile.email}</p>
          <p role="status">{t(syncStatus)}</p>
          {!embedded && <GuestProgressActions />}
          {message && <p className="feedback" role="status">{word(message)}</p>}
          <div className="exam-actions">
            {!embedded && <Link href={destination ?? "/today"} className="button">{t(destination ? "resume" : "today")}</Link>}
            <button type="button" className="button secondary" disabled={busy || syncStatus !== "savedAccount"}
              onClick={() => void signOut()}>{word("signOut")}</button>
          </div>
          {profile.username && <RenewRecoveryCodes />}
          {!embedded && <Link href="/tree" className="text-link">{t("tree")} →</Link>}
        </section>
      ) : !legacyEmail ? <UsernameAccountForm key={String(register)} embedded={embedded} register={register} emailHref={accountHref("email=1")} /> : (
        <section className="exam-panel exam-auth-form">
          {choosingCredentials && (
            <div className="track-tabs">
              {(["login", "register"] as const).map(id => (
                <button key={id} type="button" disabled={busy} aria-pressed={mode === id} className={mode === id ? "active" : ""}
                  onClick={() => showMode(id)}>{word(id)}</button>
              ))}
            </div>
          )}
          {message && <p className="feedback" role="status">{word(message)}</p>}
          <form key={mode} className="exam-answer-form" onSubmit={submit}>
            {mode === "register" && <label>{word("name")}<input name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>}
            {mode !== "reset" && (
              <label>{word("email")}<input name="email" type="email" required maxLength={254} autoComplete="email"
                value={email} onChange={event => setEmail(event.target.value)} /></label>
            )}
            {(choosingCredentials || mode === "reset") && (
              <label>{word(mode === "reset" ? "resetTitle" : "password")}
                <input name="password" type="password" required minLength={mode === "login" ? undefined : 10} maxLength={128}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  aria-describedby={mode === "login" ? undefined : "password-help"} />
              </label>
            )}
            {mode === "reset" && (
              <label>{word("resetConfirm")}<input name="confirmPassword" type="password" required minLength={10} maxLength={128}
                autoComplete="new-password" /></label>
            )}
            {(mode === "register" || mode === "reset") && <p id="password-help" className="exam-muted">{word("passwordHelp")}</p>}
            <button className="button" disabled={busy || (!emailEnabled && !choosingCredentials)}>{busy ? t("loading") : word(submitLabel)}</button>
          </form>
          {mailMode === "outbox" && <p className="exam-muted">{word("mailOutbox")}</p>}
          {!emailEnabled && choosingCredentials && <p className="exam-muted">{word("mailOff")}</p>}
          {mode === "login" && emailEnabled && <button type="button" className="button secondary" disabled={busy}
            onClick={() => showMode("recover")}>{word("forgot")}</button>}
          {mode === "login" && google && <button type="button" className="button secondary" disabled={busy} onClick={() => void signInGoogle()}>{word("google")}</button>}
          {!choosingCredentials && (mode === "reset" || resetToken !== undefined
            ? <Link href={accountHref()} className="text-link">{word("backToLogin")}</Link>
            : <button type="button" className="button secondary" disabled={busy} onClick={() => showMode("login")}>{word("backToLogin")}</button>)}
          {choosingCredentials && <Link href={accountHref()} className="text-link">{word("usernameLogin")}</Link>}
          {choosingCredentials && <Link href="/" className="text-link">{word("about")} →</Link>}
        </section>
      )}
      {!profile && !embedded && choosingCredentials && <Link className="text-link" href={destination ?? "/today"}>{t("studyAsGuest")} →</Link>}
    </div>
  );
}
