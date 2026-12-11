import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { AlertCircle, RefreshCw, ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import type { UserRole } from "../types/api";

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: UserRole[];
}) {
  const { token, user, loading, authError, sessionExpired, refreshAuth } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-forest-700"
      >
        {t("auth.checkingSession")}
      </div>
    );
  }

  if (token && !user && authError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <div
          role="alert"
          className="rounded-2xl border border-saffron-400 bg-saffron-50 p-6 shadow-soft space-y-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-saffron-700" />
            <div>
              <h1 className="text-base font-bold text-forest-950">
                {t("auth.verifyFailedTitle")}
              </h1>
              <p className="mt-1 text-sm text-forest-800">{authError}</p>
              <p className="mt-1 text-xs text-forest-700">
                {t("auth.verifyFailedNote")}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void refreshAuth()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-950 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              {t("auth.retryConnection")}
            </button>
            <Link
              to="/provider/login"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-ivory-300 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-100 transition-colors"
            >
              {t("auth.goToSignIn")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/provider/login"
        replace
        state={{ from: location.pathname, sessionExpired }}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackRoute =
      user.role === "admin"
        ? "/admin/listings"
        : user.role === "seeker"
        ? "/seeker/profile"
        : "/provider/dashboard";
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <div
          role="alert"
          className="rounded-2xl border border-saffron-400 bg-saffron-50 p-6 shadow-soft space-y-4"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-saffron-700" aria-hidden="true" />
            <div>
              <h1 className="text-base font-bold text-forest-950">
                {t("auth.roleRestrictedTitle")}
              </h1>
              <p className="mt-1 text-sm text-forest-800">
                {t("auth.roleRestrictedDesc")}
              </p>
            </div>
          </div>
          <Link
            to={fallbackRoute}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-950 transition-colors"
          >
            {t("auth.goToMyWorkspace")}
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
