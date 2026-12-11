import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  FileSpreadsheet,
  Hammer,
  Languages,
  Milk,
  ShieldCheck,
  Sparkles,
  Tractor,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { HealthStatusBadge } from "../components/HealthStatusBadge";
import { useLanguage } from "../context/LanguageContext";
import { getLocalizedCategoryLabel } from "../i18n/translations";

const PILLARS = [
  {
    icon: FileSpreadsheet,
    titleKey: "home.pillar1Title",
    descKey: "home.pillar1Desc",
  },
  {
    icon: Compass,
    titleKey: "home.pillar2Title",
    descKey: "home.pillar2Desc",
  },
  {
    icon: Users,
    titleKey: "home.pillar3Title",
    descKey: "home.pillar3Desc",
  },
  {
    icon: Languages,
    titleKey: "home.pillar4Title",
    descKey: "home.pillar4Desc",
  },
];

const FOUNDATION_READY = [
  "home.milestone1",
  "home.milestone2",
  "home.milestone3",
  "home.milestone4",
];

const HOME_SECTORS = [
  { key: "agriculture_farm_products", icon: Tractor },
  { key: "dairy_allied_livelihoods", icon: Milk },
  { key: "arts_handicrafts", icon: Sparkles },
  { key: "rural_experiences_tourism", icon: Compass },
  { key: "traditional_food", icon: UtensilsCrossed },
  { key: "training_skill_opportunities", icon: Hammer },
  { key: "local_services", icon: Briefcase },
];

const HOW_IT_WORKS = [
  { step: "01", titleKey: "home.howStep1Title", descKey: "home.howStep1Desc" },
  { step: "02", titleKey: "home.howStep2Title", descKey: "home.howStep2Desc" },
  { step: "03", titleKey: "home.howStep3Title", descKey: "home.howStep3Desc" },
];

export function HomePage() {
  const { language, t } = useLanguage();

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-ivory-300 bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 text-ivory-100">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-saffron-400/40 bg-forest-900/70 px-3.5 py-1 text-xs font-medium text-saffron-100">
                <span className="h-2 w-2 rounded-full bg-saffron-400" />
                {t("home.badge")}
              </div>
              <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {t("home.heroTitleStart")}{" "}
                <span className="text-saffron-400">{t("home.heroTitleAccent")}</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ivory-200 sm:text-lg">
                {t("home.heroDesc")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/discover"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                >
                  {t("home.ctaFind")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/provider/login"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-ivory-300/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
                >
                  {t("home.ctaProviderDesk")}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HealthStatusBadge variant="detailed" />
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {t("home.pillarsEyebrow")}
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-forest-950 sm:text-3xl">
            {t("home.pillarsHeading")}
          </h2>
          <p className="mt-2 text-sm text-forest-700 sm:text-base">
            {t("home.pillarsSubtitle")}
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.titleKey}
                className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft transition-shadow hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-forest-950">
                  {t(pillar.titleKey)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-forest-700">
                  {t(pillar.descKey)}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* How JANAPADA Works */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {t("home.howEyebrow")}
          </p>
          <h2 className="mt-1 font-serif text-xl font-bold text-forest-950 sm:text-2xl">
            {t("home.howHeading")}
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-ivory-200 bg-ivory-50 p-5"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-forest-900 text-xs font-bold text-saffron-400">
                  {item.step}
                </span>
                <h3 className="mt-3 text-sm font-bold text-forest-950">
                  {t(item.titleKey)}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-forest-700">
                  {t(item.descKey)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rural Livelihood Sectors */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {t("home.sectorsEyebrow")}
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-forest-950 sm:text-2xl">
              {t("home.sectorsHeading")}
            </h2>
          </div>
          <Link
            to="/opportunities"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
          >
            {t("home.browseDirectoryBtn")}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_SECTORS.map((sector) => {
            const Icon = sector.icon;
            return (
              <Link
                key={sector.key}
                to={`/discover?category=${encodeURIComponent(sector.key)}`}
                className="group rounded-xl border border-ivory-300 bg-white p-4 shadow-soft transition-colors hover:border-emerald-600/50 hover:bg-emerald-50/40"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest-900 text-saffron-400">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-forest-950 group-hover:text-emerald-800">
                    {getLocalizedCategoryLabel(language, sector.key)}
                  </h3>
                </div>
                <p className="mt-2 text-xs text-forest-700">
                  {t(`catSummary.${sector.key}`)}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Foundation Status */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-saffron-600">
                <ShieldCheck className="h-4 w-4" />
                {t("home.milestoneBadge")}
              </div>
              <h2 className="mt-2 text-xl font-bold text-forest-950 sm:text-2xl">
                {t("home.milestoneHeading")}
              </h2>
              <p className="mt-2 text-sm text-forest-700">
                {t("home.milestoneDesc")}
              </p>
            </div>
            <ul className="grid gap-2.5 sm:grid-cols-2 lg:max-w-xl">
              {FOUNDATION_READY.map((itemKey) => (
                <li
                  key={itemKey}
                  className="flex items-start gap-2 rounded-xl bg-ivory-50 px-3.5 py-2.5 text-xs font-medium text-forest-800 border border-ivory-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t(itemKey)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
