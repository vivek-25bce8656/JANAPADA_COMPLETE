import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import {
  localizeApiError,
  localizeBackendNotice,
  localizeStatusLabel,
} from "../i18n/translations";
import { ApiRequestError, withdrawEnquiryById } from "../services/api";
import type { EnquiryWithdrawResponse } from "../types/api";

export function WithdrawEnquiryPage() {
  const { language, t } = useLanguage();
  const [enquiryId, setEnquiryId] = useState("");
  const [withdrawalToken, setWithdrawalToken] = useState("");
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EnquiryWithdrawResponse | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!enquiryId.trim()) {
      setError(t("withdraw.errRefRequired"));
      return;
    }
    if (withdrawalToken.trim().length < 16) {
      setError(t("withdraw.errTokenInvalid"));
      return;
    }
    if (!confirmChecked) {
      setError(t("withdraw.errConfirmRequired"));
      return;
    }

    setSubmitting(true);
    try {
      const response = await withdrawEnquiryById(
        enquiryId.trim(),
        withdrawalToken.trim()
      );
      setResult(response);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not withdraw enquiry.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      <Link
        to="/discover"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t("common.backToDiscovery")}
      </Link>

      <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8 space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory-100 px-3 py-1 text-xs font-semibold text-forest-800">
            <ShieldAlert className="h-3.5 w-3.5 text-saffron-700" aria-hidden="true" />
            {t("withdraw.badge")}
          </span>
          <h1 className="mt-3 text-2xl font-bold text-forest-950">
            {t("withdraw.heading")}
          </h1>
          <p className="mt-1.5 text-sm text-forest-700">
            {t("withdraw.subtitle")}
          </p>
        </div>

        <div
          id="withdraw-meaning-note"
          className="rounded-xl border border-saffron-400/50 bg-saffron-50 p-4 text-xs text-forest-800 space-y-1.5"
        >
          <p className="flex items-center gap-1.5 font-bold text-forest-950">
            <Info className="h-4 w-4 text-saffron-700" aria-hidden="true" />
            {t("withdraw.meaningTitle")}
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>{t("withdraw.meaning1")}</li>
            <li>{t("withdraw.meaning2")}</li>
            <li>{t("withdraw.meaning3")}</li>
          </ul>
        </div>

        {result ? (
          <div
            role="status"
            className="rounded-xl border border-emerald-600/30 bg-emerald-50 p-5 space-y-2"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="h-5 w-5" />
              {t("detail.withdrawnTitle")}
            </div>
            <p className="text-xs text-forest-800">
              {localizeBackendNotice(language, result.notice)}
            </p>
            <p className="text-xs font-semibold text-forest-900">
              {result.listing_title} &bull;{" "}
              <span className="uppercase">
                {localizeStatusLabel(language, result.status)}
              </span>{" "}
              &bull; {new Date(result.consent_withdrawn_at).toLocaleString()}
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {error && (
              <div
                id="withdraw-form-error"
                role="alert"
                aria-live="assertive"
                className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="withdraw-enquiry-id"
                className="block text-sm font-medium text-forest-900"
              >
                {t("withdraw.refIdLabel")}
              </label>
              <input
                id="withdraw-enquiry-id"
                type="text"
                required
                value={enquiryId}
                onChange={(e) => setEnquiryId(e.target.value)}
                aria-invalid={Boolean(error && !enquiryId.trim())}
                aria-describedby={
                  error
                    ? "withdraw-meaning-note withdraw-form-error"
                    : "withdraw-meaning-note"
                }
                placeholder={t("withdraw.refPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm font-mono text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="withdraw-token"
                className="block text-sm font-medium text-forest-900"
              >
                {t("withdraw.tokenLabel")}
              </label>
              <input
                id="withdraw-token"
                type="password"
                required
                value={withdrawalToken}
                onChange={(e) => setWithdrawalToken(e.target.value)}
                aria-invalid={Boolean(error && withdrawalToken.trim().length < 16)}
                aria-describedby={
                  error
                    ? "withdraw-meaning-note withdraw-form-error"
                    : "withdraw-meaning-note"
                }
                placeholder={t("withdraw.tokenPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm font-mono text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <label
              htmlFor="withdraw-confirm-check"
              className="flex min-h-[44px] items-start gap-2.5 rounded-xl border border-ivory-300 bg-ivory-50 p-3.5 text-xs font-medium text-forest-950 cursor-pointer"
            >
              <input
                id="withdraw-confirm-check"
                type="checkbox"
                checked={confirmChecked}
                onChange={(e) => setConfirmChecked(e.target.checked)}
                aria-invalid={Boolean(error && !confirmChecked)}
                aria-describedby={
                  error
                    ? "withdraw-meaning-note withdraw-form-error"
                    : "withdraw-meaning-note"
                }
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-forest-400 text-emerald-700 focus:ring-emerald-600"
              />
              <span>{t("withdraw.confirmCheckLabel")}</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-forest-900 px-6 py-3 text-sm font-semibold text-white hover:bg-forest-950 disabled:opacity-50 transition-colors"
            >
              {submitting ? t("detail.withdrawingBtn") : t("withdraw.submitBtn")}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
