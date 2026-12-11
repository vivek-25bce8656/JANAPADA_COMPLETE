import { Cpu, Database, Layers, Server } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const STACK_LAYERS = [
  {
    icon: Layers,
    titleKey: "about.layer1Title",
    techKey: "about.layer1Tech",
    descKey: "about.layer1Desc",
  },
  {
    icon: Server,
    titleKey: "about.layer2Title",
    techKey: "about.layer2Tech",
    descKey: "about.layer2Desc",
  },
  {
    icon: Database,
    titleKey: "about.layer3Title",
    techKey: "about.layer3Tech",
    descKey: "about.layer3Desc",
  },
  {
    icon: Cpu,
    titleKey: "about.layer4Title",
    techKey: "about.layer4Tech",
    descKey: "about.layer4Desc",
  },
];

export function AboutPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {t("about.eyebrow")}
        </p>
        <h1 className="mt-2 font-serif text-2xl font-bold text-forest-950 sm:text-3xl">
          {t("about.heading")}
        </h1>
        <p className="mt-2 text-sm text-forest-700 sm:text-base">
          {t("about.subtitle")}
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {STACK_LAYERS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.titleKey}
              className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-saffron-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-forest-950">
                    {t(item.titleKey)}
                  </h2>
                  <p className="text-xs font-medium text-emerald-700">
                    {t(item.techKey)}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-forest-700">
                {t(item.descKey)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
