import { useState, type DragEvent, type FormEvent } from "react";
import {
  ImagePlus,
  Plus,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  LANGUAGE_NAMES_BY_CODE,
  OPPORTUNITY_CATEGORIES,
} from "../constants/providerOptions";
import { useLanguage } from "../context/LanguageContext";
import { getLocalizedCategoryLabel, localizeApiError } from "../i18n/translations";
import { ApiRequestError } from "../services/api";
import { ListingPhoto } from "./ListingPhoto";
import {
  compressListingImage,
  formatFileSize,
  isSupportedImageType,
  MAX_PHOTO_BYTES,
  type ImageCompressionResult,
} from "../utils/imageCompression";
import type {
  ListingCreatePayload,
  OpportunityCategory,
} from "../types/api";

export interface ListingFormInitialValues {
  title: string;
  category: OpportunityCategory;
  description: string;
  offeringsText: string;
  compensationMin: string;
  compensationMax: string;
  compensationUnit: string;
  serviceArea: string;
  state: string;
  district: string;
  block: string;
  village: string;
  pincode: string;
  capacityOrQuantity: string;
  seasonalAvailability: string;
  requiredSkillsText: string;
  requiredToolsText: string;
  minimumQualifications: string;
  languageRequirementsText: string;
  workingDeliveryConditions: string;
  contactMethod: string;
  contactNotes: string;
  rawInputText: string;
  aiAssisted: boolean;
  aiApprovedByProvider: boolean;
  photoUrls: string[];
}

export const EMPTY_LISTING_FORM: ListingFormInitialValues = {
  title: "",
  category: "agriculture_farm_products",
  description: "",
  offeringsText: "",
  compensationMin: "",
  compensationMax: "",
  compensationUnit: "",
  serviceArea: "",
  state: "",
  district: "",
  block: "",
  village: "",
  pincode: "",
  capacityOrQuantity: "",
  seasonalAvailability: "",
  requiredSkillsText: "",
  requiredToolsText: "",
  minimumQualifications: "",
  languageRequirementsText: "",
  workingDeliveryConditions: "",
  contactMethod: "platform_enquiry",
  contactNotes: "",
  rawInputText: "",
  aiAssisted: false,
  aiApprovedByProvider: false,
  photoUrls: [],
};

function splitCommaList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export type PhotoUploadStatus = "ready" | "uploading" | "uploaded" | "failed";

export interface PendingListingPhoto {
  id: string;
  file: File;
  previewUrl: string;
  originalBytes: number;
  finalBytes: number;
  wasCompressed: boolean;
  status: PhotoUploadStatus;
  errorMessage?: string | null;
}

interface ListingFormProps {
  initialValues: ListingFormInitialValues;
  submitLabel: string;
  allowSubmitForReview?: boolean;
  busy?: boolean;
  onSave: (payload: ListingCreatePayload, submitAfterSave: boolean) => Promise<void>;
  onUploadPhoto?: (
    file: File,
    meta?: ImageCompressionResult
  ) => Promise<void> | void;
  uploadingPhoto?: boolean;
  pendingPhotos?: PendingListingPhoto[];
  onRemovePendingPhoto?: (photoId: string) => void;
  onRetryPendingPhoto?: (photoId: string) => Promise<void> | void;
  onDeleteUploadedPhoto?: (photoUrl: string) => Promise<void> | void;
  listingId?: string;
  listingStatus?: string;
  listingArchived?: boolean;
  authToken?: string | null;
  photoError?: string | null;
  photoUploadStatus?: string | null;
  onDraftChange?: (formValues: ListingFormInitialValues) => void;
}

export function ListingForm({
  initialValues,
  submitLabel,
  allowSubmitForReview = true,
  busy = false,
  onSave,
  onUploadPhoto,
  uploadingPhoto = false,
  pendingPhotos = [],
  onRemovePendingPhoto,
  onRetryPendingPhoto,
  onDeleteUploadedPhoto,
  listingId,
  listingStatus,
  listingArchived = false,
  authToken = null,
  photoError = null,
  photoUploadStatus = null,
  onDraftChange,
}: ListingFormProps) {
  const { language, t } = useLanguage();
  const [form, setForm] = useState<ListingFormInitialValues>(initialValues);
  const [formError, setFormError] = useState<string | null>(null);
  const [localPhotoError, setLocalPhotoError] = useState<string | null>(null);
  const [compressingPhoto, setCompressingPhoto] = useState(false);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  const combinedPhotoError = localPhotoError || photoError;
  const totalPhotoCount = initialValues.photoUrls.length + pendingPhotos.length;

  const processSelectedFiles = async (fileList: FileList | null) => {
    if (!onUploadPhoto || !fileList || fileList.length === 0) return;
    setLocalPhotoError(null);
    for (const file of Array.from(fileList)) {
      if (!isSupportedImageType(file.type)) {
        setLocalPhotoError(t("form.photoErrType"));
        continue;
      }
      if (file.size === 0) {
        setLocalPhotoError(t("form.photoErrSize"));
        continue;
      }
      setCompressingPhoto(true);
      let processed: ImageCompressionResult;
      try {
        processed = await compressListingImage(file);
      } finally {
        setCompressingPhoto(false);
      }
      if (processed.finalBytes === 0 || processed.finalBytes > MAX_PHOTO_BYTES) {
        setLocalPhotoError(t("form.photoErrSize"));
        continue;
      }
      await onUploadPhoto(processed.file, processed);
    }
  };

  const handlePhotoDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingPhoto(false);
    if (uploadingPhoto || compressingPhoto) return;
    void processSelectedFiles(event.dataTransfer.files);
  };

  const updateField = <K extends keyof ListingFormInitialValues>(
    key: K,
    value: ListingFormInitialValues[K]
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      onDraftChange?.(next);
      return next;
    });
  };

  const selectedLanguages = splitCommaList(form.languageRequirementsText);

  const toggleLanguage = (langName: string) => {
    const exists = selectedLanguages.some(
      (item) => item.toLowerCase() === langName.toLowerCase()
    );
    const next = exists
      ? selectedLanguages.filter(
          (item) => item.toLowerCase() !== langName.toLowerCase()
        )
      : [...selectedLanguages, langName];
    updateField("languageRequirementsText", next.join(", "));
  };

  const buildPayload = (): ListingCreatePayload => ({
    title: form.title.trim(),
    category: form.category,
    description: form.description.trim(),
    raw_input_text: form.rawInputText.trim() || null,
    offerings: splitCommaList(form.offeringsText),
    compensation_min: form.compensationMin ? Number(form.compensationMin) : null,
    compensation_max: form.compensationMax ? Number(form.compensationMax) : null,
    compensation_unit: form.compensationUnit.trim() || null,
    service_area: form.serviceArea.trim() || null,
    location:
      form.state.trim() && form.district.trim()
        ? {
            state: form.state.trim(),
            district: form.district.trim(),
            block: form.block.trim() || null,
            village_or_panchayat: form.village.trim() || null,
            pincode: form.pincode.trim() || null,
          }
        : null,
    capacity_or_quantity: form.capacityOrQuantity.trim() || null,
    seasonal_availability: form.seasonalAvailability.trim() || null,
    required_skills: splitCommaList(form.requiredSkillsText),
    required_tools_assets: splitCommaList(form.requiredToolsText),
    minimum_qualifications: form.minimumQualifications.trim() || null,
    language_requirements: splitCommaList(form.languageRequirementsText),
    working_delivery_conditions: form.workingDeliveryConditions.trim() || null,
    enquiry_preferences: {
      preferred_channel: form.contactMethod,
      notes: form.contactNotes.trim() || null,
    },
    photo_urls: initialValues.photoUrls,
    ai_assisted: form.aiAssisted,
    ai_approved_by_provider: form.aiApprovedByProvider,
  });

  const handleSubmit = async (
    event: FormEvent,
    submitAfterSave: boolean
  ): Promise<void> => {
    event.preventDefault();
    setFormError(null);

    if (form.title.trim().length < 3) {
      setFormError(t("form.errTitleMin"));
      return;
    }
    if (form.description.trim().length < 10) {
      setFormError(t("form.errDescMin"));
      return;
    }
    if (
      submitAfterSave &&
      form.aiAssisted &&
      !form.aiApprovedByProvider
    ) {
      setFormError(t("form.errAiApproval"));
      return;
    }

    try {
      await onSave(buildPayload(), submitAfterSave);
    } catch (err) {
      setFormError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not save listing.")
      );
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e, false)}
      className="space-y-6"
    >
      {formError && (
        <div
          id="listing-form-error"
          role="alert"
          aria-live="assertive"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {formError}
        </div>
      )}

      {/* Section 1: Basic Details */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-bold text-forest-950">
          {t("form.sec1")}
        </h2>
        <p id="listing-sec1-hint" className="mt-1 text-xs text-forest-600">
          {t("form.sec1Hint")}
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="listing-title"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.titleLabel")}
            </label>
            <input
              id="listing-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder={t("form.titlePlaceholder")}
              aria-invalid={Boolean(formError && form.title.trim().length < 3)}
              aria-describedby={
                formError ? "listing-sec1-hint listing-form-error" : "listing-sec1-hint"
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="listing-category"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.categoryLabel")}
            </label>
            <select
              id="listing-category"
              value={form.category}
              onChange={(e) =>
                updateField("category", e.target.value as OpportunityCategory)
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            >
              {OPPORTUNITY_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {getLocalizedCategoryLabel(language, cat.value, cat.label)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="listing-offerings"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.offeringsLabel")}
            </label>
            <input
              id="listing-offerings"
              type="text"
              value={form.offeringsText}
              onChange={(e) => updateField("offeringsText", e.target.value)}
              placeholder={t("form.offeringsPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="listing-description"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.descLabel")}
            </label>
            <textarea
              id="listing-description"
              rows={4}
              required
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder={t("form.descPlaceholder")}
              aria-invalid={Boolean(formError && form.description.trim().length < 10)}
              aria-describedby={
                formError ? "listing-sec1-hint listing-form-error" : "listing-sec1-hint"
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Pricing, Capacity & Seasonality */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-bold text-forest-950">
          {t("form.sec2")}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="comp-min"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.minPriceLabel")}
            </label>
            <input
              id="comp-min"
              type="number"
              min="0"
              step="any"
              value={form.compensationMin}
              onChange={(e) => updateField("compensationMin", e.target.value)}
              placeholder="e.g., 8500"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="comp-max"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.maxPriceLabel")}
            </label>
            <input
              id="comp-max"
              type="number"
              min="0"
              step="any"
              value={form.compensationMax}
              onChange={(e) => updateField("compensationMax", e.target.value)}
              placeholder="e.g., 12000"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="comp-unit"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.unitLabel")}
            </label>
            <input
              id="comp-unit"
              type="text"
              value={form.compensationUnit}
              onChange={(e) => updateField("compensationUnit", e.target.value)}
              placeholder={t("form.unitPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="capacity"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.capacityLabel")}
            </label>
            <input
              id="capacity"
              type="text"
              value={form.capacityOrQuantity}
              onChange={(e) => updateField("capacityOrQuantity", e.target.value)}
              placeholder={t("form.capacityPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="seasonal"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.seasonalLabel")}
            </label>
            <input
              id="seasonal"
              type="text"
              value={form.seasonalAvailability}
              onChange={(e) => updateField("seasonalAvailability", e.target.value)}
              placeholder={t("form.seasonalPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 3: Location & Service Area */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-bold text-forest-950">
          {t("form.sec3")}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label
              htmlFor="service-area"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.serviceAreaLabel")}
            </label>
            <input
              id="service-area"
              type="text"
              value={form.serviceArea}
              onChange={(e) => updateField("serviceArea", e.target.value)}
              placeholder={t("form.serviceAreaPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="loc-state" className="block text-sm font-medium text-forest-900">
              {t("form.stateLabel")}
            </label>
            <input
              id="loc-state"
              type="text"
              value={form.state}
              onChange={(e) => updateField("state", e.target.value)}
              placeholder="e.g., Madhya Pradesh"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="loc-district" className="block text-sm font-medium text-forest-900">
              {t("form.districtLabel")}
            </label>
            <input
              id="loc-district"
              type="text"
              value={form.district}
              onChange={(e) => updateField("district", e.target.value)}
              placeholder="e.g., Sehore"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="loc-block" className="block text-sm font-medium text-forest-900">
              {t("form.blockLabel")}
            </label>
            <input
              id="loc-block"
              type="text"
              value={form.block}
              onChange={(e) => updateField("block", e.target.value)}
              placeholder="e.g., Ichhawar"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="loc-village" className="block text-sm font-medium text-forest-900">
              {t("form.villageLabel")}
            </label>
            <input
              id="loc-village"
              type="text"
              value={form.village}
              onChange={(e) => updateField("village", e.target.value)}
              placeholder="e.g., Brijishnagar"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="loc-pincode" className="block text-sm font-medium text-forest-900">
              {t("form.pincodeLabel")}
            </label>
            <input
              id="loc-pincode"
              type="text"
              value={form.pincode}
              onChange={(e) => updateField("pincode", e.target.value)}
              placeholder="e.g., 466115"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 4: Skills, Equipment, Qualifications & Conditions */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-bold text-forest-950">
          {t("form.sec4")}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="req-skills" className="block text-sm font-medium text-forest-900">
              {t("form.skillsLabel")}
            </label>
            <input
              id="req-skills"
              type="text"
              value={form.requiredSkillsText}
              onChange={(e) => updateField("requiredSkillsText", e.target.value)}
              placeholder={t("form.skillsPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="req-tools" className="block text-sm font-medium text-forest-900">
              {t("form.toolsLabel")}
            </label>
            <input
              id="req-tools"
              type="text"
              value={form.requiredToolsText}
              onChange={(e) => updateField("requiredToolsText", e.target.value)}
              placeholder={t("form.toolsPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="min-qual" className="block text-sm font-medium text-forest-900">
              {t("form.minQualLabel")}
            </label>
            <input
              id="min-qual"
              type="text"
              value={form.minimumQualifications}
              onChange={(e) => updateField("minimumQualifications", e.target.value)}
              placeholder={t("form.minQualPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="lang-req" className="block text-sm font-medium text-forest-900">
              {t("form.langReqLabel")}
            </label>
            <input
              id="lang-req"
              type="text"
              value={form.languageRequirementsText}
              onChange={(e) => updateField("languageRequirementsText", e.target.value)}
              placeholder={t("form.langReqPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
            {selectedLanguages.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Selected languages">
                {selectedLanguages.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    aria-label={`Remove ${lang}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                  >
                    <span>{lang}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-forest-600">{t("form.quickAddLang")}</span>
              {Object.values(LANGUAGE_NAMES_BY_CODE)
                .filter(
                  (name) =>
                    !selectedLanguages.some(
                      (sel) => sel.toLowerCase() === name.toLowerCase()
                    )
                )
                .map((langName) => (
                  <button
                    key={langName}
                    type="button"
                    onClick={() => toggleLanguage(langName)}
                    aria-label={`Add ${langName}`}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs text-forest-800 hover:bg-ivory-200"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    {langName}
                  </button>
                ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="conditions" className="block text-sm font-medium text-forest-900">
              {t("form.conditionsLabel")}
            </label>
            <textarea
              id="conditions"
              rows={2}
              value={form.workingDeliveryConditions}
              onChange={(e) => updateField("workingDeliveryConditions", e.target.value)}
              placeholder={t("form.conditionsPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 5: Contact Preferences & Supporting Photos */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-bold text-forest-950">
          {t("form.sec5")}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-method" className="block text-sm font-medium text-forest-900">
              {t("form.contactMethodLabel")}
            </label>
            <select
              id="contact-method"
              value={form.contactMethod}
              onChange={(e) => updateField("contactMethod", e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            >
              <option value="platform_enquiry">{t("form.contactPlatform")}</option>
              <option value="phone">{t("form.contactPhone")}</option>
              <option value="whatsapp">{t("form.contactWhatsapp")}</option>
              <option value="in_person">{t("form.contactInPerson")}</option>
            </select>
          </div>
          <div>
            <label htmlFor="contact-notes" className="block text-sm font-medium text-forest-900">
              {t("form.contactNotesLabel")}
            </label>
            <input
              id="contact-notes"
              type="text"
              value={form.contactNotes}
              onChange={(e) => updateField("contactNotes", e.target.value)}
              placeholder={t("form.contactNotesPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          {onUploadPhoto && (
            <div className="sm:col-span-2 space-y-3">
              <p
                id="listing-photos-heading"
                className="block text-sm font-medium text-forest-900"
              >
                {t("form.photosLabel")}
              </p>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!uploadingPhoto) setIsDraggingPhoto(true);
                }}
                onDragLeave={() => setIsDraggingPhoto(false)}
                onDrop={handlePhotoDrop}
                className={`rounded-2xl border-2 border-dashed p-4 sm:p-5 transition-colors ${
                  isDraggingPhoto
                    ? "border-emerald-700 bg-emerald-50/70"
                    : "border-emerald-600/40 bg-ivory-50/80"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="listing-photo-upload"
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-forest-900 bg-white px-4 py-2.5 text-xs font-semibold text-forest-950 shadow-sm hover:bg-emerald-50 transition-colors focus-within:outline focus-within:outline-[3px] focus-within:outline-saffron-600 focus-within:outline-offset-2"
                    >
                      <ImagePlus className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>
                        {compressingPhoto
                          ? t("form.compressingPhoto")
                          : uploadingPhoto
                          ? t("form.uploadingPhoto")
                          : t("form.uploadPhotoBtn")}
                      </span>
                      <input
                        id="listing-photo-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        aria-invalid={Boolean(combinedPhotoError)}
                        aria-describedby={
                          combinedPhotoError
                            ? "listing-photos-hint listing-photos-status listing-photos-error"
                            : "listing-photos-hint listing-photos-status"
                        }
                        className="sr-only"
                        disabled={uploadingPhoto || compressingPhoto}
                        onChange={(e) => {
                          void processSelectedFiles(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    <span
                      id="listing-photos-status"
                      role="status"
                      aria-live="polite"
                      className="text-xs font-medium text-forest-700"
                    >
                      {compressingPhoto
                        ? t("form.compressingPhoto")
                        : photoUploadStatus
                        ? photoUploadStatus
                        : `${totalPhotoCount} ${t("form.photosAttached")}`}
                    </span>
                  </div>

                  <p id="listing-photos-hint" className="text-xs text-forest-600">
                    {t("form.photoDropHint")}
                  </p>
                </div>

                {combinedPhotoError && (
                  <div
                    id="listing-photos-error"
                    role="alert"
                    aria-live="assertive"
                    className="mt-3 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-xs text-red-800"
                  >
                    {combinedPhotoError}
                  </div>
                )}

                {totalPhotoCount > 0 && (
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {initialValues.photoUrls.map((url, index) => (
                      <li
                        key={`${url}-${index}`}
                        className="overflow-hidden rounded-xl border border-ivory-300 bg-white"
                      >
                        {listingId && authToken ? (
                          <ListingPhoto
                            photoUrl={url}
                            listingId={listingId}
                            alt={form.title || `${t("form.photosLabel")} ${index + 1}`}
                            isPublic={listingStatus === "verified" && !listingArchived}
                            authScope="provider"
                            token={authToken}
                            className="h-28 w-full object-cover"
                          />
                        ) : (
                          <img
                            src={url}
                            alt={form.title || `${t("form.photosLabel")} ${index + 1}`}
                            className="h-28 w-full object-cover"
                          />
                        )}
                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] font-medium text-emerald-800">
                          <span>{t("form.photoStatusUploaded")}</span>
                          {onDeleteUploadedPhoto && (
                            <button
                              type="button"
                              disabled={uploadingPhoto}
                              onClick={() => void onDeleteUploadedPhoto(url)}
                              aria-label={`${t("form.removePhotoBtn")} ${index + 1}`}
                              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-red-700 hover:bg-red-50 disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                    {pendingPhotos.map((item) => {
                      const statusLabel =
                        item.status === "uploading"
                          ? t("form.photoStatusUploading")
                          : item.status === "uploaded"
                          ? t("form.photoStatusUploaded")
                          : item.status === "failed"
                          ? t("form.photoStatusFailed")
                          : t("form.photoStatusReady");
                      const statusTone =
                        item.status === "failed"
                          ? "text-red-700"
                          : item.status === "uploaded"
                          ? "text-emerald-800"
                          : "text-forest-700";

                      return (
                        <li
                          key={item.id}
                          className={`flex flex-col overflow-hidden rounded-xl border bg-white ${
                            item.status === "failed"
                              ? "border-red-300"
                              : "border-emerald-600/30"
                          }`}
                        >
                          {item.previewUrl ? (
                            <img
                              src={item.previewUrl}
                              alt={item.file.name}
                              className="h-28 w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-28 items-center justify-center bg-ivory-100 text-forest-700">
                              <ImagePlus className="h-6 w-6 text-emerald-700" aria-hidden="true" />
                            </div>
                          )}
                          <div className="flex flex-1 flex-col justify-between gap-2 p-2.5 text-xs text-forest-800">
                            <div className="min-w-0 space-y-0.5">
                              <p className="truncate font-semibold" title={item.file.name}>
                                {item.file.name}
                              </p>
                              <p className="text-[11px] text-forest-600">
                                {item.wasCompressed
                                  ? `${formatFileSize(item.originalBytes)} → ${formatFileSize(
                                      item.finalBytes
                                    )}`
                                  : formatFileSize(item.finalBytes)}
                              </p>
                              <p className={`text-[11px] font-semibold ${statusTone}`}>
                                {statusLabel}
                              </p>
                              {item.errorMessage && (
                                <p className="text-[11px] text-red-700">{item.errorMessage}</p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {item.status === "failed" && onRetryPendingPhoto && (
                                <button
                                  type="button"
                                  disabled={uploadingPhoto}
                                  onClick={() => void onRetryPendingPhoto(item.id)}
                                  className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-forest-900 bg-ivory-50 px-2.5 py-1.5 text-[11px] font-semibold text-forest-950 hover:bg-ivory-200 disabled:opacity-50"
                                >
                                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                                  {t("form.retryPhotoBtn")}
                                </button>
                              )}
                              {onRemovePendingPhoto && item.status !== "uploaded" && (
                                <button
                                  type="button"
                                  disabled={item.status === "uploading"}
                                  onClick={() => onRemovePendingPhoto(item.id)}
                                  aria-label={`${t("form.removePhotoBtn")} ${item.file.name}`}
                                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-red-700 hover:bg-red-50 disabled:opacity-50"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {form.aiAssisted && (
        <section className="rounded-2xl border border-saffron-400/60 bg-saffron-50 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-saffron-700" aria-hidden="true" />
            <div className="flex-1">
              <h3 className="text-sm font-bold text-forest-950">
                {t("form.aiApprovalTitle")}
              </h3>
              <p id="listing-ai-approval-desc" className="mt-1 text-xs text-forest-700">
                {t("form.aiApprovalDesc")}
              </p>
              <label className="mt-3 flex min-h-[44px] items-center gap-2.5 text-sm font-medium text-forest-950 cursor-pointer">
                <input
                  id="listing-ai-approval"
                  type="checkbox"
                  checked={form.aiApprovedByProvider}
                  onChange={(e) =>
                    updateField("aiApprovedByProvider", e.target.checked)
                  }
                  aria-invalid={Boolean(
                    formError && form.aiAssisted && !form.aiApprovedByProvider
                  )}
                  aria-describedby={
                    formError
                      ? "listing-ai-approval-desc listing-form-error"
                      : "listing-ai-approval-desc"
                  }
                  className="h-5 w-5 rounded border-forest-400 text-emerald-700 focus:ring-emerald-600"
                />
                {t("form.aiApprovalCheck")}
              </label>
            </div>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-forest-900 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 hover:bg-ivory-100 disabled:opacity-50 transition-colors"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {submitLabel}
        </button>

        {allowSubmitForReview && (
          <button
            type="button"
            disabled={busy}
            onClick={(e) => void handleSubmit(e, true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {t("form.saveSubmitBtn")}
          </button>
        )}
      </div>
    </form>
  );
}
