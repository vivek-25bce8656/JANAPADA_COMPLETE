import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Inbox,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { localizeApiError, localizeStatusLabel } from "../i18n/translations";
import {
  ApiRequestError,
  fetchProviderEnquiries,
  updateEnquiryStatus,
} from "../services/api";
import type { EnquiryRead } from "../types/api";

type EnquiryFilterStatus = "all" | "new" | "read" | "responded" | "closed";

export function ProviderEnquiriesPage() {
  const { token } = useAuth();
  const { language, t } = useLanguage();

  const [enquiries, setEnquiries] = useState<EnquiryRead[]>([]);
  const [statusFilter, setStatusFilter] = useState<EnquiryFilterStatus>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadEnquiries = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProviderEnquiries(token);
      setEnquiries(data);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not load enquiries.")
      );
    } finally {
      setLoading(false);
    }
  }, [language, token]);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  const handleStatusChange = async (
    enquiryId: string,
    nextStatus: "read" | "responded" | "closed"
  ) => {
    if (!token) return;
    setBusyId(enquiryId);
    setError(null);
    try {
      const updated = await updateEnquiryStatus(token, enquiryId, nextStatus);
      setEnquiries((prev) =>
        prev.map((item) => (item.id === enquiryId ? updated : item))
      );
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not update enquiry status.")
      );
    } finally {
      setBusyId(null);
    }
  };

  const filtered =
    statusFilter === "all"
      ? enquiries
      : enquiries.filter((item) => item.status === statusFilter);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/provider/dashboard"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-forest-800 hover:text-forest-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t("nav.dashboard")}
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-forest-950">
            {t("enq.heading")}
          </h1>
          <p className="mt-1 text-sm text-forest-700">{t("enq.subtitle")}</p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void loadEnquiries()}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-100 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {t("common.refresh")}
        </button>
      </div>

      {/* Filter Bar */}
      <div
        role="group"
        aria-label={t("enq.heading")}
        className="flex flex-wrap gap-2 rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft"
      >
        {(["all", "new", "read", "responded", "closed"] as const).map((st) => (
          <button
            key={st}
            type="button"
            aria-pressed={statusFilter === st}
            onClick={() => setStatusFilter(st)}
            className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              statusFilter === st
                ? "bg-forest-900 text-white"
                : "bg-ivory-100 text-forest-800 hover:bg-ivory-200"
            }`}
          >
            {st === "all"
              ? t("listings.filterAll")
              : localizeStatusLabel(language, st)}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-ivory-300 bg-white p-8 text-center text-sm text-forest-700"
        >
          {t("common.loading")}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-10 text-center space-y-2">
          <Inbox className="mx-auto h-8 w-8 text-forest-400" aria-hidden="true" />
          <p className="text-base font-semibold text-forest-950">
            {t("dash.noEnquiries")}
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {filtered.map((enq) => (
            <li
              key={enq.id}
              className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-forest-950">
                      {enq.seeker_name}
                    </span>
                    <span className="rounded-full bg-ivory-100 px-2.5 py-0.5 text-xs font-medium text-forest-800 border border-ivory-300">
                      {enq.seeker_contact}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-emerald-800 border border-emerald-600/20">
                      {localizeStatusLabel(language, enq.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-emerald-700">
                    {t("dash.forListing")}{" "}
                    <Link
                      to={`/provider/listings/${enq.opportunity_id}/preview`}
                      className="hover:underline"
                    >
                      {enq.listing_title}
                    </Link>
                  </p>
                </div>

                <span className="text-xs text-forest-600">
                  {new Date(enq.created_at).toLocaleString()}
                </span>
              </div>

              <p className="rounded-xl bg-ivory-50 p-3.5 text-sm text-forest-900 border border-ivory-200 whitespace-pre-line">
                {enq.message}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-forest-600">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  {t("enq.consentRecorded")}{" "}
                  {enq.consent_policy_version ? `(${enq.consent_policy_version})` : ""}
                </span>

                <div className="flex flex-wrap gap-2">
                  {enq.status === "new" && (
                    <button
                      type="button"
                      disabled={busyId === enq.id}
                      onClick={() => void handleStatusChange(enq.id, "read")}
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-200 disabled:opacity-50"
                    >
                      {t("dash.markAsRead")}
                    </button>
                  )}
                  {(enq.status === "new" || enq.status === "read") && (
                    <button
                      type="button"
                      disabled={busyId === enq.id}
                      onClick={() => void handleStatusChange(enq.id, "responded")}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("enq.markResponded")}
                    </button>
                  )}
                  {enq.status !== "closed" && (
                    <button
                      type="button"
                      disabled={busyId === enq.id}
                      onClick={() => void handleStatusChange(enq.id, "closed")}
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-forest-700 hover:bg-ivory-100 disabled:opacity-50"
                    >
                      {t("enq.closeBtn")}
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
