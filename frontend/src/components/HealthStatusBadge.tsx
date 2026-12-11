import { useCallback, useEffect, useState } from "react";
import { Activity, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";
import { useOptionalHealth } from "../context/HealthContext";
import { useLanguage } from "../context/LanguageContext";
import { fetchHealthStatus } from "../services/api";
import type { HealthCheckResponse } from "../types/api";

interface HealthStatusBadgeProps {
  variant?: "compact" | "detailed";
}

export function HealthStatusBadge({
  variant = "compact",
}: HealthStatusBadgeProps) {
  const { t } = useLanguage();
  const sharedHealth = useOptionalHealth();
  const [localHealth, setLocalHealth] = useState<HealthCheckResponse | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localLoading, setLocalLoading] = useState<boolean>(!sharedHealth);

  const checkLocalHealth = useCallback(
    async (signal?: AbortSignal, force = false) => {
      setLocalLoading(true);
      setLocalError(null);
      try {
        const result = await fetchHealthStatus(signal, { force });
        setLocalHealth(result);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setLocalHealth(null);
        setLocalError(err instanceof Error ? err.message : "Health check failed.");
      } finally {
        setLocalLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (sharedHealth) return;
    const controller = new AbortController();
    void checkLocalHealth(controller.signal, false);
    return () => controller.abort();
  }, [checkLocalHealth, sharedHealth]);

  const health = sharedHealth ? sharedHealth.health : localHealth;
  const error = sharedHealth ? sharedHealth.error : localError;
  const loading = sharedHealth ? sharedHealth.loading : localLoading;
  const isOnline = sharedHealth ? sharedHealth.isOnline : true;
  const triggerRefresh = () => {
    if (sharedHealth) {
      void sharedHealth.checkHealth(true);
    } else {
      void checkLocalHealth(undefined, true);
    }
  };

  const isHealthy = isOnline && health?.status === "healthy";

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={triggerRefresh}
        title={error ?? `API: ${health?.status ?? "checking"} (click to refresh)`}
        aria-label={
          loading
            ? t("health.ariaChecking")
            : isHealthy
            ? t("health.ariaConnected")
            : t("health.ariaOffline")
        }
        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition-colors ${
          loading
            ? "border-ivory-300 bg-ivory-50 text-forest-700"
            : isHealthy
            ? "border-emerald-600/30 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70"
            : "border-saffron-500/40 bg-saffron-50 text-saffron-700 hover:bg-saffron-100"
        }`}
      >
        {loading ? (
          <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : isHealthy ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        ) : (
          <AlertCircle className="h-3.5 w-3.5 text-saffron-600" aria-hidden="true" />
        )}
        <span>
          {loading
            ? t("health.checking")
            : isHealthy
            ? t("health.connected")
            : t("health.offline")}
        </span>
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              loading
                ? "bg-ivory-200 text-forest-700"
                : isHealthy
                ? "bg-emerald-50 text-emerald-700"
                : "bg-saffron-100 text-saffron-700"
            }`}
          >
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-forest-900">
              {t("health.title")}
            </h3>
            <p className="text-xs text-forest-600">{t("health.subtitle")}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={triggerRefresh}
          disabled={loading}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-xs font-medium text-forest-800 hover:bg-ivory-200 disabled:opacity-50 transition-colors"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {error ? t("common.retry") : t("common.refresh")}
        </button>
      </div>

      {loading && !health ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl bg-ivory-50 px-4 py-3 text-xs text-forest-700"
        >
          {t("health.connecting")}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-saffron-500/30 bg-saffron-50 px-4 py-3 text-xs text-saffron-700"
        >
          <p className="font-semibold">{t("health.unavailable")}</p>
          <p className="mt-1">{error}</p>
        </div>
      ) : health ? (
        <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
            <dt className="text-forest-600">{t("health.apiStatus")}</dt>
            <dd className="mt-1 font-semibold capitalize text-emerald-700">
              {health.status}
            </dd>
          </div>
          <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
            <dt className="text-forest-600">{t("health.database")}</dt>
            <dd className="mt-1 font-semibold text-forest-900">
              {health.database.status} ({health.database.dialect})
            </dd>
          </div>
          <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
            <dt className="text-forest-600">{t("health.version")}</dt>
            <dd className="mt-1 font-semibold text-forest-900">
              v{health.version}
            </dd>
          </div>
          <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
            <dt className="text-forest-600">{t("health.environment")}</dt>
            <dd className="mt-1 font-semibold capitalize text-forest-900">
              {health.environment}
            </dd>
          </div>
        </dl>
      ) : null}
    </div>
  );
}
