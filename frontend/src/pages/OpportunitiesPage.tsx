import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Hammer,
  Leaf,
  MapPin,
  Milk,
  RefreshCw,
  Search,
  Sparkles,
  Tractor,
  UtensilsCrossed,
} from "lucide-react";
import { CATEGORY_LABELS } from "../constants/providerOptions";
import { useLanguage } from "../context/LanguageContext";
import {
  getLocalizedCategoryLabel,
  localizeApiError,
} from "../i18n/translations";
import {
  ApiRequestError,
  buildApiUrl,
  fetchPublicVerifiedListings,
} from "../services/api";
import type { PublicListingRead } from "../types/api";

const CATEGORIES = [
  {
    key: "agriculture_farm_products",
    icon: Tractor,
    summary: "Crop produce, organic grains, nurseries, honey, and FPO aggregation.",
  },
  {
    key: "dairy_allied_livelihoods",
    icon: Milk,
    summary: "Raw A2 milk, bilona ghee, fodder, dairy collection, and livestock support.",
  },
  {
    key: "traditional_food",
    icon: UtensilsCrossed,
    summary: "Pickles, papad, jaggery, millet flours, and SHG traditional snacks.",
  },
  {
    key: "arts_handicrafts",
    icon: Sparkles,
    summary: "Handloom weaving, bamboo craft, pottery, terracotta, and embroidery.",
  },
  {
    key: "rural_experiences_tourism",
    icon: Compass,
    summary: "Village homestays, farm stays, guided heritage walks, and eco-tourism.",
  },
  {
    key: "local_services",
    icon: Briefcase,
    summary: "Solar repair, tailoring, electrical maintenance, and village logistics.",
  },
  {
    key: "training_skill_opportunities",
    icon: Hammer,
    summary: "Block-level vocational cohorts, apprenticeships, and field workshops.",
  },
];

export function OpportunitiesPage() {
  const { language, t } = useLanguage();
  const [verifiedListings, setVerifiedListings] = useState<PublicListingRead[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchFilter, setSearchFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [maxBudgetFilter, setMaxBudgetFilter] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");
  const [visibleCount, setVisibleCount] = useState(6);
  const [loadingListings, setLoadingListings] = useState(true);
  const [listingsError, setListingsError] = useState<string | null>(null);

  const loadVerifiedListings = useCallback(async () => {
    setLoadingListings(true);
    setListingsError(null);
    try {
      const items = await fetchPublicVerifiedListings();
      if (Array.isArray(items)) {
        setVerifiedListings(items);
      }
    } catch (err) {
      setListingsError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : t("opp.unableToLoad")
      );
    } finally {
      setLoadingListings(false);
    }
  }, [language, t]);

  useEffect(() => {
    void loadVerifiedListings();
  }, [loadVerifiedListings]);

  const filteredListings = verifiedListings.filter((item) => {
    if (selectedCategory && item.category !== selectedCategory) {
      return false;
    }
    if (searchFilter.trim()) {
      const q = searchFilter.trim().toLowerCase();
      const locStr = item.location
        ? `${item.location.district} ${item.location.state} ${item.location.block ?? ""}`
        : "";
      const haystack = `${item.title} ${item.description} ${item.organization_name} ${item.service_area ?? ""} ${locStr}`.toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    if (locationFilter.trim()) {
      const locNeedle = locationFilter.trim().toLowerCase();
      const locStr = item.location
        ? `${item.location.district} ${item.location.state} ${item.location.block ?? ""} ${item.location.village_or_panchayat ?? ""}`
        : "";
      if (!`${locStr} ${item.service_area ?? ""}`.toLowerCase().includes(locNeedle)) {
        return false;
      }
    }
    if (maxBudgetFilter.trim()) {
      const parsedBudget = Number(maxBudgetFilter);
      if (Number.isFinite(parsedBudget) && parsedBudget > 0) {
        if (
          item.compensation_min !== null &&
          item.compensation_min !== undefined &&
          item.compensation_min > parsedBudget
        ) {
          return false;
        }
      }
    }
    if (availabilityFilter.trim()) {
      const availNeedle = availabilityFilter.trim().toLowerCase();
      const availText = `${item.seasonal_availability ?? ""} ${item.working_delivery_conditions ?? ""}`.toLowerCase();
      if (!availText.includes(availNeedle)) {
        return false;
      }
    }
    return true;
  });

  const visibleListings = filteredListings.slice(0, visibleCount);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Leaf className="h-3.5 w-3.5" />
          {t("opp.badge")}
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="mt-3 text-2xl font-bold text-forest-950 sm:text-3xl">
              {t("opp.heading")}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-forest-700 sm:text-base">
              {t("opp.subtitle")}
            </p>
          </div>
          <Link
            to={
              selectedCategory
                ? `/discover?category=${encodeURIComponent(selectedCategory)}`
                : "/discover"
            }
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            {t("home.ctaFind")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            const active = selectedCategory === category.key;
            return (
              <button
                key={category.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setVisibleCount(6);
                  setSelectedCategory((prev) =>
                    prev === category.key ? "" : category.key
                  );
                }}
                className={`rounded-xl border p-5 text-left transition-colors ${
                  active
                    ? "border-emerald-600 bg-emerald-50/70 shadow-sm"
                    : "border-ivory-200 bg-ivory-50 hover:border-emerald-600/40"
                }`}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest-900 text-saffron-400">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-base font-semibold text-forest-950">
                  {getLocalizedCategoryLabel(language, category.key)}
                </h2>
                <p className="mt-1.5 text-sm text-forest-700">
                  {t(`catSummary.${category.key}`)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {listingsError && (
        <div
          role="alert"
          className="rounded-2xl border border-saffron-400 bg-saffron-50 p-5 text-sm text-forest-900 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-saffron-700" />
            <div>
              <p className="font-semibold">{t("opp.unavailableTitle")}</p>
              <p className="mt-0.5 text-xs text-forest-800">{listingsError}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={loadingListings}
            onClick={() => void loadVerifiedListings()}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-950 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingListings ? "animate-spin" : ""}`} aria-hidden="true" />
            {t("common.retry")}
          </button>
        </div>
      )}

      {!loadingListings && !listingsError && (
        <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {t("opp.verifiedSection")} ({filteredListings.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-forest-500"
                />
                <input
                  type="text"
                  aria-label={t("opp.searchPlaceholder")}
                  value={searchFilter}
                  onChange={(e) => {
                    setVisibleCount(6);
                    setSearchFilter(e.target.value);
                  }}
                  placeholder={t("opp.searchPlaceholder")}
                  className="min-h-[44px] rounded-xl border border-ivory-300 bg-ivory-50 py-2 pl-9 pr-3 text-xs text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <input
                type="text"
                aria-label={t("opp.locationFilterPlaceholder")}
                value={locationFilter}
                onChange={(e) => {
                  setVisibleCount(6);
                  setLocationFilter(e.target.value);
                }}
                placeholder={t("opp.locationFilterPlaceholder")}
                className="min-h-[44px] w-36 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
              <input
                type="number"
                min={0}
                aria-label={t("opp.budgetFilterPlaceholder")}
                value={maxBudgetFilter}
                onChange={(e) => {
                  setVisibleCount(6);
                  setMaxBudgetFilter(e.target.value);
                }}
                placeholder={t("opp.budgetFilterPlaceholder")}
                className="min-h-[44px] w-36 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                aria-label={t("opp.availabilityFilterPlaceholder")}
                value={availabilityFilter}
                onChange={(e) => {
                  setVisibleCount(6);
                  setAvailabilityFilter(e.target.value);
                }}
                placeholder={t("opp.availabilityFilterPlaceholder")}
                className="min-h-[44px] w-36 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
              {(selectedCategory ||
                searchFilter ||
                locationFilter ||
                maxBudgetFilter ||
                availabilityFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("");
                    setSearchFilter("");
                    setLocationFilter("");
                    setMaxBudgetFilter("");
                    setAvailabilityFilter("");
                    setVisibleCount(6);
                  }}
                  className="min-h-[44px] rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs font-semibold text-forest-800 hover:bg-ivory-100"
                >
                  {t("opp.clearFilters")}
                </button>
              )}
            </div>
          </div>

          {filteredListings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ivory-300 bg-ivory-50 p-8 text-center text-sm text-forest-700">
              {verifiedListings.length === 0
                ? t("opp.noVerifiedYet")
                : t("opp.noFilteredMatch")}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {visibleListings.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-ivory-200 bg-ivory-50 p-5 space-y-3"
                >
                  <div className="space-y-2">
                    {item.photo_urls.length > 0 && (
                      <img
                        src={buildApiUrl(item.photo_urls[0])}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-40 w-full rounded-xl border border-ivory-200 object-cover"
                      />
                    )}
                    <span className="inline-block text-[11px] font-semibold text-emerald-800">
                      {getLocalizedCategoryLabel(
                        language,
                        item.category,
                        CATEGORY_LABELS[item.category] ?? item.category
                      )}
                    </span>
                    <h3 className="text-base font-bold text-forest-950">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-forest-700">
                      {item.organization_name}
                      {item.location && (
                        <span className="inline-flex items-center gap-1 ml-1.5">
                          &bull; <MapPin className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                          {item.location.district}, {item.location.state}
                        </span>
                      )}
                    </p>
                    <p className="line-clamp-3 text-xs text-forest-800">
                      {item.description}
                    </p>
                    {item.compensation_min !== null && (
                      <p className="text-xs font-semibold text-forest-950">
                        ₹{item.compensation_min}
                        {item.compensation_max !== null ? `–₹${item.compensation_max}` : ""}{" "}
                        {item.compensation_unit ?? ""}
                      </p>
                    )}
                  </div>
                  <div>
                    <Link
                      to={`/opportunities/${item.id}`}
                      className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      {t("opp.viewDetailsEnquire")}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
                ))}
              </div>
              {filteredListings.length > visibleCount && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 6)}
                    className="min-h-[44px] rounded-xl border border-ivory-300 bg-ivory-50 px-5 py-2.5 text-xs font-semibold text-forest-900 hover:bg-ivory-200"
                  >
                    {t("opp.loadMoreBtn")} ({filteredListings.length - visibleCount}{" "}
                    {t("opp.remainingLabel")})
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
