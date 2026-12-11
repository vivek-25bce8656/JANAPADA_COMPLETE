import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  MessageSquareWarning,
  Send,
} from "lucide-react";
import { ListingPhoto } from "../components/ListingPhoto";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  getLocalizedCategoryLabel,
  localizeApiError,
} from "../i18n/translations";
import {
  ApiRequestError,
  approveAiListing,
  archiveProviderListing,
  fetchProviderListing,
  submitProviderListing,
} from "../services/api";
import type { ListingRead } from "../types/api";

export function PreviewListingPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const { token } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const [listing, setListing] = useState<ListingRead | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !listingId) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await fetchProviderListing(token!, listingId!);
        if (!cancelled) setListing(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiRequestError
              ? localizeApiError(language, err.message, err.code)
              : err instanceof Error
              ? localizeApiError(language, err.message)
              : localizeApiError(language, "Could not load preview.")
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [listingId, token]);

  const handleApproveAi = async () => {
    if (!token || !listing) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await approveAiListing(token, listing.id);
      setListing(updated);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Approval failed.")
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async () => {
    if (!token || !listing) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await submitProviderListing(token, listing.id);
      setListing(updated);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Submission failed.")
      );
    } finally {
      setBusy(false);
    }
  };

  const handleArchive = async () => {
    if (!token || !listing) return;
    setBusy(true);
    try {
      await archiveProviderListing(token, listing.id, !listing.is_archived);
      navigate("/provider/listings");
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Archive action failed.")
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-4xl px-4 py-12 text-sm text-forest-700"
      >
        {t("preview.loading")}
      </div>
    );
  }

  if (error && !listing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>
      </div>
    );
  }

  if (!listing) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/provider/listings"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-forest-800 hover:text-forest-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("preview.backToListings")}
        </Link>

        <div className="flex flex-wrap gap-2">
          {!listing.is_archived && listing.status !== "suspended" && (
            <Link
              to={`/provider/listings/${listing.id}/edit`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-100"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              {t("preview.editListing")}
            </Link>
          )}
          {!listing.is_archived &&
            (listing.status === "draft" || listing.status === "rejected") && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSubmit()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                {t("preview.submitReview")}
              </button>
            )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleArchive()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-4 py-2 text-xs font-semibold text-forest-700 hover:bg-ivory-100 disabled:opacity-50"
          >
            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
            {listing.is_archived ? t("preview.unarchive") : t("preview.archive")}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {listing.ai_assisted && !listing.ai_approved_by_provider && (
        <div className="rounded-2xl border border-saffron-400 bg-saffron-50 p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-forest-950">
              {t("preview.aiPendingTitle")}
            </p>
            <p className="mt-1 text-xs text-forest-700">
              {t("preview.aiPendingDesc")}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleApproveAi()}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-950"
          >
            <CheckCircle2 className="h-4 w-4 text-saffron-400" aria-hidden="true" />
            {t("preview.approveAiBtn")}
          </button>
        </div>
      )}

      {listing.verification_feedback && (
        <div className="rounded-2xl border border-saffron-400/70 bg-saffron-50 p-4 flex items-start gap-2.5 text-sm text-forest-950">
          <MessageSquareWarning className="mt-0.5 h-5 w-5 shrink-0 text-saffron-700" />
          <div>
            <p className="font-bold">{t("preview.feedbackTitle")}</p>
            <p className="mt-0.5 text-xs text-forest-800">
              {listing.verification_feedback}
            </p>
          </div>
        </div>
      )}

      <article className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={listing.status} />
          <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
            {getLocalizedCategoryLabel(language, listing.category)}
          </span>
          {listing.is_archived && (
            <span className="rounded-full bg-ivory-200 px-3 py-0.5 text-xs font-semibold text-forest-700">
              {t("preview.archivedBadge")}
            </span>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold text-forest-950 sm:text-3xl">
            {listing.title}
          </h1>
          <p className="mt-1 text-sm font-medium text-forest-700">
            {t("preview.offeredBy")} {listing.organization_name}
            {listing.service_area ? ` • ${listing.service_area}` : ""}
          </p>
        </div>

        <p className="whitespace-pre-line text-sm leading-relaxed text-forest-900">
          {listing.description}
        </p>

        <dl className="grid gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <dt className="text-xs text-forest-600">{t("preview.priceLabel")}</dt>
            <dd className="mt-1 font-semibold text-forest-950">
              {listing.compensation_min !== null && listing.compensation_min !== undefined
                ? `₹${listing.compensation_min}${
                    listing.compensation_max !== null &&
                    listing.compensation_max !== undefined
                      ? `–₹${listing.compensation_max}`
                      : ""
                  } ${listing.compensation_unit ?? ""}`
                : t("preview.notSpecified")}
            </dd>
          </div>
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <dt className="text-xs text-forest-600">{t("preview.capacityLabel")}</dt>
            <dd className="mt-1 font-semibold text-forest-950">
              {listing.capacity_or_quantity || t("preview.notSpecified")}
            </dd>
          </div>
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <dt className="text-xs text-forest-600">{t("preview.seasonalLabel")}</dt>
            <dd className="mt-1 font-semibold text-forest-950">
              {listing.seasonal_availability || t("preview.notSpecified")}
            </dd>
          </div>
        </dl>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-xl border border-ivory-200 p-4">
            <h2 className="font-bold text-forest-950">{t("preview.offeringsSkillsTitle")}</h2>
            <p className="mt-2 text-forest-700">
              <strong>{t("preview.productsServices")}</strong>{" "}
              {listing.offerings.length > 0 ? listing.offerings.join(", ") : "—"}
            </p>
            <p className="mt-1 text-forest-700">
              <strong>{t("preview.requiredSkills")}</strong>{" "}
              {listing.required_skills.length > 0
                ? listing.required_skills.join(", ")
                : "—"}
            </p>
            <p className="mt-1 text-forest-700">
              <strong>{t("preview.toolsEquipment")}</strong>{" "}
              {listing.required_tools_assets.length > 0
                ? listing.required_tools_assets.join(", ")
                : "—"}
            </p>
          </div>

          <div className="rounded-xl border border-ivory-200 p-4">
            <h2 className="font-bold text-forest-950">
              {t("preview.qualLangCondTitle")}
            </h2>
            <p className="mt-2 text-forest-700">
              <strong>{t("preview.qualifications")}</strong>{" "}
              {listing.minimum_qualifications || t("preview.noneSpecified")}
            </p>
            <p className="mt-1 text-forest-700">
              <strong>{t("preview.languages")}</strong>{" "}
              {listing.language_requirements.length > 0
                ? listing.language_requirements.join(", ")
                : "—"}
            </p>
            <p className="mt-1 text-forest-700">
              <strong>{t("preview.conditions")}</strong>{" "}
              {listing.working_delivery_conditions || "—"}
            </p>
          </div>
        </div>

        {listing.photo_urls.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-forest-950">
              {t("preview.photosTitle")}
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {listing.photo_urls.map((url) => (
                <ListingPhoto
                  key={url}
                  photoUrl={url}
                  listingId={listing.id}
                  alt={listing.title}
                  isPublic={listing.status === "verified" && !listing.is_archived}
                  authScope="provider"
                  token={token}
                  className="h-36 w-full rounded-xl border border-ivory-300 object-cover"
                />
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
