import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ListingForm,
  type ListingFormInitialValues,
  type PendingListingPhoto,
} from "../components/ListingForm";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { localizeApiError } from "../i18n/translations";
import {
  ApiRequestError,
  deleteProviderListingPhoto,
  fetchProviderListing,
  submitProviderListing,
  updateProviderListing,
  uploadListingPhoto,
} from "../services/api";
import {
  createSafePreviewUrl,
  revokeSafePreviewUrl,
  type ImageCompressionResult,
} from "../utils/imageCompression";
import type { ListingCreatePayload, ListingRead } from "../types/api";

function toFormValues(listing: ListingRead): ListingFormInitialValues {
  const enquiryPrefs = listing.enquiry_preferences ?? {};
  return {
    title: listing.title,
    category: listing.category,
    description: listing.description,
    offeringsText: (listing.offerings ?? []).join(", "),
    compensationMin:
      listing.compensation_min !== null && listing.compensation_min !== undefined
        ? String(listing.compensation_min)
        : "",
    compensationMax:
      listing.compensation_max !== null && listing.compensation_max !== undefined
        ? String(listing.compensation_max)
        : "",
    compensationUnit: listing.compensation_unit ?? "",
    serviceArea: listing.service_area ?? "",
    state: listing.location?.state ?? "",
    district: listing.location?.district ?? "",
    block: listing.location?.block ?? "",
    village: listing.location?.village_or_panchayat ?? "",
    pincode: listing.location?.pincode ?? "",
    capacityOrQuantity: listing.capacity_or_quantity ?? "",
    seasonalAvailability: listing.seasonal_availability ?? "",
    requiredSkillsText: (listing.required_skills ?? []).join(", "),
    requiredToolsText: (listing.required_tools_assets ?? []).join(", "),
    minimumQualifications: listing.minimum_qualifications ?? "",
    languageRequirementsText: (listing.language_requirements ?? []).join(", "),
    workingDeliveryConditions: listing.working_delivery_conditions ?? "",
    contactMethod:
      typeof enquiryPrefs.preferred_channel === "string"
        ? enquiryPrefs.preferred_channel
        : "platform_enquiry",
    contactNotes:
      typeof enquiryPrefs.notes === "string" ? enquiryPrefs.notes : "",
    rawInputText: listing.raw_input_text ?? "",
    aiAssisted: listing.ai_assisted,
    aiApprovedByProvider: listing.ai_approved_by_provider,
    photoUrls: listing.photo_urls ?? [],
  };
}

export function EditListingPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const { token } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const [listing, setListing] = useState<ListingRead | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [failedPhotos, setFailedPhotos] = useState<PendingListingPhoto[]>([]);
  const failedPhotosRef = useRef<PendingListingPhoto[]>([]);

  useEffect(() => {
    failedPhotosRef.current = failedPhotos;
  }, [failedPhotos]);

  useEffect(() => {
    return () => {
      for (const item of failedPhotosRef.current) {
        revokeSafePreviewUrl(item.previewUrl);
      }
    };
  }, []);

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
              : localizeApiError(language, "Could not load listing.")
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
  }, [language, listingId, token]);

  const handleSave = async (
    payload: ListingCreatePayload,
    submitAfterSave: boolean
  ) => {
    if (!token || !listingId) return;
    setBusy(true);
    try {
      await updateProviderListing(token, listingId, payload);
      if (submitAfterSave) {
        await submitProviderListing(token, listingId);
      }
      navigate(`/provider/listings/${listingId}/preview`);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadPhoto = async (
    file: File,
    meta?: ImageCompressionResult
  ) => {
    if (!token || !listingId) return;
    setUploadingPhoto(true);
    setPhotoError(null);
    try {
      const updated = await uploadListingPhoto(token, listingId, file);
      setListing(updated);
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Photo upload failed.");
      setPhotoError(msg);
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setFailedPhotos((prev) => [
        ...prev,
        {
          id,
          file,
          previewUrl: createSafePreviewUrl(file),
          originalBytes: meta?.originalBytes ?? file.size,
          finalBytes: meta?.finalBytes ?? file.size,
          wasCompressed: Boolean(meta?.wasCompressed),
          status: "failed",
          errorMessage: msg,
        },
      ]);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRetryFailedPhoto = async (photoId: string) => {
    if (!token || !listingId) return;
    const target = failedPhotosRef.current.find((item) => item.id === photoId);
    if (!target) return;
    setUploadingPhoto(true);
    setPhotoError(null);
    setFailedPhotos((prev) =>
      prev.map((item) =>
        item.id === photoId ? { ...item, status: "uploading", errorMessage: null } : item
      )
    );
    try {
      const updated = await uploadListingPhoto(token, listingId, target.file);
      setListing(updated);
      revokeSafePreviewUrl(target.previewUrl);
      setFailedPhotos((prev) => prev.filter((item) => item.id !== photoId));
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Photo upload failed.");
      setPhotoError(msg);
      setFailedPhotos((prev) =>
        prev.map((item) =>
          item.id === photoId ? { ...item, status: "failed", errorMessage: msg } : item
        )
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemoveFailedPhoto = (photoId: string) => {
    setFailedPhotos((prev) => {
      const target = prev.find((item) => item.id === photoId);
      if (target) revokeSafePreviewUrl(target.previewUrl);
      return prev.filter((item) => item.id !== photoId);
    });
  };

  const handleDeleteUploadedPhoto = async (photoUrl: string) => {
    if (!token || !listingId) return;
    const filename = photoUrl.split("?")[0].split("/").pop() || "";
    if (!filename) return;
    setUploadingPhoto(true);
    setPhotoError(null);
    try {
      const updated = await deleteProviderListingPhoto(token, listingId, filename);
      setListing(updated);
    } catch (err) {
      setPhotoError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not delete photo.")
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-5xl px-4 py-12 text-sm text-forest-700"
      >
        {t("common.loading")}
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          {error ?? "Listing not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {t("listings.editTitle")}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-forest-950">
          {listing.title}
        </h1>
      </div>

      <ListingForm
        initialValues={toFormValues(listing)}
        submitLabel={t("form.saveChangesBtn")}
        busy={busy}
        onSave={handleSave}
        onUploadPhoto={handleUploadPhoto}
        uploadingPhoto={uploadingPhoto}
        pendingPhotos={failedPhotos}
        onRetryPendingPhoto={handleRetryFailedPhoto}
        onRemovePendingPhoto={handleRemoveFailedPhoto}
        onDeleteUploadedPhoto={handleDeleteUploadedPhoto}
        listingId={listing.id}
        listingStatus={listing.status}
        listingArchived={listing.is_archived}
        authToken={token}
        photoError={photoError}
      />
    </div>
  );
}
