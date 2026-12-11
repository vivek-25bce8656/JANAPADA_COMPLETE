import { Link } from "react-router-dom";
import { Sprout } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-ivory-300 bg-forest-950 text-ivory-200">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-800 text-saffron-400">
            <Sprout className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">
              JANAPADA (जनपद)
            </p>
            <p className="text-xs text-ivory-300">{t("brand.subtitle")}</p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <nav aria-label="Footer links" className="flex flex-wrap gap-4 text-xs text-ivory-200">
            <Link to="/discovery/analytics" className="hover:text-saffron-400 transition-colors">
              {t("nav.analytics")}
            </Link>
            <Link to="/enquiries/withdraw" className="hover:text-saffron-400 transition-colors">
              {t("withdraw.badge")}
            </Link>
          </nav>
          <p className="text-xs text-ivory-400">{t("footer.meta")}</p>
        </div>
      </div>
    </footer>
  );
}
