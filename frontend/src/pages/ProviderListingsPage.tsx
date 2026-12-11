import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Archive,
  ArchiveRestore,
  Edit3,
  Eye,
  MessageSquareWarning,
  PlusCircle,
  RefreshCw,
  Send,
} from "lucide-react";
import { StatusBadge } from "../components/StatusBadge";
import { CATEGORY_LABELS } from "../constants/providerOptions";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  getLocalizedCategoryLabel,
  localizeApiError,
} from "../i18n/translations";
import {
  ApiRequestError,
  archiveProviderListing,
  fetchProviderListings,
  submitProviderListing,
} from "../services/api";
import type { ListingRead, OpportunityStatus } from "../types/api";

const FILTER_OPTIONS: Array<{ value: OpportunityStatus | ""; labelKey: string }> = [
  { value: "", labelKey: "listings.filterAll" },
  { value: "draft", labelKey: "listings.filterDraft" },
  { value: "submitted", labelKey: "listings.filterSubmitted" },
  { value: "under_review", labelKey: "listings.filterUnderReview" },
  { value: "verified", labelKey: "listings.filterVerified" },
  { value: "rejected", labelKey: "listings.filterRejected" },
  { value: "suspended", labelKey: "listings.filterSuspended" },
];

export function ProviderListingsPage() {
  const { token } = useAuth();
  const { language, t } = useLanguage();
  const [listings, setListings] = useState<ListingRead[]>([]);
  const [statusFilter, setStatusFilter] = useState<OpportunityStatus | "">("");
  const [includeArchived, setIncludeArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadListings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProviderListings(token, {
        status: statusFilter,
        includeArchived,
      });
      setListings(data);
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "provider_profile_not_found") {
        setError(localizeApiError(language, err.message, err.code));
      } else {
        setError(
          err instanceof ApiRequestError
            ? localizeApiError(language, err.message, err.code)
            : err instanceof Error
            ? localizeApiError(language, err.message)
            : localizeApiError(language, "Failed to load listings.")
        );
      }
    } finally {
      setLoading(false);
    }
  }, [includeArchived, language, statusFilter, token]);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  const handleSubmitForReview = async (listingId: string) => {
    if (!token) return;
    setBusyId(listingId);
    setError(null);
    try {
      const updated = await submitProviderListing(token, listingId);
      setListings((prev) =>
        prev.map((item) => (item.id === listingId ? updated : item))
      );
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not submit listing.")
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleArchiveToggle = async (listing: ListingRead) => {
    if (!token) return;
    setBusyId(listing.id);
    setError(null);
    try {
      await archiveProviderListing(token, listing.id, !listing.is_archived);
      await loadListings();
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not update archive status.")
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {t("listings.eyebrow")}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-forest-950">
            {t("listings.heading")}
          </h1>
        </div>
        <Link
          to="/provider/listings/new"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          {t("listings.newBtn")}
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft">
        <div role="group" aria-label={t("listings.eyebrow")} className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => (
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

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadListings()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-950 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            {t("common.retry")}
          </button>
        </div>
      )}

      {loading ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-ivory-300 bg-white p-8 text-center text-sm text-forest-700"
        >
          {t("listings.loading")}
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-forest-950">
            {t("listings.emptyText")}
          </p>
          <p className="mt-1 text-sm text-forest-700">
            {t("dash.aiCardDesc")}
          </p>
          <Link
            to="/provider/listings/new"
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-900 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-950"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            {t("listings.emptyCta")}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((listing) => (
            <article
              key={listing.id}
              className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={listing.status} />
                    {listing.is_archived && (
                      <span className="rounded-full bg-ivory-200 px-2.5 py-0.5 text-[11px] font-semibold text-forest-700">
                        {t("preview.archivedBadge")}
                      </span>
                    )}
                    {listing.ai_assisted && (
                      <span className="rounded-full bg-saffron-50 px-2.5 py-0.5 text-[11px] font-semibold text-saffron-700 border border-saffron-400/50">
                        {t("listings.modeAi")}{" "}
                        {listing.ai_approved_by_provider
                          ? `• ${t("listings.aiApproved")}`
                          : `• ${t("listings.aiNeedsApproval")}`}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-forest-950">
                    {listing.title}
                  </h2>
                  <p className="text-xs font-medium text-emerald-700">
                    {getLocalizedCategoryLabel(
                      language,
                      listing.category,
                      CATEGORY_LABELS[listing.category] ?? listing.category
                    )}
                    {listing.service_area ? ` • ${listing.service_area}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/provider/listings/${listing.id}/preview`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-200"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("listings.previewBtn")}
                  </Link>
                  {!listing.is_archived && listing.status !== "suspended" && (
                    <Link
                      to={`/provider/listings/${listing.id}/edit`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("preview.editListing")}
                    </Link>
                  )}
                  {!listing.is_archived &&
                    (listing.status === "draft" || listing.status === "rejected") && (
                      <button
                        type="button"
                        disabled={busyId === listing.id}
                        onClick={() => void handleSubmitForReview(listing.id)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("listings.submitBtn")}
                      </button>
                    )}
                  <button
                    type="button"
                    disabled={busyId === listing.id}
                    onClick={() => void handleArchiveToggle(listing)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-forest-700 hover:bg-ivory-100 disabled:opacity-50"
                  >
                    {listing.is_archived ? (
                      <>
                        <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("preview.unarchive")}
                      </>
                    ) : (
                      <>
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("preview.archive")}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {listing.verification_feedback && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-saffron-400/50 bg-saffron-50 px-3.5 py-2.5 text-xs text-forest-900">
                  <MessageSquareWarning className="mt-0.5 h-4 w-4 shrink-0 text-saffron-700" />
                  <div>
                    <span className="font-semibold">{t("preview.feedbackTitle")}: </span>
                    {listing.verification_feedback}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
