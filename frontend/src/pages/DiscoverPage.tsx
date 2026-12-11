import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Info,
  MapPin,
  Search,
  Send,
  Sparkles,
  Tag,
} from "lucide-react";
import { OPPORTUNITY_CATEGORIES } from "../constants/providerOptions";
import { useLanguage } from "../context/LanguageContext";
import {
  getLocalizedCategoryLabel,
  localizeApiError,
  localizeBackendNotice,
  localizeProviderType,
  localizeSuggestedAction,
} from "../i18n/translations";
import {
  ApiRequestError,
  buildApiUrl,
  extractCustomerRequirements,
  recordDiscoveryImpression,
  runDiscoveryMatch,
} from "../services/api";
import type {
  DiscoveryMatchRequest,
  DiscoveryMatchResponse,
  ExtractRequirementsResponse,
  RecommendedListingCard,
} from "../types/api";

const EXAMPLE_QUERIES = [
  "I want to buy organic turmeric powder from a local producer near Guntur within ₹500.",
  "I want a traditional village food experience for my family near Vijayawada.",
];

export function DiscoverPage() {
  const { language, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [rawQuery, setRawQuery] = useState(() => searchParams.get("q") ?? "");
  const [category, setCategory] = useState(() => searchParams.get("category") ?? "");
  const [location, setLocation] = useState(() => searchParams.get("location") ?? "");
  const [maxBudget, setMaxBudget] = useState("");
  const [quantity, setQuantity] = useState("");
  const [availability, setAvailability] = useState("");
  const [preferencesText, setPreferencesText] = useState("");
  const [keywordsText, setKeywordsText] = useState("");

  const [extraction, setExtraction] = useState<ExtractRequirementsResponse | null>(
    null
  );
  const [extracting, setExtracting] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiscoveryMatchResponse | null>(null);

  const handleExtractQuery = async () => {
    setError(null);
    if (!rawQuery.trim()) {
      setError(t("discover.emptyQueryError"));
      return;
    }
    setExtracting(true);
    try {
      const ext = await extractCustomerRequirements(rawQuery.trim());
      setExtraction(ext);
      if (ext.category) setCategory(ext.category);
      if (ext.location) setLocation(ext.location);
      if (ext.max_budget !== null) setMaxBudget(String(ext.max_budget));
      if (ext.quantity) setQuantity(ext.quantity);
      if (ext.availability_requirement) setAvailability(ext.availability_requirement);
      if (ext.keywords.length > 0) setKeywordsText(ext.keywords.join(", "));
      if (ext.additional_preferences.length > 0) {
        setPreferencesText(ext.additional_preferences.join(", "));
      }
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not extract requirements.")
      );
    } finally {
      setExtracting(false);
    }
  };

  const executeMatch = async (override?: Partial<DiscoveryMatchRequest>) => {
    setError(null);
    setSearching(true);
    const parsedBudget =
      override?.max_budget !== undefined
        ? override.max_budget
        : maxBudget.trim()
        ? Number(maxBudget)
        : null;

    if (parsedBudget !== null && (Number.isNaN(parsedBudget) || parsedBudget <= 0)) {
      setError(localizeApiError(language, "Maximum budget must be a positive number."));
      setSearching(false);
      return;
    }

    const requestPayload: DiscoveryMatchRequest = {
      raw_query:
        override?.raw_query !== undefined ? override.raw_query : rawQuery.trim(),
      category:
        override?.category !== undefined
          ? override.category
          : category.trim() || null,
      keywords:
        override?.keywords !== undefined
          ? override.keywords
          : keywordsText
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
      location:
        override?.location !== undefined
          ? override.location
          : location.trim() || null,
      max_budget: parsedBudget,
      quantity:
        override?.quantity !== undefined
          ? override.quantity
          : quantity.trim() || null,
      availability_requirement:
        override?.availability_requirement !== undefined
          ? override.availability_requirement
          : availability.trim() || null,
      additional_preferences:
        override?.additional_preferences !== undefined
          ? override.additional_preferences
          : preferencesText
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
      limit: override?.limit ?? 10,
      offset: override?.offset ?? 0,
    };

    try {
      const response = await runDiscoveryMatch(requestPayload);
      setResult(response);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Failed to find matches.")
      );
    } finally {
      setSearching(false);
    }
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (
      !rawQuery.trim() &&
      !category.trim() &&
      !location.trim() &&
      !maxBudget.trim() &&
      !availability.trim() &&
      !keywordsText.trim() &&
      !preferencesText.trim()
    ) {
      setError(t("discover.emptyQueryError"));
      return;
    }
    void executeMatch();
  };

  const handleSuggestedAction = (actionKey: string) => {
    if (actionKey === "clear_budget") {
      setMaxBudget("");
      void executeMatch({ max_budget: null });
    } else if (actionKey === "clear_location") {
      setLocation("");
      void executeMatch({ location: null });
    } else if (actionKey === "clear_category") {
      setCategory("");
      void executeMatch({ category: null });
    } else if (actionKey === "clear_availability") {
      setAvailability("");
      void executeMatch({ availability_requirement: null });
    } else if (actionKey === "broaden_keywords") {
      setRawQuery("");
      setKeywordsText("");
      setPreferencesText("");
      void executeMatch({ raw_query: "", keywords: [], additional_preferences: [] });
    } else if (actionKey === "reset_filters") {
      setRawQuery("");
      setCategory("");
      setLocation("");
      setMaxBudget("");
      setQuantity("");
      setAvailability("");
      setKeywordsText("");
      setPreferencesText("");
      setExtraction(null);
      void executeMatch({
        raw_query: "",
        category: null,
        keywords: [],
        location: null,
        max_budget: null,
        availability_requirement: null,
        additional_preferences: [],
      });
    }
  };

  const handleCardClick = (card: RecommendedListingCard) => {
    if (!result) return;
    void recordDiscoveryImpression({
      search_id: result.search_id,
      opportunity_id: card.listing_id,
      event_type: "impression_click",
    }).catch(() => {});
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header & Search Panel */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Compass className="h-3.5 w-3.5" />
            {t("discover.badge")}
          </div>
          <Link
            to="/discovery/analytics"
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            {t("discover.fairnessLink")}
          </Link>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-forest-950 sm:text-3xl">
          {t("discover.heading")}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-forest-700 sm:text-base">
          {t("discover.subtitle")}
        </p>

        {/* Example Query Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-forest-600">{t("discover.tryExample")}</span>
          {EXAMPLE_QUERIES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                setRawQuery(example);
                setExtraction(null);
              }}
              className="inline-flex min-h-[44px] items-center rounded-full border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-left text-xs text-forest-800 hover:bg-ivory-200 transition-colors"
            >
              “{example}”
            </button>
          ))}
        </div>

        {error && (
          <div
            id="discover-form-error"
            role="alert"
            aria-live="assertive"
            className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="mt-6 space-y-5">
          {/* Natural Language Box */}
          <div>
            <label
              htmlFor="discover-query"
              className="block text-sm font-semibold text-forest-950"
            >
              {t("discover.queryLabel")}
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-forest-500"
                />
                <input
                  id="discover-query"
                  type="text"
                  value={rawQuery}
                  onChange={(e) => setRawQuery(e.target.value)}
                  aria-describedby={
                    error
                      ? "discover-privacy-notice discover-form-error"
                      : "discover-privacy-notice"
                  }
                  placeholder={t("discover.queryPlaceholder")}
                  className="w-full rounded-xl border border-ivory-300 bg-ivory-50 py-2.5 pl-10 pr-4 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="button"
                disabled={extracting}
                onClick={() => void handleExtractQuery()}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-forest-900 bg-white px-4 py-2.5 text-sm font-semibold text-forest-900 hover:bg-ivory-100 disabled:opacity-50 transition-colors"
              >
                <Sparkles className="h-4 w-4 text-saffron-600" aria-hidden="true" />
                {extracting ? t("discover.extracting") : t("discover.understandQuery")}
              </button>
            </div>
            <p
              id="discover-privacy-notice"
              className="mt-2 flex items-start gap-1.5 text-xs text-forest-600"
            >
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>{t("discover.privacyNotice")}</span>
            </p>
          </div>

          {/* Extraction Feedback & Clarification */}
          {extraction && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border p-4 text-xs ${
                extraction.is_unrecognized || extraction.uncertain_fields.length > 0
                  ? "border-saffron-400/70 bg-saffron-50 text-forest-900"
                  : "border-emerald-600/30 bg-emerald-50 text-emerald-950"
              }`}
            >
              <div className="flex items-start gap-2">
                {extraction.is_unrecognized ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-saffron-700" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                )}
                <div className="space-y-1">
                  <p className="font-semibold">
                    {extraction.is_unrecognized
                      ? t("discover.unrecognized")
                      : t("discover.extractedHeading")}
                  </p>
                  {extraction.clarification_messages.map((msg) => (
                    <p key={msg} className="text-forest-800">
                      &bull; {localizeBackendNotice(language, msg)}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Structured Editable Filters */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="discover-category"
                className="block text-xs font-semibold text-forest-900"
              >
                {t("discover.category")}
              </label>
              <select
                id="discover-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                <option value="">{t("discover.allCategories")}</option>
                {OPPORTUNITY_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {getLocalizedCategoryLabel(language, cat.value, cat.label)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="discover-location"
                className="block text-xs font-semibold text-forest-900"
              >
                {t("discover.location")}
              </label>
              <input
                id="discover-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t("discover.locationPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="discover-budget"
                className="block text-xs font-semibold text-forest-900"
              >
                {t("discover.budget")}
              </label>
              <input
                id="discover-budget"
                type="number"
                min="1"
                step="any"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                aria-invalid={Boolean(
                  error &&
                    maxBudget.trim() &&
                    (Number.isNaN(Number(maxBudget)) || Number(maxBudget) <= 0)
                )}
                aria-describedby={error ? "discover-form-error" : undefined}
                placeholder={t("discover.budgetPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="discover-availability"
                className="block text-xs font-semibold text-forest-900"
              >
                {t("discover.availability")}
              </label>
              <input
                id="discover-availability"
                type="text"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                placeholder={t("discover.availPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="discover-keywords"
                className="block text-xs font-semibold text-forest-900"
              >
                {t("discover.keywords")}
              </label>
              <input
                id="discover-keywords"
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder={t("discover.keywordsPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="discover-preferences"
                className="block text-xs font-semibold text-forest-900"
              >
                {t("discover.preferences")}
              </label>
              <input
                id="discover-preferences"
                type="text"
                value={preferencesText}
                onChange={(e) => setPreferencesText(e.target.value)}
                placeholder={t("discover.prefsPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="discover-quantity"
                className="block text-xs font-semibold text-forest-900"
              >
                {t("discover.quantity")}
              </label>
              <input
                id="discover-quantity"
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder={t("discover.quantityPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs text-forest-600">
              {t("discover.worksBothHint")}
            </p>
            <button
              type="submit"
              disabled={searching}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {searching ? t("discover.searching") : t("discover.findMatches")}
            </button>
          </div>
        </form>
      </section>

      {/* Results Section */}
      {result && (
        <section className="space-y-5" aria-live="polite">
          <div className="flex flex-col gap-2 rounded-2xl border border-ivory-300 bg-white px-5 py-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-forest-950">
                {result.total_eligible > 0
                  ? `${result.total_eligible} ${t("discover.matchesFoundSuffix")}`
                  : t("discover.noExactFound")}
              </h2>
              <p className="text-xs text-forest-600">
                {t("discover.evaluatedPrefix")} {result.total_evaluated} &bull;{" "}
                {result.weights.formula}
              </p>
            </div>
            <span className="rounded-full bg-ivory-100 px-3 py-1 text-[11px] font-medium text-forest-700 border border-ivory-300">
              {result.algorithm_version}
            </span>
          </div>

          {result.matches.length === 0 ? (
            <div className="rounded-2xl border border-saffron-400/70 bg-saffron-50 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-saffron-700" />
                <div>
                  <h3 className="text-base font-bold text-forest-950">
                    {t("discover.whyNoMatch")}
                  </h3>
                  <p className="mt-1 text-sm text-forest-800">
                    {result.no_match_reason
                      ? localizeBackendNotice(language, result.no_match_reason)
                      : t("discover.noMatchTitle")}
                  </p>
                </div>
              </div>

              {result.suggested_actions.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                    {t("discover.suggestedNext")}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {result.suggested_actions.map((action) => {
                      const locAction = localizeSuggestedAction(language, action);
                      return (
                        <button
                          key={action.action_key}
                          type="button"
                          title={locAction.description}
                          onClick={() => handleSuggestedAction(action.action_key)}
                          className="inline-flex min-h-[44px] items-center rounded-xl border border-forest-900 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-100 transition-colors"
                        >
                          {locAction.label}
                        </button>
                      );
                    })}
                  </div>
                  {result.suggested_actions.map((action) => {
                    const locAction = localizeSuggestedAction(language, action);
                    return (
                      <p key={`${action.action_key}-desc`} className="text-xs text-forest-700">
                        &bull; <strong>{locAction.label}:</strong> {locAction.description}
                      </p>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {result.matches.map((card) => {
                const matchPct = Math.round(card.match_score * 100);
                const locLabel = card.location
                  ? [
                      card.location.village_or_panchayat,
                      card.location.block,
                      card.location.district,
                      card.location.state,
                    ]
                      .filter(Boolean)
                      .join(", ")
                  : card.service_area || t("discover.locationMissing");

                return (
                  <article
                    key={card.listing_id}
                    className="flex flex-col justify-between rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft"
                  >
                    <div className="space-y-4">
                      {card.photo_urls.length > 0 && (
                        <img
                          src={buildApiUrl(card.photo_urls[0])}
                          alt={card.title}
                          loading="lazy"
                          decoding="async"
                          className="h-44 w-full rounded-xl border border-ivory-200 object-cover"
                        />
                      )}

                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                            <Tag className="h-3 w-3" />
                            {getLocalizedCategoryLabel(
                              language,
                              card.category,
                              card.category_label
                            )}
                          </span>
                          <h3 className="mt-2 text-lg font-bold text-forest-950">
                            {card.title}
                          </h3>
                          <p className="text-xs font-medium text-forest-700">
                            {card.organization_name} (
                            {localizeProviderType(language, card.provider_type)})
                          </p>
                        </div>

                        <div className="shrink-0 rounded-xl border border-emerald-600/30 bg-emerald-50 px-3 py-1.5 text-center">
                          <p className="text-[10px] font-semibold uppercase text-emerald-800">
                            {t("discover.matchLabel")}
                          </p>
                          <p className="text-base font-bold text-emerald-700">
                            {matchPct}%
                          </p>
                        </div>
                      </div>

                      <p className="line-clamp-3 text-sm text-forest-800">
                        {card.description}
                      </p>

                      {/* Key Metadata */}
                      <div className="grid grid-cols-1 gap-2 rounded-xl bg-ivory-50 p-3.5 text-xs border border-ivory-200 sm:grid-cols-2">
                        <div className="flex items-start gap-1.5 text-forest-800">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                          <span>{locLabel}</span>
                        </div>
                        <div className="flex items-start gap-1.5 text-forest-800">
                          <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                          <span>
                            {card.seasonal_availability || t("discover.availMissing")}
                          </span>
                        </div>
                        <div className="sm:col-span-2 font-semibold text-forest-950">
                          {t("discover.priceLabel")}{" "}
                          {card.compensation_min !== null
                            ? `₹${card.compensation_min}${
                                card.compensation_max !== null
                                  ? `–₹${card.compensation_max}`
                                  : ""
                              } ${card.compensation_unit ?? ""}`
                            : t("discover.priceMissing")}
                        </div>
                      </div>

                      {/* Why this match? */}
                      <div className="rounded-xl border border-emerald-600/20 bg-emerald-50/50 p-3.5">
                        <p className="text-xs font-bold text-forest-950">
                          {t("discover.whyMatch")}
                        </p>
                        <ul className="mt-1.5 space-y-1 text-xs text-forest-800">
                          {card.explanation_reasons.map((reason) => (
                            <li key={reason} className="flex items-start gap-1.5">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              <span>{localizeBackendNotice(language, reason)}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-2 text-[11px] text-forest-600">
                          {t("discover.scoresLabel", {
                            rel: Math.round(card.component_scores.preference_relevance * 100),
                            loc: Math.round(card.component_scores.location_suitability * 100),
                            fair: Math.round(
                              card.component_scores.opportunity_contribution * 100
                            ),
                          })}
                        </p>
                      </div>

                      {card.qualifications.length > 0 && (
                        <div className="rounded-xl border border-saffron-400/50 bg-saffron-50 px-3.5 py-2.5 text-xs text-forest-900">
                          {card.qualifications.map((q) => (
                            <p key={q} className="flex items-start gap-1.5">
                              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saffron-700" />
                              <span>{localizeBackendNotice(language, q)}</span>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5 border-t border-ivory-200 pt-4">
                      <Link
                        to={`/opportunities/${card.listing_id}`}
                        onClick={() => handleCardClick(card)}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-forest-900 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-100 transition-colors"
                      >
                        {t("discover.viewDetails")}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        to={`/opportunities/${card.listing_id}#enquiry`}
                        onClick={() => handleCardClick(card)}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("discover.sendEnquiry")}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {result.total_eligible > result.limit && (
            <div className="flex items-center justify-between rounded-2xl border border-ivory-300 bg-white px-5 py-3 text-xs">
              <span className="text-forest-700">
                {result.offset + 1}–{Math.min(result.offset + result.returned_count, result.total_eligible)} /{" "}
                {result.total_eligible}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={searching || result.offset <= 0}
                  onClick={() =>
                    void executeMatch({
                      offset: Math.max(0, result.offset - result.limit),
                    })
                  }
                  className="min-h-[44px] rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2 font-semibold text-forest-900 hover:bg-ivory-200 disabled:opacity-40"
                >
                  {t("discover.prevPage")}
                </button>
                <button
                  type="button"
                  disabled={
                    searching || result.offset + result.limit >= result.total_eligible
                  }
                  onClick={() =>
                    void executeMatch({ offset: result.offset + result.limit })
                  }
                  className="min-h-[44px] rounded-xl border border-forest-900 bg-white px-4 py-2 font-semibold text-forest-900 hover:bg-ivory-100 disabled:opacity-40"
                >
                  {t("discover.nextPage")}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
