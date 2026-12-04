import { useEffect, useState, type FormEvent } from "react";
import { useLang } from "../site4site/lang";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ApiError, api, type User } from "../api";
import { useAuth } from "../auth";
import { PageHead, UnitPage } from "../site4site/Shell";
import "../site4site/pages.css";

export function Login() {
  const { t, num } = useLang();
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/account";

  const [step, setStep] = useState<"phone" | "code" | "name">("phone");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  // Signed in but without a name yet: the user is set only once the name is saved.
  const [pending, setPending] = useState<User | null>(null);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  // Resend countdown
  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  // A signed-in user without a name (an older account, or one who left at this step) finishes sign-up here.
  const needsName = step === "name" || (user != null && !user.name?.trim());
  if (user && !needsName) return <Navigate to={redirectTo} replace />;

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const r = await api.requestOtp(phone);
      setDevCode(r.devCode ?? null);
      setStep("code");
      setResendIn(60);
    } catch (err) {
      if (err instanceof ApiError && err.code === "OTP_TOO_SOON") {
        const seconds = (err.details as { retryAfterSeconds?: number })?.retryAfterSeconds ?? 60;
        setStep("code");
        setResendIn(seconds);
      }
      setError(err instanceof ApiError ? err.message : t("Unknown error", "خطای ناشناخته"));
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const r = await api.verifyOtp(phone, code);
      if (r.user.name?.trim()) {
        setUser(r.user);
        navigate(redirectTo, { replace: true });
      } else {
        setPending(r.user);
        setStep("name");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("Unknown error", "خطای ناشناخته"));
    } finally {
      setBusy(false);
    }
  }

  async function saveName(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const r = await api.updateMe({ name: `${first.trim()} ${last.trim()}` });
      setUser(r.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("Unknown error", "خطای ناشناخته"));
    } finally {
      setBusy(false);
    }
  }

  const nameOk = first.trim().length >= 2 && last.trim().length >= 2;

  return (
    <UnitPage>
      <PageHead plate={t("Front door", "در ورودی")} title={t("Sign in / Sign up", "ورود / ثبت‌نام")} sub={t("With your mobile number and an SMS code; no password.", "با شماره‌ی موبایل و کد پیامکی؛ بدون رمز.")} />
      <div className="lg-card">

      {needsName ? (
        <form onSubmit={saveName} className="sp-form">
          <p className="lg-sent">
            {pending ? t("Your number is confirmed. ", "شماره‌تان تأیید شد. ") : ""}{t("To finish signing up, enter your first and last name.", "برای تکمیل ثبت‌نام، نام و نام خانوادگی‌تان را بنویسید.")}
          </p>
          <div className="lg-names">
            <label>
              <span>{t("First name", "نام")}</span>
              <input value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" maxLength={40} minLength={2} required autoFocus />
            </label>
            <label>
              <span>{t("Last name", "نام خانوادگی")}</span>
              <input value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" maxLength={40} minLength={2} required />
            </label>
          </div>
          <button className="s4-btn main" disabled={busy || !nameOk}>
            {busy ? t("Saving…", "در حال ذخیره…") : t("Finish signing up", "تکمیل ثبت‌نام")}
          </button>
        </form>
      ) : step === "phone" ? (
        <form onSubmit={sendCode} className="sp-form">
          <label>
            <span>{t("Mobile number", "شماره موبایل")}</span>
            <input
              className="ltr"
              inputMode="tel"
              autoComplete="tel"
              placeholder="09121234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoFocus
              required
            />
          </label>
          <button className="s4-btn main" disabled={busy}>
            {busy ? t("Sending…", "در حال ارسال…") : t("Get the code", "دریافت کد")}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="sp-form">
          <p className="lg-sent">
            {t("We sent a code to", "کد به")} <span className="ltr">{phone}</span>{t(".", " فرستاده شد.")}{" "}
            <button type="button" className="lg-link" onClick={() => setStep("phone")}>
              {t("Change number", "تغییر شماره")}
            </button>
          </p>

          {devCode && (
            <div className="sp-off">
              {t("Development mode: the code is", "حالت توسعه: کد ورود")} <strong className="ltr">{devCode}</strong>{t(" (also printed in the API terminal).", " است (در ترمینال API هم چاپ شده).")}
            </div>
          )}

          <label>
            <span>{t("Login code", "کد ورود")}</span>
            <input
              className="ltr code-input"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={5}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoFocus
              required
            />
          </label>
          <button className="s4-btn main" disabled={busy}>
            {busy ? t("Checking…", "در حال بررسی…") : t("Sign in", "ورود")}
          </button>
          <button type="button" className="s4-btn ghost" disabled={busy || resendIn > 0} onClick={() => sendCode()}>
            {resendIn > 0 ? t(`Send again in ${num(resendIn)} s`, `ارسال دوباره تا ${num(resendIn)} ثانیه`) : t("Send the code again", "ارسال دوباره‌ی کد")}
          </button>
        </form>
      )}

      {error && <p className="sp-error">{error}</p>}
      </div>
    </UnitPage>
  );
}
