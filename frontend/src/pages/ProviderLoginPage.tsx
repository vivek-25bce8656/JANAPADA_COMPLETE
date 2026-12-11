import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LogIn, ShieldCheck, UserPlus } from "lucide-react";
import {
  PREFERRED_LANGUAGES,
  PROVIDER_TYPES,
} from "../constants/providerOptions";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { localizeApiError, localizeProviderType } from "../i18n/translations";
import { ApiRequestError, PRIVACY_CONSENT_POLICY_VERSION } from "../services/api";
import type { ProviderType } from "../types/api";

export function ProviderLoginPage() {
  const { login, register, registerSeeker, sessionExpired } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as {
    from?: string;
    sessionExpired?: boolean;
  } | null;
  const requestedRedirect = locationState?.from;
  const showSessionExpiredBanner = Boolean(
    sessionExpired || locationState?.sessionExpired
  );

  const [mode, setMode] = useState<"login" | "register">("login");
  const [accountRole, setAccountRole] = useState<"provider" | "seeker">("provider");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Login fields
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Registration fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("hi");
  const [organizationName, setOrganizationName] = useState("");
  const [providerType, setProviderType] = useState<ProviderType>("producer");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await login(identifier, loginPassword);
      const defaultDest =
        res.user.role === "admin"
          ? "/admin/listings"
          : res.user.role === "seeker"
          ? "/seeker/profile"
          : "/provider/dashboard";
      navigate(requestedRedirect || defaultDest, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Sign in failed.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!phone.trim() && !email.trim()) {
      setError(t("auth.regErrPhoneOrEmail"));
      return;
    }
    if (!consentAccepted) {
      setError(t("auth.regConsentError"));
      return;
    }
    setSubmitting(true);
    try {
      if (accountRole === "seeker") {
        await registerSeeker({
          full_name: fullName.trim(),
          phone_number: phone.trim() || null,
          email: email.trim() || null,
          password: regPassword,
          preferred_language: preferredLanguage,
          consent_accepted: consentAccepted,
          consent_policy_version: PRIVACY_CONSENT_POLICY_VERSION,
        });
        navigate("/seeker/profile", { replace: true });
      } else {
        const res = await register({
          full_name: fullName.trim(),
          phone_number: phone.trim() || null,
          email: email.trim() || null,
          password: regPassword,
          preferred_language: preferredLanguage,
          organization_name: organizationName.trim() || null,
          provider_type: organizationName.trim() ? providerType : null,
          consent_accepted: consentAccepted,
          consent_policy_version: PRIVACY_CONSENT_POLICY_VERSION,
        });
        navigate(
          res.has_provider_profile ? "/provider/dashboard" : "/provider/profile",
          { replace: true }
        );
      }
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Registration failed.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          {t("auth.deskBadge")}
        </div>

        <h1 className="mt-3 text-2xl font-bold text-forest-950">
          {mode === "login"
            ? t("auth.loginHeading")
            : t("auth.registerHeading")}
        </h1>
        <p className="mt-1.5 text-sm text-forest-700">{t("auth.subtitle")}</p>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-ivory-100 p-1 border border-ivory-200">
          <button
            type="button"
            aria-pressed={mode === "login"}
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`min-h-[44px] rounded-lg py-2 text-sm font-semibold transition-colors ${
              mode === "login"
                ? "bg-forest-900 text-white shadow-sm"
                : "text-forest-800 hover:text-forest-950"
            }`}
          >
            {t("auth.tabSignIn")}
          </button>
          <button
            type="button"
            aria-pressed={mode === "register"}
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`min-h-[44px] rounded-lg py-2 text-sm font-semibold transition-colors ${
              mode === "register"
                ? "bg-forest-900 text-white shadow-sm"
                : "text-forest-800 hover:text-forest-950"
            }`}
          >
            {t("auth.tabRegister")}
          </button>
        </div>

        {showSessionExpiredBanner && !error && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 rounded-xl border border-saffron-400 bg-saffron-50 px-4 py-3 text-sm text-forest-900"
          >
            {t("auth.sessionExpiredNotice")}
          </div>
        )}

        {error && (
          <div
            id="auth-form-error"
            role="alert"
            aria-live="assertive"
            className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={(e) => void handleLogin(e)} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-sm font-medium text-forest-900"
              >
                {t("auth.identifierLabel")}
              </label>
              <input
                id="login-identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "auth-form-error" : undefined}
                placeholder="e.g., +919800000001 or name@example.in"
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-forest-900"
              >
                {t("auth.passwordLabel")}
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "auth-form-error" : undefined}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-5 py-3 text-sm font-semibold text-white hover:bg-forest-950 disabled:opacity-50 transition-colors"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {submitting ? t("auth.signingIn") : t("auth.tabSignIn")}
            </button>
          </form>
        ) : (
          <form onSubmit={(e) => void handleRegister(e)} className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-ivory-200 bg-ivory-50 p-1">
              <button
                type="button"
                aria-pressed={accountRole === "provider"}
                onClick={() => setAccountRole("provider")}
                className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  accountRole === "provider"
                    ? "bg-emerald-600 text-white"
                    : "text-forest-800 hover:bg-ivory-200"
                }`}
              >
                {t("auth.roleProvider")}
              </button>
              <button
                type="button"
                aria-pressed={accountRole === "seeker"}
                onClick={() => setAccountRole("seeker")}
                className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  accountRole === "seeker"
                    ? "bg-emerald-600 text-white"
                    : "text-forest-800 hover:bg-ivory-200"
                }`}
              >
                {t("auth.roleSeeker")}
              </button>
            </div>

            <div>
              <label
                htmlFor="reg-name"
                className="block text-sm font-medium text-forest-900"
              >
                {t("auth.fullNameLabel")}
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Kavita Patel"
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-sm font-medium text-forest-900"
                  >
                    {t("auth.phoneLabel")}
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={Boolean(
                      error && mode === "register" && !phone.trim() && !email.trim()
                    )}
                    aria-describedby={
                      error
                        ? "reg-contact-hint auth-form-error"
                        : "reg-contact-hint"
                    }
                    placeholder="+919800000001"
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-sm font-medium text-forest-900"
                  >
                    {t("auth.emailLabel")}
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(
                      error && mode === "register" && !phone.trim() && !email.trim()
                    )}
                    aria-describedby={
                      error
                        ? "reg-contact-hint auth-form-error"
                        : "reg-contact-hint"
                    }
                    placeholder="provider@example.in"
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <p id="reg-contact-hint" className="text-xs text-forest-700">
                {t("auth.regContactHint")}
              </p>
            </div>

            {accountRole === "provider" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-org"
                    className="block text-sm font-medium text-forest-900"
                  >
                    {t("auth.orgNameLabel")}
                  </label>
                  <input
                    id="reg-org"
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="e.g., Narmada Mahila SHG"
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-type"
                    className="block text-sm font-medium text-forest-900"
                  >
                    {t("auth.providerTypeLabel")}
                  </label>
                  <select
                    id="reg-type"
                    value={providerType}
                    onChange={(e) => setProviderType(e.target.value as ProviderType)}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  >
                    {PROVIDER_TYPES.map((pt) => (
                      <option key={pt.value} value={pt.value}>
                        {localizeProviderType(language, pt.value, pt.label)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-lang"
                  className="block text-sm font-medium text-forest-900"
                >
                  {t("auth.preferredLanguageLabel")}
                </label>
                <select
                  id="reg-lang"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  {PREFERRED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-sm font-medium text-forest-900"
                >
                  {t("auth.regPasswordLabel")}
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={8}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  aria-invalid={Boolean(
                    error && mode === "register" && regPassword.length < 8
                  )}
                  aria-describedby={error ? "auth-form-error" : undefined}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl border border-ivory-300 bg-ivory-50 p-4 text-xs text-forest-800 space-y-2">
              <p className="font-semibold text-forest-950">
                {t("auth.regConsentTitle")} ({PRIVACY_CONSENT_POLICY_VERSION})
              </p>
              <p id="reg-consent-summary">{t("auth.regConsentSummary")}</p>
              <label
                htmlFor="reg-consent"
                className="flex min-h-[44px] items-start gap-2.5 pt-1 font-medium text-forest-950 cursor-pointer"
              >
                <input
                  id="reg-consent"
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  aria-invalid={Boolean(error && mode === "register" && !consentAccepted)}
                  aria-describedby={
                    error
                      ? "reg-consent-summary auth-form-error"
                      : "reg-consent-summary"
                  }
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-forest-400 text-emerald-700 focus:ring-emerald-600"
                />
                <span>{t("auth.regConsentCheckbox")}</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              {submitting
                ? t("auth.creatingAccountBtn")
                : accountRole === "seeker"
                ? t("auth.createSeekerAccountBtn")
                : t("auth.createAccountBtn")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
