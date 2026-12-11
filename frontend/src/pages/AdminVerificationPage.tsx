import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flag,
  RefreshCw,
  ShieldCheck,
  Slash,
  Sparkles,
  XCircle,
} from "lucide-react";
import { ListingPhoto } from "../components/ListingPhoto";
import { StatusBadge } from "../components/StatusBadge";
import { CATEGORY_LABELS } from "../constants/providerOptions";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  getLocalizedCategoryLabel,
  localizeApiError,
  localizeProviderType,
} from "../i18n/translations";
import {
  ApiRequestError,
  archiveAdminListing,
  fetchAdminAuditLogs,
  fetchAdminListings,
  fetchAdminReports,
  reviewAdminListing,
  reviewAdminReport,
} from "../services/api";
import type {
  AdminAuditLogRead,
  ListingRead,
  ListingReportRead,
  ListingReviewDecision,
  OpportunityStatus,
} from "../types/api";

const ADMIN_FILTERS: Array<{ value: OpportunityStatus | ""; labelKey: string }> = [
  { value: "", labelKey: "listings.filterAll" },
  { value: "submitted", labelKey: "listings.filterSubmitted" },
  { value: "under_review", labelKey: "listings.filterUnderReview" },
  { value: "verified", labelKey: "listings.filterVerified" },
  { value: "rejected", labelKey: "listings.filterRejected" },
  { value: "suspended", labelKey: "listings.filterSuspended" },
];

export function AdminVerificationPage() {
  const { token, user } = useAuth();
  const { language, t } = useLanguage();

  const [activeTab, setActiveTab] = useState<"queue" | "reports" | "audit">("queue");
  const [listings, setListings] = useState<ListingRead[]>([]);
  const [reports, setReports] = useState<ListingReportRead[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRead[]>([]);
  const [reportNotesById, setReportNotesById] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<OpportunityStatus | "">(
    "submitted"
  );
  const [includeArchived, setIncludeArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedbackById, setFeedbackById] = useState<Record<string, string>>({});
  const [actionErrorById, setActionErrorById] = useState<Record<string, string>>(
    {}
  );
  const [actionSuccessById, setActionSuccessById] = useState<
    Record<string, string>
  >({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadListings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      if (activeTab === "queue") {
        const data = await fetchAdminListings(token, {
          status: statusFilter,
          includeArchived,
        });
        setListings(data);
      } else if (activeTab === "reports") {
        const data = await fetchAdminReports(token);
        setReports(data);
      } else {
        const data = await fetchAdminAuditLogs(token, 100);
        setAuditLogs(data);
      }
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not load moderation queue.")
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, includeArchived, language, statusFilter, token]);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  const handleReview = async (
    listingId: string,
    decision: ListingReviewDecision
  ) => {
    if (!token) return;
    const feedback = (feedbackById[listingId] ?? "").trim();

    setActionErrorById((prev) => ({ ...prev, [listingId]: "" }));
    setActionSuccessById((prev) => ({ ...prev, [listingId]: "" }));

    if ((decision === "rejected" || decision === "suspended") && !feedback) {
      setActionErrorById((prev) => ({
        ...prev,
        [listingId]: t("admin.feedbackRequiredError"),
      }));
      return;
    }

    setBusyId(listingId);
    try {
      const updated = await reviewAdminListing(token, listingId, {
        decision,
        feedback: feedback || null,
      });
      setListings((prev) => {
        if (statusFilter && updated.status !== statusFilter) {
          return prev.filter((item) => item.id !== listingId);
        }
        return prev.map((item) => (item.id === listingId ? updated : item));
      });
      setActionSuccessById((prev) => ({
        ...prev,
        [listingId]: t("admin.decisionSaved"),
      }));
    } catch (err) {
      setActionErrorById((prev) => ({
        ...prev,
        [listingId]:
          err instanceof ApiRequestError
            ? localizeApiError(language, err.message, err.code)
            : err instanceof Error
            ? localizeApiError(language, err.message)
            : localizeApiError(language, "Review action failed."),
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handleArchiveToggle = async (listing: ListingRead) => {
    if (!token) return;
    setBusyId(listing.id);
    setActionErrorById((prev) => ({ ...prev, [listing.id]: "" }));
    try {
      const updated = await archiveAdminListing(
        token,
        listing.id,
        !listing.is_archived
      );
      setListings((prev) => {
        if (!includeArchived && updated.is_archived) {
          return prev.filter((item) => item.id !== listing.id);
        }
        return prev.map((item) => (item.id === listing.id ? updated : item));
      });
      setActionSuccessById((prev) => ({
        ...prev,
        [listing.id]: t("admin.decisionSaved"),
      }));
    } catch (err) {
      setActionErrorById((prev) => ({
        ...prev,
        [listing.id]:
          err instanceof ApiRequestError
            ? localizeApiError(language, err.message, err.code)
            : err instanceof Error
            ? localizeApiError(language, err.message)
            : localizeApiError(language, "Review action failed."),
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handleReviewReport = async (
    reportId: string,
    nextStatus: "reviewed" | "dismissed"
  ) => {
    if (!token) return;
    setBusyId(reportId);
    try {
      const updated = await reviewAdminReport(token, reportId, {
        status: nextStatus,
        admin_notes: reportNotesById[reportId]?.trim() || null,
      });
      setReports((prev) =>
        prev.map((item) => (item.id === reportId ? updated : item))
      );
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : t("admin.reportActionFailed")
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t("admin.badge")}
            </div>
            <h1 className="mt-2 text-2xl font-bold text-forest-950 sm:text-3xl">
              {t("admin.heading")}
            </h1>
            <p className="mt-1 text-sm text-forest-700">
              {t("admin.subtitle")} ({user?.full_name})
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadListings()}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-200 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {t("common.refresh")}
          </button>
        </div>
      </div>

      {/* Admin Section Tabs */}
      <div
        role="tablist"
        aria-label={t("admin.heading")}
        className="flex flex-wrap gap-2 rounded-2xl border border-ivory-300 bg-white p-3 shadow-soft"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "queue"}
          onClick={() => setActiveTab("queue")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === "queue"
              ? "bg-forest-900 text-white"
              : "bg-ivory-100 text-forest-800 hover:bg-ivory-200"
          }`}
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {t("admin.tabQueue")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "reports"}
          onClick={() => setActiveTab("reports")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === "reports"
              ? "bg-forest-900 text-white"
              : "bg-ivory-100 text-forest-800 hover:bg-ivory-200"
          }`}
        >
          <Flag className="h-4 w-4" aria-hidden="true" />
          {t("admin.tabReports")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "audit"}
          onClick={() => setActiveTab("audit")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === "audit"
              ? "bg-forest-900 text-white"
              : "bg-ivory-100 text-forest-800 hover:bg-ivory-200"
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          {t("admin.tabAudit")}
        </button>
      </div>

      {/* Filters (Listings Queue only) */}
      {activeTab === "queue" && (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft">
        <div
          role="group"
          aria-label={t("admin.heading")}
          className="flex flex-wrap gap-2"
        >
          {ADMIN_FILTERS.map((opt) => (
            <button
              key={opt.labelKey}
              type="button"
              aria-pressed={statusFilter === opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                statusFilter === opt.value
                  ? "bg-forest-900 text-white"
                  : "bg-ivory-100 text-forest-800 hover:bg-ivory-200"
              }`}
            >
              {t(opt.labelKey)}
            </button>
          ))}
        </div>

        <label className="flex min-h-[44px] items-center gap-2 text-xs font-medium text-forest-800 cursor-pointer">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(e) => setIncludeArchived(e.target.checked)}
            className="h-5 w-5 rounded border-forest-400 text-emerald-700"
          />
          {t("listings.includeArchived")}
        </label>
      </div>
      )}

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
          {t("admin.loading")}
        </div>
      ) : activeTab === "reports" ? (
        reports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-10 text-center text-sm text-forest-700">
            {t("admin.noReports")}
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <article
                key={report.id}
                className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-saffron-50 px-2.5 py-0.5 text-[11px] font-semibold text-saffron-800">
                      {report.status.toUpperCase()} &bull; {report.reason}
                    </span>
                    <h2 className="mt-1 text-base font-bold text-forest-950">
                      {report.listing_title}
                    </h2>
                    <p className="text-xs text-forest-700">
                      {report.organization_name} &bull;{" "}
                      {new Date(report.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <p className="rounded-xl bg-ivory-50 p-3 text-xs text-forest-900 border border-ivory-200">
                  {report.details}
                </p>
                {report.reporter_name && (
                  <p className="text-xs text-forest-600">
                    {t("admin.reportedBy")}: {report.reporter_name}
                  </p>
                )}
                {report.status === "open" ? (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={reportNotesById[report.id] ?? ""}
                      onChange={(e) =>
                        setReportNotesById((prev) => ({
                          ...prev,
                          [report.id]: e.target.value,
                        }))
                      }
                      placeholder={t("admin.reportNotesPlaceholder")}
                      className="min-h-[44px] flex-1 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950"
                    />
                    <button
                      type="button"
                      disabled={busyId === report.id}
                      onClick={() => void handleReviewReport(report.id, "reviewed")}
                      className="min-h-[44px] rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {t("admin.markReviewedBtn")}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === report.id}
                      onClick={() => void handleReviewReport(report.id, "dismissed")}
                      className="min-h-[44px] rounded-xl border border-ivory-300 bg-white px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-ivory-100 disabled:opacity-50"
                    >
                      {t("admin.dismissReportBtn")}
                    </button>
                  </div>
                ) : (
                  report.admin_notes && (
                    <p className="text-xs text-forest-700">
                      <strong>{t("admin.previousFeedback")}:</strong>{" "}
                      {report.admin_notes}
                    </p>
                  )
                )}
              </article>
            ))}
          </div>
        )
      ) : activeTab === "audit" ? (
        auditLogs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-10 text-center text-sm text-forest-700">
            {t("admin.noAuditLogs")}
          </div>
        ) : (
          <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-ivory-200 text-forest-600">
                  <th className="py-2 pr-3">{t("admin.auditColTime")}</th>
                  <th className="py-2 px-3">{t("admin.auditColAction")}</th>
                  <th className="py-2 px-3">{t("admin.auditColRole")}</th>
                  <th className="py-2 pl-3">{t("admin.auditColResource")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-100">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-3 text-forest-700 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-2 px-3 font-semibold text-forest-950">
                      {log.action}
                    </td>
                    <td className="py-2 px-3 text-forest-700">
                      {log.actor_role ?? "system"}
                    </td>
                    <td className="py-2 pl-3 text-forest-700">
                      {log.resource_type}
                      {log.resource_id ? ` (${log.resource_id.slice(0, 8)}…)` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-forest-950">
            {t("admin.emptyQueue")}
          </p>
          <p className="mt-1 text-sm text-forest-700">
            {t("admin.emptyQueueDesc")}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {listings.map((listing) => {
            const locText = listing.location
              ? [
                  listing.location.village_or_panchayat,
                  listing.location.block,
                  listing.location.district,
                  listing.location.state,
                ]
                  .filter(Boolean)
                  .join(", ")
              : listing.service_area || t("preview.notSpecified");

            return (
              <article
                key={listing.id}
                className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={listing.status} />
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                        {getLocalizedCategoryLabel(
                          language,
                          listing.category,
                          CATEGORY_LABELS[listing.category] ?? listing.category
                        )}
                      </span>
                      {listing.ai_assisted && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-saffron-400/50 bg-saffron-50 px-2.5 py-0.5 text-[11px] font-semibold text-saffron-700">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          {t("listings.modeAi")}{" "}
                          {listing.ai_approved_by_provider
                            ? `• ${t("listings.aiApproved")}`
                            : `• ${t("listings.aiNeedsApproval")}`}
                        </span>
                      )}
                      {listing.is_archived && (
                        <span className="rounded-full bg-ivory-200 px-2.5 py-0.5 text-[11px] font-semibold text-forest-700">
                          {t("preview.archivedBadge")}
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-forest-950">
                      {listing.title}
                    </h2>
                    <p className="text-xs font-medium text-forest-700">
                      {t("preview.offeredBy")} {listing.organization_name} &bull;{" "}
                      {locText}
                    </p>
                    {listing.provider && (
                      <p className="text-[11px] text-forest-600">
                        {localizeProviderType(language, listing.provider.provider_type)}
                        {listing.provider.contact_name
                          ? ` • ${listing.provider.contact_name}`
                          : ""}
                        {listing.provider.contact_phone
                          ? ` • ${listing.provider.contact_phone}`
                          : ""}
                      </p>
                    )}
                  </div>

                  <div className="text-xs text-forest-600 sm:text-right">
                    {listing.submitted_at && (
                      <p>
                        {t("admin.submittedOn")}{" "}
                        {new Date(listing.submitted_at).toLocaleString()}
                      </p>
                    )}
                    <p className="mt-0.5">
                      {t("detail.priceRate")}:{" "}
                      <strong className="text-forest-950">
                        {listing.compensation_min !== null &&
                        listing.compensation_min !== undefined
                          ? `₹${listing.compensation_min}${
                              listing.compensation_max !== null &&
                              listing.compensation_max !== undefined
                                ? `–₹${listing.compensation_max}`
                                : ""
                            } ${listing.compensation_unit ?? ""}`
                          : t("preview.notSpecified")}
                      </strong>
                    </p>
                  </div>
                </div>

                <p className="whitespace-pre-line text-sm text-forest-800">
                  {listing.description}
                </p>

                {listing.raw_input_text && (
                  <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-3.5 text-xs">
                    <p className="font-semibold text-forest-800">
                      {t("listings.aiOriginalWording")}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-forest-700">
                      {listing.raw_input_text}
                    </p>
                  </div>
                )}

                <div className="grid gap-3 rounded-xl border border-ivory-200 bg-ivory-50 p-3.5 text-xs sm:grid-cols-3">
                  <p>
                    <strong>{t("preview.capacityLabel")}:</strong>{" "}
                    {listing.capacity_or_quantity || t("preview.notSpecified")}
                  </p>
                  <p>
                    <strong>{t("preview.seasonalLabel")}:</strong>{" "}
                    {listing.seasonal_availability || t("preview.notSpecified")}
                  </p>
                  <p>
                    <strong>{t("preview.languages")}:</strong>{" "}
                    {listing.language_requirements.length > 0
                      ? listing.language_requirements.join(", ")
                      : "—"}
                  </p>
                </div>

                {listing.photo_urls.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {listing.photo_urls.map((url) => (
                      <ListingPhoto
                        key={url}
                        photoUrl={url}
                        listingId={listing.id}
                        alt={listing.title}
                        isPublic={false}
                        authScope="admin"
                        token={token}
                        className="h-28 w-full rounded-xl border border-ivory-300 object-cover"
                      />
                    ))}
                  </div>
                )}

                {listing.verification_feedback && (
                  <div className="rounded-xl border border-saffron-400/50 bg-saffron-50 px-3.5 py-2.5 text-xs text-forest-900">
                    <strong>{t("admin.previousFeedback")}: </strong>
                    {listing.verification_feedback}
                  </div>
                )}

                {/* Moderation Controls */}
                <div className="border-t border-ivory-200 pt-4 space-y-3">
                  <div>
                    <label
                      htmlFor={`admin-feedback-${listing.id}`}
                      className="block text-xs font-semibold text-forest-900"
                    >
                      {t("admin.feedbackLabel")}
                    </label>
                    <textarea
                      id={`admin-feedback-${listing.id}`}
                      rows={2}
                      value={feedbackById[listing.id] ?? ""}
                      onChange={(e) =>
                        setFeedbackById((prev) => ({
                          ...prev,
                          [listing.id]: e.target.value,
                        }))
                      }
                      placeholder={t("admin.feedbackPlaceholder")}
                      className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-xs text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  {actionErrorById[listing.id] && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{actionErrorById[listing.id]}</span>
                    </div>
                  )}

                  {actionSuccessById[listing.id] && (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-50 px-3 py-2 text-xs text-emerald-800"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{actionSuccessById[listing.id]}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === listing.id}
                      onClick={() => void handleReview(listing.id, "verified")}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {t("admin.verifyBtn")}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === listing.id}
                      onClick={() => void handleReview(listing.id, "under_review")}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-saffron-500 bg-saffron-50 px-4 py-2 text-xs font-semibold text-forest-950 hover:bg-saffron-100 disabled:opacity-50"
                    >
                      <Clock className="h-4 w-4 text-saffron-700" aria-hidden="true" />
                      {t("admin.underReviewBtn")}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === listing.id}
                      onClick={() => void handleReview(listing.id, "rejected")}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      {t("admin.rejectBtn")}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === listing.id}
                      onClick={() => void handleReview(listing.id, "suspended")}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-ivory-100 disabled:opacity-50"
                    >
                      <Slash className="h-4 w-4" aria-hidden="true" />
                      {t("admin.suspendBtn")}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === listing.id}
                      onClick={() => void handleArchiveToggle(listing)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-ivory-200 disabled:opacity-50"
                    >
                      <Archive className="h-4 w-4" aria-hidden="true" />
                      {listing.is_archived ? t("admin.unarchiveBtn") : t("admin.archiveBtn")}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
