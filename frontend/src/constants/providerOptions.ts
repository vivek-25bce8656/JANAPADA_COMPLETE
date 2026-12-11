import type { OpportunityCategory, OpportunityStatus, ProviderType } from "../types/api";

export const OPPORTUNITY_CATEGORIES: Array<{
  value: OpportunityCategory;
  label: string;
}> = [
  { value: "agriculture_farm_products", label: "Agriculture and Farm Products" },
  { value: "dairy_allied_livelihoods", label: "Dairy and Allied Livelihoods" },
  { value: "traditional_food", label: "Traditional Food" },
  { value: "arts_handicrafts", label: "Arts and Handicrafts" },
  { value: "rural_experiences_tourism", label: "Rural Experiences and Tourism" },
  { value: "local_services", label: "Local Services" },
  { value: "training_skill_opportunities", label: "Training and Skill Opportunities" },
];

export const PROVIDER_TYPES: Array<{ value: ProviderType; label: string }> = [
  { value: "producer", label: "Rural Producer / Farmer" },
  { value: "fpo", label: "Farmer Producer Organization (FPO)" },
  { value: "shg", label: "Self-Help Group (SHG)" },
  { value: "artisan", label: "Artisan / Craftsperson" },
  { value: "dairy_enterprise", label: "Dairy / Livestock Enterprise" },
  { value: "traditional_food_maker", label: "Traditional Food Maker" },
  { value: "homestay_owner", label: "Rural Homestay / Tourism Host" },
  { value: "micro_enterprise", label: "Rural Micro-Enterprise" },
  { value: "msme", label: "MSME" },
  { value: "ngo", label: "NGO / Social Enterprise" },
  { value: "local_enterprise", label: "Local Service Enterprise" },
  { value: "individual", label: "Individual Provider" },
];

export const PREFERRED_LANGUAGES: Array<{ code: string; label: string }> = [
  { code: "hi", label: "Hindi (हिन्दी)" },
  { code: "en", label: "English" },
  { code: "mr", label: "Marathi (मराठी)" },
  { code: "ta", label: "Tamil (தமிழ்)" },
  { code: "te", label: "Telugu (తెలుగు)" },
  { code: "kn", label: "Kannada (ಕನ್ನಡ)" },
  { code: "bn", label: "Bengali (বাংলা)" },
  { code: "gu", label: "Gujarati (ગુજરાતી)" },
  { code: "or", label: "Odia (ଓଡ଼ିଆ)" },
  { code: "pa", label: "Punjabi (ਪੰਜਾਬੀ)" },
];

export const LANGUAGE_NAMES_BY_CODE: Record<string, string> = {
  hi: "Hindi",
  en: "English",
  mr: "Marathi",
  ta: "Tamil",
  te: "Telugu",
  kn: "Kannada",
  bn: "Bengali",
  gu: "Gujarati",
  or: "Odia",
  pa: "Punjabi",
};

export function resolveLanguageName(codeOrName: string | null | undefined): string {
  if (!codeOrName) {
    return "";
  }
  const trimmed = codeOrName.trim();
  if (!trimmed) {
    return "";
  }
  const lowered = trimmed.toLowerCase();
  if (lowered in LANGUAGE_NAMES_BY_CODE) {
    return LANGUAGE_NAMES_BY_CODE[lowered];
  }
  const matchedName = Object.values(LANGUAGE_NAMES_BY_CODE).find(
    (name) => name.toLowerCase() === lowered
  );
  return matchedName ?? trimmed;
}

export const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  OPPORTUNITY_CATEGORIES.map((item) => [item.value, item.label])
);

export const STATUS_LABELS: Record<OpportunityStatus, string> = {
  draft: "DRAFT",
  submitted: "SUBMITTED",
  under_review: "UNDER REVIEW",
  verified: "VERIFIED",
  rejected: "REJECTED",
  suspended: "SUSPENDED",
  active: "ACTIVE",
  paused: "PAUSED",
  closed: "CLOSED",
};
