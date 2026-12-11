import { useLanguage } from "../context/LanguageContext";
import { localizeStatusLabel } from "../i18n/translations";
import type { OpportunityStatus } from "../types/api";

const STATUS_STYLES: Record<string, string> = {
  draft: "border-ivory-400 bg-ivory-100 text-forest-800",
  submitted: "border-saffron-400/60 bg-saffron-50 text-saffron-700",
  under_review: "border-saffron-500/60 bg-saffron-100 text-saffron-700",
  verified: "border-emerald-600/40 bg-emerald-50 text-emerald-800",
  rejected: "border-red-300 bg-red-50 text-red-800",
  suspended: "border-red-400 bg-red-100 text-red-900",
  active: "border-emerald-600/40 bg-emerald-50 text-emerald-800",
  paused: "border-ivory-400 bg-ivory-200 text-forest-700",
  closed: "border-ivory-400 bg-ivory-200 text-forest-700",
};

export function StatusBadge({ status }: { status: OpportunityStatus }) {
  const { language } = useLanguage();
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.draft;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${style}`}
    >
      {localizeStatusLabel(language, status)}
    </span>
  );
}
