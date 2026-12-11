import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileEdit,
  Inbox,
  PlusCircle,
  RefreshCw,
  Sparkles,
  UserCog,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { localizeApiError, localizeStatusLabel } from "../i18n/translations";
import {
  ApiRequestError,
  fetchProviderDashboard,
  fetchProviderEnquiries,
  updateEnquiryStatus,
} from "../services/api";
import type { EnquiryRead, ProviderDashboardResponse } from "../types/api";

export function ProviderDashboardPage() {
  const { token } = useAuth();
  const { language, t } = useLanguage();
  const [dashboard, setDashboard] = useState<ProviderDashboardResponse | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enquiriesError, setEnquiriesError] = useState<string | null>(null);
  const [enquiryActionError, setEnquiryActionError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    setEnquiriesError(null);
    try {
      const dash = await fetchProviderDashboard(token);
      setDashboard(dash);
      if (dash.is_profile_complete) {
        try {
          const enq = await fetchProviderEnquiries(token);
          setEnquiries(enq);
        } catch (err) {
          setEnquiriesError(
            err instanceof ApiRequestError
              ? localizeApiError(language, err.message, err.code)
              : err instanceof Error
              ? localizeApiError(language, err.message)
              : localizeApiError(language, "Could not load recent enquiries.")
          );
        }
      }
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Failed to load dashboard.")
      );
    } finally {
      setLoading(false);
    }
  }, [language, token]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleMarkEnquiryRead = async (enquiryId: string) => {
    if (!token) return;
    setEnquiryActionError(null);
    try {
      const updated = await updateEnquiryStatus(token, enquiryId, "read");
      setEnquiries((prev) =>
        prev.map((item) => (item.id === enquiryId ? updated : item))
      );
      setDashboard((prev) =>
        prev
          ? {
              ...prev,
              counts: {
                ...prev.counts,
                new_enquiries: Math.max(0, prev.counts.new_enquiries - 1),
              },
            }
          : prev
      );
    } catch (err) {
      setEnquiryActionError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not mark enquiry as read. Please try again.")
      );
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-6xl px-4 py-12 text-sm text-forest-700"
      >
        {t("dash.loading")}
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-5 text-sm text-red-800 space-y-3"
        >
          <p>{error ?? localizeApiError(language, "Failed to load dashboard.")}</p>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-950 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {t("dash.retryLoad")}
          </button>
        </div>
      </div>
    );
  }

  const { counts } = dashboard;
  const statCards = [
    { label: t("dash.kpiTotal"), value: counts.total_listings, icon: ClipboardList, tone: "text-forest-950" },
    { label: t("dash.kpiDrafts"), value: counts.draft_listings, icon: FileEdit, tone: "text-forest-700" },
    { label: t("dash.kpiReview"), value: counts.submitted_listings + counts.under_review_listings, icon: Clock, tone: "text-saffron-700" },
    { label: t("dash.kpiVerified"), value: counts.verified_listings, icon: CheckCircle2, tone: "text-emerald-700" },
    { label: t("dash.kpiRejected"), value: counts.rejected_listings, icon: AlertCircle, tone: "text-red-700" },
    { label: t("dash.kpiNewEnquiries"), value: counts.new_enquiries, icon: Inbox, tone: "text-emerald-700" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-col gap-4 rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {t("dash.eyebrow")}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-forest-950">
            {dashboard.organization_name}
          </h1>
          <p className="mt-1 text-sm text-forest-700">
            {t("dash.signedInAs")} {dashboard.provider_name}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/provider/profile"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-sm font-semibold text-forest-900 hover:bg-ivory-200 transition-colors"
          >
            <UserCog className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            {dashboard.is_profile_complete ? t("dash.editProfile") : t("dash.completeProfile")}
          </Link>
          <Link
            to="/provider/listings/new"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            {t("dash.createListing")}
          </Link>
        </div>
      </div>

      {!dashboard.is_profile_complete && (
        <div className="rounded-2xl border border-saffron-400 bg-saffron-50 p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-forest-950">
              {t("dash.completePromptTitle")}
            </h2>
            <p className="mt-1 text-xs text-forest-700">
              {t("dash.completePromptDesc")}
            </p>
          </div>
          <Link
            to="/provider/profile"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-950"
          >
            {t("dash.setupProfileBtn")}
          </Link>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-forest-600">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.tone}`} aria-hidden="true" />
              </div>
              <p className={`mt-2 text-2xl font-bold ${card.tone}`}>
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Listing Performance (genuine events only) */}
        <section className="lg:col-span-7 rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-forest-950">
                {t("dash.perfHeading")}
              </h2>
              <p className="text-xs text-forest-600">
                {t("dash.perfSub")}
              </p>
            </div>
            <Link
              to="/provider/listings"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              {t("dash.manageAllListings")}
            </Link>
          </div>

          {dashboard.listing_performance.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-ivory-300 bg-ivory-50 p-5 text-center text-xs text-forest-700">
              {t("dash.noPerfYet")}
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ivory-200 text-xs text-forest-600">
                    <th className="py-2 pr-3">{t("dash.colListing")}</th>
                    <th className="py-2 px-3">{t("dash.colViews")}</th>
                    <th className="py-2 pl-3">{t("dash.colEnquiries")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-100">
                  {dashboard.listing_performance.map((item) => (
                    <tr key={item.listing_id}>
                      <td className="py-2.5 pr-3 font-medium text-forest-950">
                        <Link
                          to={`/provider/listings/${item.listing_id}/preview`}
                          className="hover:underline"
                        >
                          {item.title}
                        </Link>
                      </td>
                      <td className="py-2.5 px-3 text-forest-800">{item.view_count}</td>
                      <td className="py-2.5 pl-3 text-emerald-700 font-semibold">
                        {item.enquiry_count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Date-Based Performance Summary */}
          {dashboard.daily_activity_summary &&
            dashboard.daily_activity_summary.length > 0 && (
              <div className="mt-6 border-t border-ivory-200 pt-5 space-y-3">
                <h3 className="text-sm font-bold text-forest-950">
                  {t("dash.dailySummaryHeading")}
                </h3>
                <div className="space-y-2">
                  {dashboard.daily_activity_summary.slice(0, 7).map((day) => {
                    const maxDaily = Math.max(
                      1,
                      ...(dashboard.daily_activity_summary ?? []).map(
                        (d) => d.views_count + d.enquiries_count
                      )
                    );
                    const viewsPct = Math.round((day.views_count / maxDaily) * 100);
                    return (
                      <div key={day.date} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between text-forest-800">
                          <span className="font-medium">{day.date}</span>
                          <span>
                            {day.views_count} {t("dash.colViews")} &bull;{" "}
                            <strong className="text-emerald-700">
                              {day.enquiries_count} {t("dash.colEnquiries")}
                            </strong>
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-ivory-200">
                          <div
                            className="h-full rounded-full bg-emerald-600"
                            style={{ width: `${Math.max(viewsPct, day.views_count > 0 ? 6 : 0)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          {/* Enquiries */}
          <div className="mt-8 border-t border-ivory-200 pt-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-forest-950">
                {t("dash.recentEnquiries")} ({enquiries.length})
              </h3>
              <Link
                to="/provider/enquiries"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                {t("enq.viewAll")}
              </Link>
            </div>
            {enquiryActionError && (
              <div
                role="alert"
                className="mt-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {enquiryActionError}
              </div>
            )}
            {enquiriesError ? (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-saffron-400 bg-saffron-50 p-3.5 text-xs text-forest-900 space-y-2"
              >
                <p>{enquiriesError}</p>
                <button
                  type="button"
                  onClick={() => void loadDashboard()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-950"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  {t("common.retry")}
                </button>
              </div>
            ) : enquiries.length === 0 ? (
              <p className="mt-2 text-xs text-forest-600">
                {t("dash.noEnquiries")}
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {enquiries.slice(0, 5).map((enq) => (
                  <li
                    key={enq.id}
                    className="rounded-xl border border-ivory-200 bg-ivory-50 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-forest-950">
                        {enq.seeker_name} ({enq.seeker_contact})
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-forest-700 border border-ivory-300">
                        {localizeStatusLabel(language, enq.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-forest-700">{enq.message}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-forest-600">
                      <span>{t("dash.forListing")} {enq.listing_title}</span>
                      {enq.status === "new" && (
                        <button
                          type="button"
                          onClick={() => void handleMarkEnquiryRead(enq.id)}
                          className="inline-flex min-h-[44px] items-center px-2 font-semibold text-emerald-700 hover:underline"
                        >
                          {t("dash.markAsRead")}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Recent Activity & AI Entry */}
        <section className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-ivory-300 bg-forest-900 p-6 text-ivory-100 shadow-soft">
            <div className="flex items-center gap-2 text-xs font-semibold text-saffron-400">
              <Sparkles className="h-4 w-4" />
              {t("dash.aiCardBadge")}
            </div>
            <h2 className="mt-2 text-lg font-bold text-white">
              {t("dash.aiCardTitle")}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ivory-200">
              {t("dash.aiCardDesc")}
            </p>
            <Link
              to="/provider/listings/new?mode=ai"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-saffron-500 px-4 py-2 text-xs font-semibold text-forest-950 hover:bg-saffron-400 transition-colors"
            >
              {t("dash.aiCardBtn")}
            </Link>
          </div>

          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft">
            <h2 className="text-base font-bold text-forest-950">
              {t("dash.recentActivityTitle")}
            </h2>
            {dashboard.recent_activity.length === 0 ? (
              <p className="mt-3 text-xs text-forest-600">
                {t("dash.noActivity")}
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {dashboard.recent_activity.map((log) => (
                  <li
                    key={log.id}
                    className="flex items-start justify-between gap-3 rounded-xl bg-ivory-50 px-3.5 py-2.5 text-xs border border-ivory-200"
                  >
                    <div>
                      <p className="font-semibold text-forest-900">
                        {log.action.replace(/\./g, " ").replace(/_/g, " ")}
                      </p>
                      <p className="text-[11px] text-forest-600">
                        {log.resource_type}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-forest-600">
                      {new Date(log.created_at).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
