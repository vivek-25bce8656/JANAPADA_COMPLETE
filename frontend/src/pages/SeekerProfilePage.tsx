import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  MapPin,
  Save,
  Sparkles,
} from "lucide-react";
import {
  OPPORTUNITY_CATEGORIES,
  PREFERRED_LANGUAGES,
} from "../constants/providerOptions";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  getLocalizedCategoryLabel,
  localizeApiError,
} from "../i18n/translations";
import {
  ApiRequestError,
  fetchSeekerProfile,
  fetchSeekerRecommendations,
  saveSeekerProfile,
} from "../services/api";
import type { SeekerRecommendationsResponse } from "../types/api";

export function SeekerProfilePage() {
  const { token, user } = useAuth();
  const { language, t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [matching, setMatching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [preferredLanguage, setPreferredLanguage] = useState(
    user?.preferred_language ?? "hi"
  );
  const [skillsText, setSkillsText] = useState("");
  const [assetsText, setAssetsText] = useState("");
  const [maxTravelKm, setMaxTravelKm] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState("");
  const [preferredCategories, setPreferredCategories] = useState<string[]>([]);
  const [livelihoodGoals, setLivelihoodGoals] = useState("");
  const [stateName, setStateName] = useState("");
  const [district, setDistrict] = useState("");
  const [block, setBlock] = useState("");
  const [recommendations, setRecommendations] =
    useState<SeekerRecommendationsResponse | null>(null);

  const loadProfile = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const profile = await fetchSeekerProfile(token);
      setPreferredLanguage(profile.preferred_language);
      setSkillsText(profile.skills.join(", "));
      setAssetsText(profile.constraints.assets_owned.join(", "));
      setMaxTravelKm(
        profile.constraints.max_travel_km !== null
          ? String(profile.constraints.max_travel_km)
          : ""
      );
      setHoursPerWeek(
        profile.constraints.available_hours_per_week !== null
          ? String(profile.constraints.available_hours_per_week)
          : ""
      );
      setPreferredCategories(profile.constraints.preferred_categories ?? []);
      setLivelihoodGoals(profile.livelihood_goals ?? "");
      if (profile.location) {
        setStateName(profile.location.state);
        setDistrict(profile.location.district);
        setBlock(profile.location.block ?? "");
      }
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not load seeker profile.")
      );
    } finally {
      setLoading(false);
    }
  }, [language, token]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const toggleCategory = (catValue: string) => {
    setPreferredCategories((prev) =>
      prev.includes(catValue)
        ? prev.filter((item) => item !== catValue)
        : [...prev, catValue]
    );
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      await saveSeekerProfile(token, {
        preferred_language: preferredLanguage,
        skills: skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        livelihood_goals: livelihoodGoals.trim() || null,
        constraints: {
          max_travel_km: maxTravelKm.trim() ? Number(maxTravelKm) : null,
          available_hours_per_week: hoursPerWeek.trim()
            ? Number(hoursPerWeek)
            : null,
          assets_owned: assetsText
            .split(",")
            .map((a) => a.trim())
            .filter(Boolean),
          preferred_categories: preferredCategories,
        },
        location:
          stateName.trim() && district.trim()
            ? {
                state: stateName.trim(),
                district: district.trim(),
                block: block.trim() || null,
              }
            : null,
      });
      setSuccess(t("seeker.savedMsg"));
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not save seeker profile.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRunMatching = async () => {
    if (!token) return;
    setError(null);
    setMatching(true);
    try {
      const res = await fetchSeekerRecommendations(token);
      setRecommendations(res);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Could not compute recommendations.")
      );
    } finally {
      setMatching(false);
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          {t("seeker.badge")}
        </div>
        <h1 className="mt-2 text-2xl font-bold text-forest-950 sm:text-3xl">
          {t("seeker.heading")}
        </h1>
        <p className="mt-1 text-sm text-forest-700">{t("seeker.subtitle")}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {success}
        </div>
      )}

      <form
        onSubmit={(e) => void handleSave(e)}
        className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="seeker-skills"
              className="block text-sm font-medium text-forest-900"
            >
              {t("seeker.skillsLabel")}
            </label>
            <input
              id="seeker-skills"
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder={t("seeker.skillsPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="seeker-assets"
              className="block text-sm font-medium text-forest-900"
            >
              {t("seeker.assetsLabel")}
            </label>
            <input
              id="seeker-assets"
              type="text"
              value={assetsText}
              onChange={(e) => setAssetsText(e.target.value)}
              placeholder={t("seeker.assetsPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="seeker-lang"
              className="block text-sm font-medium text-forest-900"
            >
              {t("profile.preferredLangLabel")}
            </label>
            <select
              id="seeker-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            >
              {PREFERRED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="seeker-travel"
              className="block text-sm font-medium text-forest-900"
            >
              {t("seeker.maxTravelLabel")}
            </label>
            <input
              id="seeker-travel"
              type="number"
              min="0"
              max="500"
              value={maxTravelKm}
              onChange={(e) => setMaxTravelKm(e.target.value)}
              placeholder="e.g., 25"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="seeker-hours"
              className="block text-sm font-medium text-forest-900"
            >
              {t("seeker.hoursLabel")}
            </label>
            <input
              id="seeker-hours"
              type="number"
              min="0"
              max="168"
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(e.target.value)}
              placeholder="e.g., 24"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="seeker-goals"
              className="block text-sm font-medium text-forest-900"
            >
              {t("seeker.goalsLabel")}
            </label>
            <input
              id="seeker-goals"
              type="text"
              value={livelihoodGoals}
              onChange={(e) => setLivelihoodGoals(e.target.value)}
              placeholder={t("seeker.goalsPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="seeker-state"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.stateLabel")}
            </label>
            <input
              id="seeker-state"
              type="text"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="e.g., Andhra Pradesh"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="seeker-district"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.districtLabel")}
            </label>
            <input
              id="seeker-district"
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="e.g., Guntur"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="seeker-block"
              className="block text-sm font-medium text-forest-900"
            >
              {t("form.blockLabel")}
            </label>
            <input
              id="seeker-block"
              type="text"
              value={block}
              onChange={(e) => setBlock(e.target.value)}
              placeholder="e.g., Tenali"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-forest-900">
            {t("seeker.preferredCategoriesLabel")}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {OPPORTUNITY_CATEGORIES.map((cat) => {
              const selected = preferredCategories.includes(cat.value);
              return (
                <button
                  key={cat.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleCategory(cat.value)}
                  className={`min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? "border-forest-900 bg-forest-900 text-white"
                      : "border-ivory-300 bg-ivory-50 text-forest-800 hover:bg-ivory-200"
                  }`}
                >
                  {getLocalizedCategoryLabel(language, cat.value, cat.label)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-forest-900 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 hover:bg-ivory-100 disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? t("profile.savingBtn") : t("seeker.saveBtn")}
          </button>
          <button
            type="button"
            disabled={matching}
            onClick={() => void handleRunMatching()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {matching ? t("discover.searching") : t("seeker.matchBtn")}
          </button>
        </div>
      </form>

      {recommendations && (
        <section className="space-y-4" aria-live="polite">
          <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft">
            <h2 className="text-lg font-bold text-forest-950">
              {t("seeker.resultsHeading")} ({recommendations.eligible_count}/
              {recommendations.total_evaluated})
            </h2>
          </div>

          {recommendations.recommendations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-8 text-center text-sm text-forest-700">
              {t("seeker.noVerifiedListings")}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {recommendations.recommendations.map((item) => (
                <article
                  key={item.listing_id}
                  className={`rounded-2xl border bg-white p-5 shadow-soft space-y-3 ${
                    item.is_eligible
                      ? "border-emerald-600/30"
                      : "border-saffron-400/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold text-emerald-800">
                        {getLocalizedCategoryLabel(language, item.category)}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-forest-950">
                        {item.title}
                      </h3>
                      <p className="text-xs text-forest-700">
                        {item.organization_name}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.is_eligible
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-saffron-50 text-saffron-700"
                      }`}
                    >
                      {item.is_eligible ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {item.is_eligible
                        ? t("seeker.eligibleBadge")
                        : t("seeker.constraintMismatchBadge")}
                    </span>
                  </div>

                  <p className="text-xs text-forest-800">{item.explanation}</p>

                  {item.location && (
                    <p className="flex items-center gap-1 text-xs text-forest-600">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                      {[item.location.block, item.location.district, item.location.state]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  )}

                  {item.violations.length > 0 && (
                    <ul className="space-y-1 rounded-xl bg-saffron-50 p-3 text-[11px] text-forest-900">
                      {item.violations.map((v, idx) => (
                        <li key={`${v.constraint_name}-${idx}`}>
                          <strong>{v.constraint_name}:</strong> {v.expected} (you:{" "}
                          {v.actual})
                        </li>
                      ))}
                    </ul>
                  )}

                  <Link
                    to={`/opportunities/${item.listing_id}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    {t("opp.viewDetailsEnquire")}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
