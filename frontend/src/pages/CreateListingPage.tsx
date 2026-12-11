import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Sparkles,
} from "lucide-react";
import {
  EMPTY_LISTING_FORM,
  ListingForm,
  type ListingFormInitialValues,
  type PendingListingPhoto,
} from "../components/ListingForm";
import {
  CATEGORY_LABELS,
  PREFERRED_LANGUAGES,
  resolveLanguageName,
} from "../constants/providerOptions";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  getLocalizedCategoryLabel,
  localizeApiError,
  localizeBackendNotice,
} from "../i18n/translations";
import {
  ApiRequestError,
  createProviderListing,
  fetchProviderProfile,
  runAiListingAssist,
  submitProviderListing,
  updateProviderListing,
  uploadListingPhoto,
} from "../services/api";
import {
  createSafePreviewUrl,
  revokeSafePreviewUrl,
  type ImageCompressionResult,
} from "../utils/imageCompression";
import type { AIAssistResponse, ListingCreatePayload } from "../types/api";

const LISTING_DRAFT_STORAGE_KEY = "janapada_listing_draft_v1";

function loadSavedListingDraft(): ListingFormInitialValues | null {
  try {
    const raw = window.localStorage.getItem(LISTING_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ListingFormInitialValues>;
    if (!parsed || typeof parsed !== "object") return null;
    if (!parsed.title?.trim() && !parsed.description?.trim()) return null;
    return { ...EMPTY_LISTING_FORM, ...parsed, photoUrls: [] };
  } catch {
    return null;
  }
}

const CLARIFICATION_LABEL_KEYS: Record<string, string> = {
  category: "discover.category",
  price_or_income: "preview.priceLabel",
  location_service_area: "form.serviceAreaLabel",
  capacity_or_quantity: "preview.capacityLabel",
  seasonal_availability: "preview.seasonalLabel",
  language_requirements: "form.langReqLabel",
  contact_preferences: "form.contactMethodLabel",
};

export function CreateListingPage() {
  const { token, user } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "ai" ? "ai" : "structured";

  const [mode, setMode] = useState<"structured" | "ai">(initialMode);
  const [profileMissing, setProfileMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  const initialUserLangCode = user?.preferred_language?.trim() ?? "";
  const [providerDefaultLang, setProviderDefaultLang] = useState<string>(() =>
    resolveLanguageName(initialUserLangCode)
  );

  // Structured form seed (can be prefilled from profile or AI assistant)
  const [formSeed, setFormSeed] = useState<ListingFormInitialValues>(() => {
    const savedDraft = loadSavedListingDraft();
    if (savedDraft) {
      return savedDraft;
    }
    return {
      ...EMPTY_LISTING_FORM,
      languageRequirementsText: resolveLanguageName(initialUserLangCode),
    };
  });
  const [hasRestoredDraft, setHasRestoredDraft] = useState<boolean>(
    () => loadSavedListingDraft() !== null
  );
  const [formKey, setFormKey] = useState(0);

  // AI-assisted state
  const [rawText, setRawText] = useState("");
  const [sourceLang, setSourceLang] = useState(initialUserLangCode);
  const [district, setDistrict] = useState("");
  const [block, setBlock] = useState("");
  const [village, setVillage] = useState("");
  const [clarifications, setClarifications] = useState<Record<string, string>>({});
  const [aiResult, setAiResult] = useState<AIAssistResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [pendingPhotos, setPendingPhotos] = useState<PendingListingPhoto[]>([]);
  const [photoUploadError, setPhotoUploadError] = useState<string | null>(null);
  const [photoUploadStatus, setPhotoUploadStatus] = useState<string | null>(null);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const pendingPhotosRef = useRef<PendingListingPhoto[]>([]);
  const createdListingIdRef = useRef<string | null>(null);
  const uploadedPhotoUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    pendingPhotosRef.current = pendingPhotos;
  }, [pendingPhotos]);

  useEffect(() => {
    return () => {
      for (const item of pendingPhotosRef.current) {
        revokeSafePreviewUrl(item.previewUrl);
      }
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    async function loadProfileDefaults() {
      try {
        const profile = await fetchProviderProfile(token!);
        if (cancelled) return;
        const effectiveLangCode =
          profile.preferred_language?.trim() ||
          user?.preferred_language?.trim() ||
          "";
        const resolvedLangName = resolveLanguageName(effectiveLangCode);
        setProviderDefaultLang(resolvedLangName);
        setSourceLang(effectiveLangCode);
        setDistrict(profile.location?.district ?? "");
        setBlock(profile.location?.block ?? "");
        setVillage(profile.location?.village_or_panchayat ?? "");
        setFormSeed((prev) => ({
          ...prev,
          state: profile.location?.state ?? "",
          district: profile.location?.district ?? "",
          block: profile.location?.block ?? "",
          village: profile.location?.village_or_panchayat ?? "",
          pincode: profile.location?.pincode ?? "",
          serviceArea: profile.service_area_description ?? "",
          languageRequirementsText: prev.aiAssisted
            ? prev.languageRequirementsText
            : resolvedLangName,
        }));
        setFormKey((k) => k + 1);
      } catch {
        if (!cancelled) {
          setProfileMissing(true);
          const fallbackCode = user?.preferred_language?.trim() ?? "";
          const resolvedFallback = resolveLanguageName(fallbackCode);
          setProviderDefaultLang(resolvedFallback);
          setSourceLang(fallbackCode);
          setFormSeed((prev) => ({
            ...prev,
            languageRequirementsText: prev.aiAssisted
              ? prev.languageRequirementsText
              : resolvedFallback,
          }));
          setFormKey((k) => k + 1);
        }
      }
    }
    void loadProfileDefaults();
    return () => {
      cancelled = true;
    };
  }, [token, user?.preferred_language]);

  const handleRunAiExtract = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!token) return;
    setAiError(null);
    if (rawText.trim().length < 10) {
      setAiError(t("form.errDescMin"));
      return;
    }
    setAiLoading(true);
    try {
      const response = await runAiListingAssist(token, {
        raw_text: rawText.trim(),
        source_language: sourceLang,
        district: district.trim() || null,
        block: block.trim() || null,
        village: village.trim() || null,
        clarifications,
      });
      setAiResult(response);
    } catch (err) {
      setAiError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Extraction failed.")
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAiToForm = () => {
    if (!aiResult) return;
    const extractedLanguages = aiResult.language_requirements
      .map((lang) => lang.trim())
      .filter(Boolean);
    setFormSeed((prev) => ({
      ...prev,
      title: aiResult.title,
      category: aiResult.category,
      description: aiResult.generated_description,
      offeringsText: aiResult.offerings.join(", "),
      compensationMin:
        aiResult.compensation_min !== null ? String(aiResult.compensation_min) : "",
      compensationMax:
        aiResult.compensation_max !== null ? String(aiResult.compensation_max) : "",
      compensationUnit: aiResult.compensation_unit ?? "",
      serviceArea: aiResult.location_service_area ?? prev.serviceArea,
      capacityOrQuantity: aiResult.capacity_or_quantity ?? "",
      seasonalAvailability: aiResult.seasonal_availability ?? "",
      requiredSkillsText: aiResult.required_skills.join(", "),
      requiredToolsText: aiResult.required_tools_assets.join(", "),
      minimumQualifications: aiResult.minimum_qualifications ?? "",
      languageRequirementsText:
        extractedLanguages.length > 0
          ? extractedLanguages.join(", ")
          : providerDefaultLang,
      contactNotes: aiResult.contact_preferences ?? "",
      rawInputText: aiResult.original_text,
      aiAssisted: true,
      aiApprovedByProvider: false,
    }));
    setFormKey((k) => k + 1);
    setMode("structured");
  };

  const handleAddPendingPhoto = (file: File, meta?: ImageCompressionResult) => {
    setPhotoUploadError(null);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const previewUrl = createSafePreviewUrl(file);
    setPendingPhotos((prev) => [
      ...prev,
      {
        id,
        file,
        previewUrl,
        originalBytes: meta?.originalBytes ?? file.size,
        finalBytes: meta?.finalBytes ?? file.size,
        wasCompressed: Boolean(meta?.wasCompressed),
        status: "ready",
        errorMessage: null,
      },
    ]);
  };

  const handleRemovePendingPhoto = (photoId: string) => {
    setPendingPhotos((prev) => {
      const target = prev.find((item) => item.id === photoId);
      if (target) {
        revokeSafePreviewUrl(target.previewUrl);
      }
      return prev.filter((item) => item.id !== photoId);
    });
  };

  const uploadSinglePendingPhoto = async (
    listingId: string,
    photoId: string,
    file: File
  ): Promise<boolean> => {
    if (!token) return false;
    setPendingPhotos((prev) =>
      prev.map((item) =>
        item.id === photoId
          ? { ...item, status: "uploading", errorMessage: null }
          : item
      )
    );
    try {
      const updated = await uploadListingPhoto(token, listingId, file);
      uploadedPhotoUrlsRef.current = updated.photo_urls ?? uploadedPhotoUrlsRef.current;
      setPendingPhotos((prev) =>
        prev.map((item) =>
          item.id === photoId
            ? { ...item, status: "uploaded", errorMessage: null }
            : item
        )
      );
      return true;
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : t("form.photoStatusFailed");
      setPendingPhotos((prev) =>
        prev.map((item) =>
          item.id === photoId
            ? { ...item, status: "failed", errorMessage: msg }
            : item
        )
      );
      setPhotoUploadError(t("form.photoRetryHint"));
      return false;
    }
  };

  const handleRetryPendingPhoto = async (photoId: string) => {
    const target = pendingPhotosRef.current.find((item) => item.id === photoId);
    if (!target || !token) return;
    if (!createdListingIdRef.current) {
      // Listing hasn't been saved yet; reset failed marker back to ready.
      setPhotoUploadError(null);
      setPendingPhotos((prev) =>
        prev.map((item) =>
          item.id === photoId ? { ...item, status: "ready", errorMessage: null } : item
        )
      );
      return;
    }
    setUploadingPhotos(true);
    setPhotoUploadError(null);
    setPhotoUploadStatus(
      t("form.photoUploadStepStatus", { current: 1, total: 1 })
    );
    try {
      await uploadSinglePendingPhoto(createdListingIdRef.current, target.id, target.file);
    } finally {
      setUploadingPhotos(false);
      setPhotoUploadStatus(null);
    }
  };

  const handleSaveListing = async (
    payload: ListingCreatePayload,
    submitAfterSave: boolean
  ) => {
    if (!token) return;
    setBusy(true);
    setPhotoUploadError(null);
    try {
      const effectivePayload: ListingCreatePayload = {
        ...payload,
        photo_urls:
          uploadedPhotoUrlsRef.current.length > 0
            ? uploadedPhotoUrlsRef.current
            : payload.photo_urls,
      };
      const saved = createdListingIdRef.current
        ? await updateProviderListing(token, createdListingIdRef.current, effectivePayload)
        : await createProviderListing(token, effectivePayload);
      createdListingIdRef.current = saved.id;
      uploadedPhotoUrlsRef.current = saved.photo_urls ?? uploadedPhotoUrlsRef.current;

      // Upload staged photos via the existing photo endpoint once listing ID exists
      const toUpload = pendingPhotosRef.current.filter(
        (item) => item.status !== "uploaded"
      );
      let hadUploadFailure = false;
      if (toUpload.length > 0) {
        setUploadingPhotos(true);
        for (let i = 0; i < toUpload.length; i += 1) {
          setPhotoUploadStatus(
            t("form.photoUploadStepStatus", {
              current: i + 1,
              total: toUpload.length,
            })
          );
          const ok = await uploadSinglePendingPhoto(
            saved.id,
            toUpload[i].id,
            toUpload[i].file
          );
          if (!ok) {
            hadUploadFailure = true;
          }
        }
        setUploadingPhotos(false);
        setPhotoUploadStatus(null);
      }

      if (hadUploadFailure) {
        throw new Error(t("form.photoRetryHint"));
      }

      for (const item of pendingPhotosRef.current) {
        revokeSafePreviewUrl(item.previewUrl);
      }
      setPendingPhotos([]);

      if (submitAfterSave) {
        await submitProviderListing(token, saved.id);
      }
      try {
        window.localStorage.removeItem(LISTING_DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage errors cleanly
      }
      setHasRestoredDraft(false);
      navigate(`/provider/listings/${saved.id}/preview`);
    } finally {
      setUploadingPhotos(false);
      setPhotoUploadStatus(null);
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {t("listings.eyebrow")}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-forest-950">
          {t("listings.createTitle")}
        </h1>
        <p className="mt-1 text-sm text-forest-700">
          {t("listings.aiStep1Desc")}
        </p>
      </div>

      {profileMissing && (
        <div className="rounded-xl border border-saffron-400 bg-saffron-50 px-4 py-3 text-sm text-forest-900">
          {t("create.profileMissingPrefix")}{" "}
          <button
            type="button"
            onClick={() => navigate("/provider/profile")}
            className="font-semibold underline"
          >
            {t("create.profileLinkText")}
          </button>{" "}
          {t("create.profileMissingSuffix")}
        </div>
      )}

      {/* Mode Switcher */}
      <div className="grid max-w-md grid-cols-2 rounded-xl border border-ivory-300 bg-white p-1 shadow-soft">
        <button
          type="button"
          aria-pressed={mode === "structured"}
          onClick={() => setMode("structured")}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
            mode === "structured"
              ? "bg-forest-900 text-white"
              : "text-forest-800 hover:bg-ivory-100"
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          {t("listings.modeStructured")}
        </button>
        <button
          type="button"
          aria-pressed={mode === "ai"}
          onClick={() => setMode("ai")}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
            mode === "ai"
              ? "bg-forest-900 text-white"
              : "text-forest-800 hover:bg-ivory-100"
          }`}
        >
          <Sparkles className="h-4 w-4 text-saffron-400" aria-hidden="true" />
          {t("listings.modeAi")}
        </button>
      </div>

      {mode === "ai" ? (
        <div className="space-y-6">
          <form
            onSubmit={(e) => void handleRunAiExtract(e)}
            className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-forest-950">
                  {t("listings.aiStep1Title")}
                </h2>
                <p id="ai-step1-desc" className="mt-1 text-xs text-forest-700">
                  {t("listings.aiStep1Desc")}
                </p>
              </div>
            </div>

            {aiError && (
              <div
                id="ai-extract-error"
                role="alert"
                aria-live="assertive"
                className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {aiError}
              </div>
            )}

            <div>
              <label
                htmlFor="ai-raw-text"
                className="block text-sm font-medium text-forest-900"
              >
                {t("listings.aiDescriptionLabel")}
              </label>
              <textarea
                id="ai-raw-text"
                rows={4}
                required
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                aria-invalid={Boolean(aiError && rawText.trim().length < 10)}
                aria-describedby={
                  aiError ? "ai-step1-desc ai-extract-error" : "ai-step1-desc"
                }
                placeholder="Example: We run a women's dairy group in Ichhawar block offering fresh cow milk 30 litres/day at ₹65/litre year-round. Hindi communication preferred via WhatsApp."
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label htmlFor="ai-lang" className="block text-xs font-medium text-forest-800">
                  {t("listings.aiInputLang")}
                </label>
                <select
                  id="ai-lang"
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950"
                >
                  <option value="">{t("create.aiNotSpecifiedOpt")}</option>
                  {PREFERRED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ai-district" className="block text-xs font-medium text-forest-800">
                  {t("form.districtLabel")}
                </label>
                <input
                  id="ai-district"
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950"
                />
              </div>
              <div>
                <label htmlFor="ai-block" className="block text-xs font-medium text-forest-800">
                  {t("form.blockLabel")}
                </label>
                <input
                  id="ai-block"
                  type="text"
                  value={block}
                  onChange={(e) => setBlock(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950"
                />
              </div>
              <div>
                <label htmlFor="ai-village" className="block text-xs font-medium text-forest-800">
                  {t("form.villageLabel")}
                </label>
                <input
                  id="ai-village"
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={aiLoading}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-950 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4 text-saffron-400" aria-hidden="true" />
                {aiLoading ? t("listings.aiExtractingBtn") : t("listings.aiExtractBtn")}
              </button>
            </div>
          </form>

          {aiResult && (
            <div className="space-y-6">
              {/* Transparent Engine Notice */}
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
              >
                <span className="font-semibold">
                  Mode: {aiResult.engine_mode} ({aiResult.extractor_version}) &bull;{" "}
                </span>
                {localizeBackendNotice(language, aiResult.notice)}
              </div>

              {/* Missing Fields & Clarifications */}
              {aiResult.missing_fields.length > 0 && (
                <section className="rounded-2xl border border-saffron-400/70 bg-saffron-50 p-6 space-y-4">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-saffron-700" aria-hidden="true" />
                    <div>
                      <h3 className="text-sm font-bold text-forest-950">
                        {t("listings.aiStep2Title")}
                      </h3>
                      <p className="mt-0.5 text-xs text-forest-700">
                        {t("create.aiClarifyHint")}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {aiResult.missing_fields.map((fieldKey, idx) => (
                      <div
                        key={fieldKey}
                        className="rounded-xl border border-saffron-400/40 bg-white p-3.5"
                      >
                        <label
                          htmlFor={`clarify-${fieldKey}`}
                          className="block text-xs font-semibold text-forest-900"
                        >
                          {CLARIFICATION_LABEL_KEYS[fieldKey]
                            ? t(CLARIFICATION_LABEL_KEYS[fieldKey])
                            : fieldKey}
                        </label>
                        {aiResult.clarifying_questions[idx] && (
                          <p
                            id={`clarify-help-${fieldKey}`}
                            className="mt-1 text-[11px] text-forest-600"
                          >
                            {aiResult.clarifying_questions[idx]}
                          </p>
                        )}
                        <input
                          id={`clarify-${fieldKey}`}
                          type="text"
                          value={clarifications[fieldKey] ?? ""}
                          onChange={(e) =>
                            setClarifications((prev) => ({
                              ...prev,
                              [fieldKey]: e.target.value,
                            }))
                          }
                          aria-describedby={
                            aiResult.clarifying_questions[idx]
                              ? `clarify-help-${fieldKey}`
                              : undefined
                          }
                          placeholder={t("create.aiClarifyPlaceholder")}
                          className="mt-2 w-full rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => void handleRunAiExtract()}
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-forest-900 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-100"
                    >
                      {t("create.aiApplyClarifyBtn")}
                    </button>
                  </div>
                </section>
              )}

              {/* Provider Review Comparison */}
              <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-4">
                <h3 className="text-base font-bold text-forest-950">
                  {t("listings.aiStep3Title")}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4">
                    <p className="text-xs font-semibold text-forest-600">
                      {t("listings.aiOriginalWording")}
                    </p>
                    <p className="mt-2 text-sm text-forest-900 whitespace-pre-line">
                      {aiResult.original_text}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-600/20 bg-emerald-50/40 p-4">
                    <p className="text-xs font-semibold text-emerald-800">
                      {t("listings.aiGeneratedDesc")}
                    </p>
                    <p className="mt-2 text-sm text-forest-950 whitespace-pre-line">
                      {aiResult.generated_description}
                    </p>
                  </div>
                </div>

                <dl className="grid gap-3 text-xs sm:grid-cols-4">
                  <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
                    <dt className="text-forest-600">Title</dt>
                    <dd className="mt-1 font-semibold text-forest-950">{aiResult.title}</dd>
                  </div>
                  <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
                    <dt className="text-forest-600">{t("discover.category")}</dt>
                    <dd className="mt-1 font-semibold text-forest-950">
                      {getLocalizedCategoryLabel(
                        language,
                        aiResult.category,
                        CATEGORY_LABELS[aiResult.category] ?? aiResult.category
                      )}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
                    <dt className="text-forest-600">{t("detail.priceRate")}</dt>
                    <dd className="mt-1 font-semibold text-forest-950">
                      {aiResult.compensation_min !== null
                        ? `₹${aiResult.compensation_min}${
                            aiResult.compensation_max !== null
                              ? `–₹${aiResult.compensation_max}`
                              : ""
                          } ${aiResult.compensation_unit ?? ""}`
                        : t("create.aiNotInvented")}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
                    <dt className="text-forest-600">{t("listings.aiExtractedLangs")}</dt>
                    <dd className="mt-1 font-semibold text-forest-950">
                      {aiResult.language_requirements.length > 0
                        ? aiResult.language_requirements.join(", ")
                        : t("listings.aiNotStated")}
                    </dd>
                    {aiResult.language_requirements.length === 0 && (
                      <p className="mt-1 text-[11px] font-normal text-forest-600">
                        {providerDefaultLang
                          ? t("create.aiProfileLangHint", { lang: providerDefaultLang })
                          : t("create.aiNoProfileLangHint")}
                      </p>
                    )}
                  </div>
                </dl>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleApplyAiToForm}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {t("listings.aiContinueBtn")}
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {hasRestoredDraft && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
            >
              <span>{t("create.draftRestoredNotice")}</span>
              <button
                type="button"
                onClick={() => {
                  try {
                    window.localStorage.removeItem(LISTING_DRAFT_STORAGE_KEY);
                  } catch {
                    // Ignore storage errors cleanly
                  }
                  setHasRestoredDraft(false);
                  setFormSeed({
                    ...EMPTY_LISTING_FORM,
                    languageRequirementsText: providerDefaultLang,
                  });
                  setFormKey((k) => k + 1);
                }}
                className="font-semibold underline hover:text-emerald-700"
              >
                {t("create.discardDraftBtn")}
              </button>
            </div>
          )}
          <ListingForm
            key={formKey}
            initialValues={formSeed}
            submitLabel={t("form.saveDraftBtn")}
            busy={busy}
            onSave={handleSaveListing}
            onUploadPhoto={handleAddPendingPhoto}
            uploadingPhoto={busy || uploadingPhotos}
            pendingPhotos={pendingPhotos}
            onRemovePendingPhoto={handleRemovePendingPhoto}
            onRetryPendingPhoto={handleRetryPendingPhoto}
            photoError={photoUploadError}
            photoUploadStatus={photoUploadStatus}
            onDraftChange={(values) => {
              if (!values.title.trim() && !values.description.trim()) return;
              try {
                const { photoUrls: _ignored, ...nonSensitive } = values;
                window.localStorage.setItem(
                  LISTING_DRAFT_STORAGE_KEY,
                  JSON.stringify({ ...nonSensitive, photoUrls: [] })
                );
              } catch {
                // Ignore storage quota errors cleanly
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
