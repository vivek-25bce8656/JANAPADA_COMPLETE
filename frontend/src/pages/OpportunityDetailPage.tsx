import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Flag,
  Info,
  Lock,
  MapPin,
  RefreshCw,
  Send,
} from "lucide-react";
import { CATEGORY_LABELS } from "../constants/providerOptions";
import { useLanguage } from "../context/LanguageContext";
import {
  getLocalizedCategoryLabel,
  localizeApiError,
  localizeBackendNotice,
  localizeProviderType,
  localizeStatusLabel,
} from "../i18n/translations";
import {
  ApiRequestError,
  buildApiUrl,
  fetchPublicOpportunityDetail,
  PRIVACY_CONSENT_POLICY_VERSION,
  reportPublicOpportunity,
  submitPublicEnquiry,
  withdrawOpportunityEnquiry,
} from "../services/api";
import type {
  EnquiryRead,
  EnquiryWithdrawResponse,
  ListingReportCreatePayload,
  PublicListingRead,
} from "../types/api";

export function OpportunityDetailPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const { language, t } = useLanguage();

  const [listing, setListing] = useState<PublicListingRead | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [canRetryLoad, setCanRetryLoad] = useState(false);

  const [seekerName, setSeekerName] = useState("");
  const [seekerContact, setSeekerContact] = useState("");
  const [message, setMessage] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<EnquiryRead | null>(
    null
  );
  const [confirmingWithdraw, setConfirmingWithdraw] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);
  const [withdrawnResult, setWithdrawnResult] =
    useState<EnquiryWithdrawResponse | null>(null);
  const withdrawTriggerRef = useRef<HTMLButtonElement | null>(null);
  const restoreWithdrawFocusRef = useRef(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] =
    useState<ListingReportCreatePayload["reason"]>("inaccurate_information");
  const [reportDetails, setReportDetails] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportSubmitted, setReportSubmitted] = useState(false);

  useEffect(() => {
    if (!confirmingWithdraw && restoreWithdrawFocusRef.current) {
      restoreWithdrawFocusRef.current = false;
      withdrawTriggerRef.current?.focus();
    }
  }, [confirmingWithdraw]);

  useEffect(() => {
    if (!confirmingWithdraw) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !withdrawing) {
        restoreWithdrawFocusRef.current = true;
        setConfirmingWithdraw(false);
        setWithdrawError(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmingWithdraw, withdrawing]);

  const loadOpportunity = useCallback(async () => {
    if (!listingId) return;
    setLoading(true);
    setLoadError(null);
    setCanRetryLoad(false);
    try {
      const data = await fetchPublicOpportunityDetail(listingId);
      setListing(data);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 404) {
        setLoadError(
          localizeApiError(
            language,
            "This listing is no longer available or verified. It may have been archived or updated by the provider.",
            err.code
          )
        );
      } else {
        setCanRetryLoad(true);
        setLoadError(
          err instanceof ApiRequestError
            ? localizeApiError(language, err.message, err.code)
            : err instanceof Error
            ? localizeApiError(language, err.message)
            : localizeApiError(language, "Could not load listing details.")
        );
      }
    } finally {
      setLoading(false);
    }
  }, [language, listingId]);

  useEffect(() => {
    void loadOpportunity();
  }, [loadOpportunity]);

  const handleSubmitEnquiry = async (event: FormEvent) => {
    event.preventDefault();
    if (!listingId) return;
    setEnquiryError(null);

    if (seekerName.trim().length < 2) {
      setEnquiryError(localizeApiError(language, "Please enter your full name."));
      return;
    }
    if (seekerContact.trim().length < 5) {
      setEnquiryError(
        localizeApiError(language, "Please enter a valid phone number or email.")
      );
      return;
    }
    if (message.trim().length < 5) {
      setEnquiryError(
        localizeApiError(language, "Please write a short message for the provider.")
      );
      return;
    }
    if (!consentAccepted) {
      setEnquiryError(t("detail.enquiryConsentRequired"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitPublicEnquiry(listingId, {
        seeker_name: seekerName.trim(),
        seeker_contact: seekerContact.trim(),
        message: message.trim(),
        consent_accepted: consentAccepted,
        consent_policy_version: PRIVACY_CONSENT_POLICY_VERSION,
      });
      setSubmittedEnquiry(res);
    } catch (err) {
      setEnquiryError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not submit enquiry.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdrawEnquiry = async () => {
    if (!listingId || !submittedEnquiry?.withdrawal_token) return;
    setWithdrawError(null);
    setWithdrawing(true);
    try {
      const result = await withdrawOpportunityEnquiry(
        listingId,
        submittedEnquiry.id,
        submittedEnquiry.withdrawal_token
      );
      setWithdrawnResult(result);
      setConfirmingWithdraw(false);
    } catch (err) {
      setWithdrawError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not withdraw enquiry.")
      );
    } finally {
      setWithdrawing(false);
    }
  };

  const handleSubmitReport = async (event: FormEvent) => {
    event.preventDefault();
    if (!listingId) return;
    setReportError(null);
    if (reportDetails.trim().length < 10) {
      setReportError(t("detail.reportDetailsMin"));
      return;
    }
    setReporting(true);
    try {
      await reportPublicOpportunity(listingId, {
        reason: reportReason,
        details: reportDetails.trim(),
        reporter_name: reporterName.trim() || null,
      });
      setReportSubmitted(true);
      setReportDetails("");
      setReporterName("");
    } catch (err) {
      setReportError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : t("detail.reportFailed")
      );
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-4xl px-4 py-12 text-sm text-forest-700"
      >
        {t("detail.loading")}
      </div>
    );
  }

  if (loadError || !listing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 space-y-4">
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-2xl border border-saffron-400 bg-saffron-50 p-6 text-sm text-forest-900"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-saffron-700" aria-hidden="true" />
            <div>
              <h1 className="text-base font-bold">{t("detail.unavailableTitle")}</h1>
              <p className="mt-1">{loadError ?? localizeApiError(language, "Listing not found.")}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {canRetryLoad && (
            <button
              type="button"
              onClick={() => void loadOpportunity()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t("common.retry")}
            </button>
          )}
          <Link
            to="/discover"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-900 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t("detail.backToDiscover")}
          </Link>
        </div>
      </div>
    );
  }

  const locationString = listing.location
    ? [
        listing.location.village_or_panchayat,
        listing.location.block,
        listing.location.district,
        listing.location.state,
        listing.location.pincode,
      ]
        .filter(Boolean)
        .join(", ")
    : listing.service_area || t("discover.locationMissing");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <Link
        to="/discover"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-forest-800 hover:text-forest-950"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t("detail.backToResults")}
      </Link>

      <article className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
            {getLocalizedCategoryLabel(
              language,
              listing.category,
              CATEGORY_LABELS[listing.category] ?? listing.category
            )}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t("detail.verifiedBadge")}
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-forest-950 sm:text-3xl">
            {listing.title}
          </h1>
          <p className="mt-1 text-sm font-medium text-forest-700">
            {t("detail.providerPrefix")} {listing.organization_name} (
            {localizeProviderType(language, listing.provider_type)})
          </p>
        </div>

        {listing.photo_urls.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {listing.photo_urls.map((url) => (
              <img
                key={url}
                src={buildApiUrl(url)}
                alt={listing.title}
                loading="lazy"
                decoding="async"
                className="h-52 w-full rounded-xl border border-ivory-200 object-cover"
              />
            ))}
          </div>
        )}

        <p className="whitespace-pre-line text-sm leading-relaxed text-forest-900 sm:text-base">
          {listing.description}
        </p>

        <dl className="grid gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <dt className="text-xs text-forest-600">{t("detail.priceRate")}</dt>
            <dd className="mt-1 font-semibold text-forest-950">
              {listing.compensation_min !== null
                ? `₹${listing.compensation_min}${
                    listing.compensation_max !== null
                      ? `–₹${listing.compensation_max}`
                      : ""
                  } ${listing.compensation_unit ?? ""}`
                : t("detail.priceUnset")}
            </dd>
          </div>
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <dt className="flex items-center gap-1 text-xs text-forest-600">
              <MapPin className="h-3.5 w-3.5 text-emerald-700" />
              {t("detail.locationArea")}
            </dt>
            <dd className="mt-1 font-semibold text-forest-950">
              {locationString}
            </dd>
          </div>
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <dt className="flex items-center gap-1 text-xs text-forest-600">
              <Calendar className="h-3.5 w-3.5 text-emerald-700" />
              {t("detail.availability")}
            </dt>
            <dd className="mt-1 font-semibold text-forest-950">
              {listing.seasonal_availability || t("preview.notSpecified")}
            </dd>
          </div>
        </dl>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-xl border border-ivory-200 p-4 space-y-1.5">
            <h2 className="text-sm font-bold text-forest-950">
              {t("detail.offeringsCapacity")}
            </h2>
            <p className="text-forest-800">
              <strong>{t("detail.offeringsLabel")}</strong>{" "}
              {listing.offerings.length > 0 ? listing.offerings.join(", ") : "—"}
            </p>
            <p className="text-forest-800">
              <strong>{t("detail.capacityLabel")}</strong>{" "}
              {listing.capacity_or_quantity || t("preview.notSpecified")}
            </p>
            <p className="text-forest-800">
              <strong>{t("detail.conditionsLabel")}</strong>{" "}
              {listing.working_delivery_conditions || "—"}
            </p>
          </div>

          <div className="rounded-xl border border-ivory-200 p-4 space-y-1.5">
            <h2 className="text-sm font-bold text-forest-950">
              {t("detail.contactPrivacy")}
            </h2>
            <p className="text-forest-800">
              <strong>{t("detail.preferredChannel")}</strong>{" "}
              {listing.preferred_contact_channel.replace(/_/g, " ")}
            </p>
            {listing.public_contact_phone && (
              <p className="text-forest-800">
                <strong>{t("detail.phoneLabel")}</strong> {listing.public_contact_phone}
              </p>
            )}
            {listing.public_contact_email && (
              <p className="text-forest-800">
                <strong>{t("detail.emailLabel")}</strong> {listing.public_contact_email}
              </p>
            )}
            {!listing.public_contact_phone && !listing.public_contact_email && (
              <p className="flex items-center gap-1.5 text-forest-700">
                <Lock className="h-3.5 w-3.5 text-emerald-700" />
                {t("detail.privateContactNote")}
              </p>
            )}
          </div>
        </div>

        {(listing.missing_info_notices?.length ?? 0) > 0 && (
          <div className="rounded-xl border border-saffron-400/50 bg-saffron-50 p-4 space-y-1.5">
            <p className="text-xs font-bold text-forest-950">
              {t("detail.infoLimitations")}
            </p>
            {listing.missing_info_notices!.map((notice) => (
              <p key={notice} className="flex items-start gap-1.5 text-xs text-forest-800">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saffron-700" />
                <span>{localizeBackendNotice(language, notice)}</span>
              </p>
            ))}
          </div>
        )}
      </article>

      {/* Enquiry Workflow */}
      <section
        id="enquiry"
        className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8"
      >
        <h2 className="text-xl font-bold text-forest-950">
          {t("detail.enquiryHeading")}
        </h2>
        <p id="enq-disclaimer" className="mt-1 text-xs text-forest-700">
          {t("detail.enquiryDisclaimer")}
        </p>

        {withdrawnResult ? (
          <div
            role="status"
            className="mt-5 rounded-xl border border-ivory-400 bg-ivory-50 p-5 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-forest-950 font-bold text-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              {t("detail.withdrawnTitle")}
            </div>
            <p className="text-xs text-forest-800">
              {localizeBackendNotice(language, withdrawnResult.notice)}
            </p>
            <p className="text-xs font-semibold text-forest-900">
              {t("detail.refLabel")}{" "}
              <code className="font-mono">{withdrawnResult.id}</code> &bull;{" "}
              {t("detail.statusLabel")}{" "}
              <span className="uppercase">
                {localizeStatusLabel(language, withdrawnResult.status)}
              </span>{" "}
              &bull; {t("detail.withdrawnAtLabel")}{" "}
              {new Date(withdrawnResult.consent_withdrawn_at).toLocaleString()}
            </p>
          </div>
        ) : submittedEnquiry ? (
          <div
            role="status"
            className="mt-5 rounded-xl border border-emerald-600/30 bg-emerald-50 p-5 space-y-3"
          >
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <CheckCircle2 className="h-5 w-5" />
              {t("detail.enquirySuccessTitle")}
            </div>
            <p className="text-xs text-forest-800">
              {t("detail.enquiryDelivered")}{" "}
              <strong>{listing.organization_name}</strong> (Ref:{" "}
              <code className="font-mono">{submittedEnquiry.id}</code>).
            </p>
            <p className="text-xs font-semibold text-forest-900">
              {t("detail.currentEnquiryStatus")}{" "}
              <span className="uppercase">{submittedEnquiry.status}</span>{" "}
              {t("detail.pendingNote")}
            </p>

            {submittedEnquiry.withdrawal_token && (
              <div className="rounded-lg border border-ivory-300 bg-white p-3.5 text-xs text-forest-800 space-y-2">
                <p>
                  <strong>{t("detail.privateWithdrawCode")}</strong>{" "}
                  <code className="font-mono select-all text-forest-950">
                    {submittedEnquiry.withdrawal_token}
                  </code>
                </p>
                <p className="text-[11px] text-forest-600">
                  {t("detail.saveCodeHint")}{" "}
                  <Link
                    to="/enquiries/withdraw"
                    className="font-semibold text-emerald-700 hover:underline"
                  >
                    {t("withdraw.badge")}
                  </Link>
                  .
                </p>

                {withdrawError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800"
                  >
                    {withdrawError}
                  </div>
                )}

                {!confirmingWithdraw ? (
                  <button
                    ref={withdrawTriggerRef}
                    type="button"
                    onClick={() => setConfirmingWithdraw(true)}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-saffron-500 bg-saffron-50 px-3.5 py-2 text-xs font-semibold text-forest-950 hover:bg-saffron-100 transition-colors"
                  >
                    {t("detail.withdrawBtn")}
                  </button>
                ) : (
                  <div
                    role="region"
                    aria-labelledby="confirm-withdraw-heading"
                    className="rounded-lg border border-saffron-400 bg-saffron-50 p-3 space-y-2"
                  >
                    <p id="confirm-withdraw-heading" className="font-semibold text-forest-950">
                      {t("detail.confirmWithdrawTitle")}
                    </p>
                    <p className="text-[11px] leading-relaxed text-forest-800">
                      {t("detail.confirmWithdrawDesc")}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        disabled={withdrawing}
                        onClick={() => void handleWithdrawEnquiry()}
                        className="inline-flex min-h-[44px] items-center rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-950 disabled:opacity-50"
                      >
                        {withdrawing
                          ? t("detail.withdrawingBtn")
                          : t("detail.confirmWithdrawBtn")}
                      </button>
                      <button
                        type="button"
                        disabled={withdrawing}
                        onClick={() => {
                          restoreWithdrawFocusRef.current = true;
                          setConfirmingWithdraw(false);
                          setWithdrawError(null);
                        }}
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-forest-800 hover:bg-ivory-50"
                      >
                        {t("detail.keepActiveBtn")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <form
            onSubmit={(e) => void handleSubmitEnquiry(e)}
            className="mt-5 space-y-4"
          >
            {enquiryError && (
              <div
                id="enq-form-error"
                role="alert"
                aria-live="assertive"
                className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {enquiryError}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="enq-name"
                  className="block text-sm font-medium text-forest-900"
                >
                  {t("detail.yourName")}
                </label>
                <input
                  id="enq-name"
                  type="text"
                  required
                  value={seekerName}
                  onChange={(e) => setSeekerName(e.target.value)}
                  aria-invalid={Boolean(enquiryError && seekerName.trim().length < 2)}
                  aria-describedby={
                    enquiryError ? "enq-disclaimer enq-form-error" : "enq-disclaimer"
                  }
                  placeholder={t("detail.enqNamePlaceholder")}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="enq-contact"
                  className="block text-sm font-medium text-forest-900"
                >
                  {t("detail.yourContact")}
                </label>
                <input
                  id="enq-contact"
                  type="text"
                  required
                  value={seekerContact}
                  onChange={(e) => setSeekerContact(e.target.value)}
                  aria-invalid={Boolean(enquiryError && seekerContact.trim().length < 5)}
                  aria-describedby={
                    enquiryError ? "enq-disclaimer enq-form-error" : "enq-disclaimer"
                  }
                  placeholder={t("detail.enqContactPlaceholder")}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="enq-message"
                className="block text-sm font-medium text-forest-900"
              >
                {t("detail.yourMessage")}
              </label>
              <textarea
                id="enq-message"
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-invalid={Boolean(enquiryError && message.trim().length < 5)}
                aria-describedby={
                  enquiryError ? "enq-disclaimer enq-form-error" : "enq-disclaimer"
                }
                placeholder={t("detail.enqMessagePlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="rounded-xl border border-ivory-300 bg-ivory-50 p-4 text-xs text-forest-800 space-y-2">
              <p id="enq-consent-summary">
                {t("detail.enquiryConsentSummary")} ({listing.organization_name})
              </p>
              <label
                htmlFor="enq-consent"
                className="flex min-h-[44px] items-start gap-2.5 pt-1 font-medium text-forest-950 cursor-pointer"
              >
                <input
                  id="enq-consent"
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  aria-invalid={Boolean(enquiryError && !consentAccepted)}
                  aria-describedby={
                    enquiryError
                      ? "enq-consent-summary enq-form-error"
                      : "enq-consent-summary"
                  }
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-forest-400 text-emerald-700 focus:ring-emerald-600"
                />
                <span>
                  {t("detail.enquiryConsentLabel")} ({PRIVACY_CONSENT_POLICY_VERSION}).
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {submitting ? t("detail.sendingEnquiry") : t("detail.sendEnquiryBtn")}
            </button>
            <p className="text-xs text-forest-600">
              {t("detail.alreadySubmittedHint")}{" "}
              <Link
                to="/enquiries/withdraw"
                className="font-semibold text-emerald-700 hover:underline"
              >
                {t("detail.withdrawExistingLink")}
              </Link>
              .
            </p>
          </form>
        )}
      </section>

      {/* Report Content Moderation Section */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-forest-950">
              {t("detail.reportHeading")}
            </h2>
            <p className="text-xs text-forest-700">{t("detail.reportSub")}</p>
          </div>
          <button
            type="button"
            aria-expanded={reportOpen}
            onClick={() => {
              setReportOpen((prev) => !prev);
              setReportError(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-ivory-200"
          >
            <Flag className="h-3.5 w-3.5 text-saffron-700" aria-hidden="true" />
            {t("detail.reportToggleBtn")}
          </button>
        </div>

        {reportSubmitted ? (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-600/30 bg-emerald-50 p-4 text-xs font-medium text-emerald-900"
          >
            {t("detail.reportSuccessMsg")}
          </div>
        ) : reportOpen ? (
          <form onSubmit={handleSubmitReport} className="mt-4 space-y-3 border-t border-ivory-200 pt-4">
            {reportError && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {reportError}
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="report-reason"
                  className="block text-xs font-medium text-forest-900"
                >
                  {t("detail.reportReasonLabel")}
                </label>
                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(e) =>
                    setReportReason(
                      e.target.value as ListingReportCreatePayload["reason"]
                    )
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  <option value="inaccurate_information">
                    {t("detail.reportReasonInaccurate")}
                  </option>
                  <option value="unavailable_or_closed">
                    {t("detail.reportReasonUnavailable")}
                  </option>
                  <option value="misleading_pricing">
                    {t("detail.reportReasonPricing")}
                  </option>
                  <option value="safety_or_quality_concern">
                    {t("detail.reportReasonSafety")}
                  </option>
                  <option value="spam_or_duplicate">
                    {t("detail.reportReasonSpam")}
                  </option>
                  <option value="other">{t("detail.reportReasonOther")}</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="report-name"
                  className="block text-xs font-medium text-forest-900"
                >
                  {t("detail.reportNameOptional")}
                </label>
                <input
                  id="report-name"
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="report-details"
                className="block text-xs font-medium text-forest-900"
              >
                {t("detail.reportDetailsLabel")}
              </label>
              <textarea
                id="report-details"
                rows={3}
                required
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder={t("detail.reportDetailsPlaceholder")}
                className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={reporting}
              className="min-h-[44px] rounded-xl bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-950 disabled:opacity-50"
            >
              {reporting ? t("detail.reportSubmitting") : t("detail.reportSubmitBtn")}
            </button>
          </form>
        ) : null}
      </section>
    </div>
  );
}
