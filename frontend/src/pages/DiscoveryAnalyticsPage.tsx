import { useCallback, useEffect, useState } from "react";
import { BarChart3, FlaskConical, Info, MapPin, RefreshCw, Scale } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import {
  getLocalizedCategoryLabel,
  localizeApiError,
  localizeBackendNotice,
} from "../i18n/translations";
import {
  ApiRequestError,
  fetchDiscoveryAnalytics,
  fetchEvaluationBenchmark,
} from "../services/api";
import type {
  DiscoveryAnalyticsResponse,
  EvaluationBenchmarkResponse,
} from "../types/api";

export function DiscoveryAnalyticsPage() {
  const { language, t } = useLanguage();
  const [analytics, setAnalytics] = useState<DiscoveryAnalyticsResponse | null>(
    null
  );
  const [benchmark, setBenchmark] = useState<EvaluationBenchmarkResponse | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [analyticsData, evalData] = await Promise.all([
        fetchDiscoveryAnalytics(),
        fetchEvaluationBenchmark(3),
      ]);
      setAnalytics(analyticsData);
      setBenchmark(evalData);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : t("analytics.unableToLoad")
      );
    } finally {
      setLoading(false);
    }
  }, [language, t]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-6xl px-4 py-12 text-sm text-forest-700"
      >
        {t("analytics.loading")}
      </div>
    );
  }

  if (error || !analytics || !benchmark) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-5 text-sm text-red-800 space-y-3"
        >
          <p>{error ?? t("analytics.unableToLoad")}</p>
          <button
            type="button"
            onClick={() => void loadAnalytics()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-950"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {t("common.retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {t("analytics.eyebrow")}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-forest-950 sm:text-3xl">
          {t("analytics.heading")}
        </h1>
        <p className="mt-2 text-sm text-forest-700">
          {t("analytics.subtitle")}
        </p>
      </div>

      {/* Live Analytics */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-700" />
            <h2 className="text-lg font-bold text-forest-950">
              {t("analytics.liveHeading")}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
            {t("analytics.liveBadge")}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <p className="text-xs text-forest-600">{t("analytics.kpiProviders")}</p>
            <p className="mt-1 text-2xl font-bold text-forest-950">
              {analytics.eligible_providers_count}
            </p>
          </div>
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <p className="text-xs text-forest-600">{t("analytics.kpiListings")}</p>
            <p className="mt-1 text-2xl font-bold text-forest-950">
              {analytics.eligible_listings_count}
            </p>
          </div>
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <p className="text-xs text-forest-600">{t("analytics.kpiSurfaced")}</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">
              {analytics.providers_receiving_recommendations}
            </p>
          </div>
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <p className="text-xs text-forest-600">{t("analytics.kpiImpressions")}</p>
            <p className="mt-1 text-2xl font-bold text-forest-950">
              {analytics.total_impressions}
            </p>
          </div>
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <p className="text-xs text-forest-600">{t("analytics.kpiCoverage")}</p>
            <p className="mt-1 text-2xl font-bold text-forest-950">
              {analytics.category_coverage_count}/{analytics.total_supported_categories}
            </p>
          </div>
          <div className="rounded-xl bg-ivory-50 p-4 border border-ivory-200">
            <p className="text-xs text-forest-600">{t("analytics.kpiHhi")}</p>
            <p className="mt-1 text-2xl font-bold text-saffron-700">
              {analytics.exposure_concentration_hhi}
            </p>
          </div>
        </div>

        <p className="flex items-start gap-2 rounded-xl bg-ivory-50 px-4 py-3 text-xs text-forest-700 border border-ivory-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <span>{localizeBackendNotice(language, analytics.data_disclaimer)}</span>
        </p>

        {analytics.provider_exposure_distribution.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-forest-950">
              {t("analytics.distHeading")}
            </h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-ivory-200 text-forest-600">
                    <th className="py-2 pr-3">{t("analytics.colProvider")}</th>
                    <th className="py-2 px-3">{t("analytics.colImpressions")}</th>
                    <th className="py-2 pl-3">{t("analytics.colShare")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-100">
                  {analytics.provider_exposure_distribution.map((item) => (
                    <tr key={item.provider_id}>
                      <td className="py-2 pr-3 font-medium text-forest-950">
                        {item.organization_name}
                      </td>
                      <td className="py-2 px-3">{item.impressions_count}</td>
                      <td className="py-2 pl-3">{item.share_percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Category & Geographic Visual Charts */}
        <div className="grid gap-6 pt-2 lg:grid-cols-2">
          <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 space-y-3">
            <h3 className="text-sm font-bold text-forest-950">
              {t("analytics.catChartHeading")}
            </h3>
            {(analytics.category_breakdown ?? []).length === 0 ? (
              <p className="text-xs text-forest-600">{t("analytics.noChartData")}</p>
            ) : (
              <div className="space-y-2.5">
                {(analytics.category_breakdown ?? []).map((cat) => {
                  const maxImps = Math.max(
                    1,
                    ...(analytics.category_breakdown ?? []).map(
                      (c) => c.impressions_count
                    )
                  );
                  const pct = Math.round((cat.impressions_count / maxImps) * 100);
                  return (
                    <div key={cat.category} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2 text-forest-800">
                        <span className="font-medium truncate">
                          {getLocalizedCategoryLabel(
                            language,
                            cat.category,
                            cat.category_label
                          )}
                        </span>
                        <span className="shrink-0">
                          {cat.impressions_count} {t("analytics.colImpressions")} &bull;{" "}
                          {cat.enquiries_count} {t("analytics.enquiriesShort")}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-200">
                        <div
                          className="h-full rounded-full bg-emerald-600"
                          style={{
                            width: `${Math.max(pct, cat.impressions_count > 0 ? 6 : 0)}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 space-y-3">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-forest-950">
              <MapPin className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {t("analytics.geoChartHeading")}
            </h3>
            {!analytics.geographic_breakdown ||
            analytics.geographic_breakdown.length === 0 ? (
              <p className="text-xs text-forest-600">{t("analytics.noChartData")}</p>
            ) : (
              <div className="space-y-2.5">
                {analytics.geographic_breakdown.map((geo) => {
                  const maxListings = Math.max(
                    1,
                    ...(analytics.geographic_breakdown ?? []).map(
                      (g) => g.verified_listings_count
                    )
                  );
                  const pct = Math.round(
                    (geo.verified_listings_count / maxListings) * 100
                  );
                  return (
                    <div
                      key={`${geo.district}-${geo.state}`}
                      className="space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 text-forest-800">
                        <span className="font-medium">
                          {geo.district}, {geo.state}
                        </span>
                        <span className="shrink-0">
                          {geo.verified_listings_count} {t("analytics.listingsShort")} &bull;{" "}
                          {geo.impressions_count} {t("analytics.colImpressions")}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-200">
                        <div
                          className="h-full rounded-full bg-saffron-600"
                          style={{ width: `${Math.max(pct, 8)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Reproducible Synthetic Benchmark */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-saffron-600" />
            <h2 className="text-lg font-bold text-forest-950">
              {t("analytics.benchHeading")} (K={benchmark.k})
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-saffron-400/60 bg-saffron-50 px-3 py-0.5 text-xs font-semibold text-saffron-700">
            <Scale className="h-3.5 w-3.5" />
            {t("analytics.benchBadge")}
          </span>
        </div>

        <p className="text-xs text-forest-700">
          {localizeBackendNotice(language, benchmark.note)}
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ivory-200 text-xs text-forest-600">
                <th className="py-2.5 pr-4">{t("analytics.colMetric")}</th>
                <th className="py-2.5 px-4">{benchmark.baseline.system_name}</th>
                <th className="py-2.5 pl-4 text-emerald-800">
                  {benchmark.proposed.system_name}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-100 text-xs sm:text-sm">
              <tr>
                <td className="py-2.5 pr-4 font-medium">Precision@{benchmark.k}</td>
                <td className="py-2.5 px-4">{benchmark.baseline.precision_at_k}</td>
                <td className="py-2.5 pl-4 font-semibold text-emerald-700">
                  {benchmark.proposed.precision_at_k}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium">
                  {t("analytics.metricConstraint")}
                </td>
                <td className="py-2.5 px-4">
                  {benchmark.baseline.constraint_satisfaction_rate}
                </td>
                <td className="py-2.5 pl-4 font-semibold text-emerald-700">
                  {benchmark.proposed.constraint_satisfaction_rate}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium">
                  Mean Relevance (NDCG@{benchmark.k})
                </td>
                <td className="py-2.5 px-4">
                  {benchmark.baseline.mean_relevance_score}
                </td>
                <td className="py-2.5 pl-4 font-semibold text-emerald-700">
                  {benchmark.proposed.mean_relevance_score}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium">
                  {t("analytics.metricDiversity")}
                </td>
                <td className="py-2.5 px-4">
                  {benchmark.baseline.provider_exposure_diversity} (
                  {benchmark.baseline.unique_providers_surfaced}/
                  {benchmark.baseline.total_catalog_providers})
                </td>
                <td className="py-2.5 pl-4 font-semibold text-emerald-700">
                  {benchmark.proposed.provider_exposure_diversity} (
                  {benchmark.proposed.unique_providers_surfaced}/
                  {benchmark.proposed.total_catalog_providers})
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium">
                  {t("analytics.metricCoverage")}
                </td>
                <td className="py-2.5 px-4">
                  {benchmark.baseline.category_coverage}
                </td>
                <td className="py-2.5 pl-4 font-semibold text-emerald-700">
                  {benchmark.proposed.category_coverage}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium">
                  {t("analytics.metricHhi")}
                </td>
                <td className="py-2.5 px-4">
                  {benchmark.baseline.exposure_concentration_hhi}
                </td>
                <td
                  className={`py-2.5 pl-4 font-semibold ${
                    benchmark.proposed.exposure_concentration_hhi <=
                    benchmark.baseline.exposure_concentration_hhi
                      ? "text-emerald-700"
                      : "text-forest-950"
                  }`}
                >
                  {benchmark.proposed.exposure_concentration_hhi}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Interpretation Guide */}
        <section
          aria-labelledby="interpret-results-heading"
          className="mt-6 rounded-2xl border border-ivory-300 bg-ivory-50 p-5 sm:p-6 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0 text-forest-800" />
            <h3
              id="interpret-results-heading"
              className="text-base font-bold text-forest-950"
            >
              {t("analytics.interpretHeading")}
            </h3>
          </div>

          <ul className="space-y-2.5 text-xs leading-relaxed text-forest-800 sm:text-sm">
            <li>
              <strong>{t("analytics.interpret1Title")}</strong>{" "}
              {t("analytics.interpret1Body")}
            </li>
            <li>
              <strong>{t("analytics.interpret2Title")}</strong>{" "}
              {t("analytics.interpret2Body", {
                k: benchmark.k,
                pPrec: benchmark.proposed.precision_at_k,
                bPrec: benchmark.baseline.precision_at_k,
                pCsr: benchmark.proposed.constraint_satisfaction_rate,
                bCsr: benchmark.baseline.constraint_satisfaction_rate,
                pNdcg: benchmark.proposed.mean_relevance_score,
                bNdcg: benchmark.baseline.mean_relevance_score,
              })}
            </li>
            <li>
              <strong>
                {t("analytics.interpret3Title", {
                  bUniq: benchmark.baseline.unique_providers_surfaced,
                  bTotal: benchmark.baseline.total_catalog_providers,
                  pUniq: benchmark.proposed.unique_providers_surfaced,
                  pTotal: benchmark.proposed.total_catalog_providers,
                })}
              </strong>{" "}
              {t("analytics.interpret3Body", {
                bUniq: benchmark.baseline.unique_providers_surfaced,
                bTotal: benchmark.baseline.total_catalog_providers,
                pUniq: benchmark.proposed.unique_providers_surfaced,
                pTotal: benchmark.proposed.total_catalog_providers,
              })}
            </li>
            <li>
              <strong>
                {t("analytics.interpret4Title", {
                  pHhi: benchmark.proposed.exposure_concentration_hhi,
                  bHhi: benchmark.baseline.exposure_concentration_hhi,
                })}
              </strong>{" "}
              {t("analytics.interpret4Body", {
                pHhi: benchmark.proposed.exposure_concentration_hhi,
                bHhi: benchmark.baseline.exposure_concentration_hhi,
                bUniq: benchmark.baseline.unique_providers_surfaced,
                pUniq: benchmark.proposed.unique_providers_surfaced,
              })}
            </li>
            <li>
              <strong>{t("analytics.interpret5Title")}</strong>{" "}
              {t("analytics.interpret5Body", {
                eligProv: analytics.eligible_providers_count,
                surfProv: analytics.providers_receiving_recommendations,
              })}
            </li>
          </ul>
        </section>
      </section>
    </div>
  );
}
