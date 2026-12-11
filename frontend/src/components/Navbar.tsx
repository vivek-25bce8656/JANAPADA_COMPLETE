import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, Sprout, UserCircle2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { UI_LANGUAGES } from "../i18n/translations";
import { HealthStatusBadge } from "./HealthStatusBadge";

const PUBLIC_NAV_ITEMS = [
  { to: "/", labelKey: "nav.overview" },
  { to: "/discover", labelKey: "nav.discover" },
  { to: "/opportunities", labelKey: "nav.opportunities" },
  { to: "/about", labelKey: "nav.architecture" },
];

const PROVIDER_NAV_ITEMS = [
  { to: "/provider/dashboard", labelKey: "nav.dashboard" },
  { to: "/provider/listings", labelKey: "nav.myListings" },
  { to: "/provider/enquiries", labelKey: "nav.enquiries" },
  { to: "/provider/profile", labelKey: "nav.profile" },
];

const ADMIN_NAV_ITEMS = [
  { to: "/admin/listings", labelKey: "nav.adminVerification" },
  { to: "/discovery/analytics", labelKey: "nav.analytics" },
];

const SEEKER_NAV_ITEMS = [
  { to: "/seeker/profile", labelKey: "nav.seekerProfile" },
];

function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t("nav.languageSelector")}
      className="inline-flex items-center rounded-lg border border-ivory-300 bg-ivory-50 p-0.5 text-xs"
    >
      {UI_LANGUAGES.map((item) => {
        const active = language === item.code;
        return (
          <button
            key={item.code}
            type="button"
            aria-pressed={active}
            onClick={() => setLanguage(item.code)}
            className={`inline-flex min-h-[44px] items-center rounded-md px-2.5 py-2 font-medium transition-colors ${
              active
                ? "bg-forest-900 text-white"
                : "text-forest-800 hover:bg-ivory-200"
            }`}
          >
            {item.nativeLabel}
          </button>
        );
      })}
    </div>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const roleNavItems = !user
    ? []
    : user.role === "admin"
    ? ADMIN_NAV_ITEMS
    : user.role === "seeker"
    ? SEEKER_NAV_ITEMS
    : PROVIDER_NAV_ITEMS;

  const navItems = [...PUBLIC_NAV_ITEMS, ...roleNavItems];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/provider/login");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-ivory-300/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-3 rounded-lg px-1"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-ivory-100 shadow-sm"
          >
            <Sprout className="h-5 w-5 text-saffron-400" aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-tight text-forest-950">
                JANAPADA
              </span>
              <span className="text-sm font-semibold text-emerald-700">
                जनपद
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-forest-600 sm:block">
              {t("brand.tagline")}
            </p>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-forest-900 text-white"
                    : "text-forest-800 hover:bg-ivory-200/70 hover:text-forest-950"
                }`
              }
            >
              {t(item.labelKey)}
            </NavLink>
          ))}

          <div className="ml-2 flex items-center gap-2 pl-2 border-l border-ivory-300">
            <LanguageSwitcher />
            <HealthStatusBadge variant="compact" />
            {user ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs font-semibold text-forest-900 hover:bg-ivory-200 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {t("nav.logout")}
              </button>
            ) : (
              <Link
                to="/provider/login"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <UserCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t("nav.providerDesk")}
              </Link>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <HealthStatusBadge variant="compact" />
          <button
            ref={mobileToggleRef}
            type="button"
            aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-nav"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ivory-300 text-forest-900 hover:bg-ivory-100"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="border-t border-ivory-200 bg-white px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-2">
            <div className="pb-2 border-b border-ivory-200">
              <LanguageSwitcher />
            </div>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-forest-900 text-white"
                      : "text-forest-800 hover:bg-ivory-100"
                  }`
                }
              >
                {t(item.labelKey)}
              </NavLink>
            ))}

            <div className="mt-2 border-t border-ivory-200 pt-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm font-semibold text-forest-900"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {t("nav.logout")} ({user.full_name})
                </button>
              ) : (
                <Link
                  to="/provider/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white"
                >
                  <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                  {t("nav.providerDesk")}
                </Link>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
