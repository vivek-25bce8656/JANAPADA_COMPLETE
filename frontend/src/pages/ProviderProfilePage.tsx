import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Save } from "lucide-react";
import {
  PREFERRED_LANGUAGES,
  PROVIDER_TYPES,
} from "../constants/providerOptions";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { localizeApiError, localizeProviderType } from "../i18n/translations";
import {
  ApiRequestError,
  fetchProviderProfile,
  saveProviderProfile,
} from "../services/api";
import type { ProviderType } from "../types/api";

export function ProviderProfilePage() {
  const { token, user, setHasProviderProfile } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [organizationName, setOrganizationName] = useState("");
  const [providerType, setProviderType] = useState<ProviderType>("producer");
  const [enterpriseCategory, setEnterpriseCategory] = useState("");
  const [bio, setBio] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState(
    user?.preferred_language ?? "hi"
  );
  const [contactPhone, setContactPhone] = useState(user?.phone_number ?? "");
  const [contactEmail, setContactEmail] = useState(user?.email ?? "");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [showPhonePublicly, setShowPhonePublicly] = useState(false);
  const [showEmailPublicly, setShowEmailPublicly] = useState(false);
  const [preferredContactChannel, setPreferredContactChannel] = useState<
    "platform_enquiry" | "phone" | "whatsapp" | "email"
  >("platform_enquiry");
  const [serviceAreaDescription, setServiceAreaDescription] = useState("");
  const [stateName, setStateName] = useState("");
  const [district, setDistrict] = useState("");
  const [block, setBlock] = useState("");
  const [village, setVillage] = useState("");
  const [pincode, setPincode] = useState("");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const profile = await fetchProviderProfile(token!);
        if (cancelled) return;
        setOrganizationName(profile.organization_name);
        setProviderType(profile.provider_type);
        setEnterpriseCategory(profile.enterprise_category ?? "");
        setBio(profile.bio ?? "");
        setPreferredLanguage(profile.preferred_language);
        setContactPhone(profile.contact_phone ?? "");
        setContactEmail(profile.contact_email ?? "");
        setWhatsappNumber(profile.whatsapp_number ?? "");
        setShowPhonePublicly(profile.show_phone_publicly);
        setShowEmailPublicly(profile.show_email_publicly);
        setPreferredContactChannel(profile.preferred_contact_channel);
        setServiceAreaDescription(profile.service_area_description ?? "");
        if (profile.location) {
          setStateName(profile.location.state);
          setDistrict(profile.location.district);
          setBlock(profile.location.block ?? "");
          setVillage(profile.location.village_or_panchayat ?? "");
          setPincode(profile.location.pincode ?? "");
        }
      } catch (err) {
        if (!(err instanceof ApiRequestError && err.status === 404)) {
          if (!cancelled) {
            setError(
              err instanceof ApiRequestError
                ? localizeApiError(language, err.message, err.code)
                : err instanceof Error
                ? localizeApiError(language, err.message)
                : localizeApiError(language, "Could not load profile.")
            );
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [language, token]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      await saveProviderProfile(token, {
        organization_name: organizationName.trim(),
        provider_type: providerType,
        enterprise_category: enterpriseCategory.trim() || null,
        bio: bio.trim() || null,
        preferred_language: preferredLanguage,
        contact_phone: contactPhone.trim() || null,
        contact_email: contactEmail.trim() || null,
        whatsapp_number: whatsappNumber.trim() || null,
        show_phone_publicly: showPhonePublicly,
        show_email_publicly: showEmailPublicly,
        preferred_contact_channel: preferredContactChannel,
        service_area_description: serviceAreaDescription.trim() || null,
        location: {
          state: stateName.trim(),
          district: district.trim(),
          block: block.trim() || null,
          village_or_panchayat: village.trim() || null,
          pincode: pincode.trim() || null,
        },
      });
      setHasProviderProfile(true);
      setSuccess(t("profile.savedMsg"));
      navigate("/provider/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? localizeApiError(language, err.message, err.code)
          : err instanceof Error
          ? localizeApiError(language, err.message)
          : localizeApiError(language, "Failed to save profile.")
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-4xl px-4 py-12 text-sm text-forest-700"
      >
        {t("common.loading")}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {t("dash.eyebrow")}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-forest-950">
          {t("profile.heading")}
        </h1>
        <p className="mt-1 text-sm text-forest-700">{t("profile.subtitle")}</p>
      </div>

      {error && (
        <div
          id="profile-form-error"
          role="alert"
          aria-live="assertive"
          className="mb-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-xl border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {success}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
        <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-base font-bold text-forest-950">
            {t("profile.sectionEnterprise")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="prof-org" className="block text-sm font-medium text-forest-900">
                {t("profile.orgNameLabel")}
              </label>
              <input
                id="prof-org"
                type="text"
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder={t("profile.orgNamePlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-type" className="block text-sm font-medium text-forest-900">
                {t("profile.providerTypeLabel")}
              </label>
              <select
                id="prof-type"
                value={providerType}
                onChange={(e) => setProviderType(e.target.value as ProviderType)}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                {PROVIDER_TYPES.map((pt) => (
                  <option key={pt.value} value={pt.value}>
                    {localizeProviderType(language, pt.value, pt.label)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-cat" className="block text-sm font-medium text-forest-900">
                {t("profile.entCategoryLabel")}
              </label>
              <input
                id="prof-cat"
                type="text"
                value={enterpriseCategory}
                onChange={(e) => setEnterpriseCategory(e.target.value)}
                placeholder={t("profile.entCategoryPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-lang" className="block text-sm font-medium text-forest-900">
                {t("profile.preferredLangLabel")}
              </label>
              <select
                id="prof-lang"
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
              <label htmlFor="prof-area" className="block text-sm font-medium text-forest-900">
                {t("profile.serviceAreaLabel")}
              </label>
              <input
                id="prof-area"
                type="text"
                value={serviceAreaDescription}
                onChange={(e) => setServiceAreaDescription(e.target.value)}
                placeholder={t("profile.serviceAreaPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-bio" className="block text-sm font-medium text-forest-900">
                {t("profile.aboutWorkLabel")}
              </label>
              <textarea
                id="prof-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={t("profile.aboutWorkPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-base font-bold text-forest-950">
            {t("profile.sectionLocation")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prof-state" className="block text-sm font-medium text-forest-900">
                {t("profile.stateReqLabel")}
              </label>
              <input
                id="prof-state"
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g., Madhya Pradesh"
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-district" className="block text-sm font-medium text-forest-900">
                {t("profile.districtReqLabel")}
              </label>
              <input
                id="prof-district"
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g., Sehore"
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-block" className="block text-sm font-medium text-forest-900">
                {t("form.blockLabel")}
              </label>
              <input
                id="prof-block"
                type="text"
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                placeholder="e.g., Ichhawar"
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="prof-village" className="block text-sm font-medium text-forest-900">
                {t("profile.villageGramLabel")}
              </label>
              <input
                id="prof-village"
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g., Brijishnagar"
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-pincode" className="block text-sm font-medium text-forest-900">
                {t("form.pincodeLabel")}
              </label>
              <input
                id="prof-pincode"
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="e.g., 466115"
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-700" />
            <h2 className="text-base font-bold text-forest-950">
              {t("profile.sectionContactPrivacy")}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prof-phone" className="block text-sm font-medium text-forest-900">
                {t("profile.contactPhoneLabel")}
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-email" className="block text-sm font-medium text-forest-900">
                {t("profile.contactEmailLabel")}
              </label>
              <input
                id="prof-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-channel" className="block text-sm font-medium text-forest-900">
                {t("profile.preferredChannelLabel")}
              </label>
              <select
                id="prof-channel"
                value={preferredContactChannel}
                onChange={(e) =>
                  setPreferredContactChannel(
                    e.target.value as
                      | "platform_enquiry"
                      | "phone"
                      | "whatsapp"
                      | "email"
                  )
                }
                className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-forest-950 focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                <option value="platform_enquiry">{t("profile.channelPrivateOnly")}</option>
                <option value="phone">{t("form.contactPhone")}</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">{t("profile.channelEmail")}</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 rounded-xl bg-ivory-50 p-4 border border-ivory-200 text-sm">
            <label className="flex min-h-[44px] items-center gap-2.5 text-forest-900 cursor-pointer">
              <input
                type="checkbox"
                checked={showPhonePublicly}
                onChange={(e) => setShowPhonePublicly(e.target.checked)}
                className="h-5 w-5 rounded border-forest-400 text-emerald-700"
              />
              {t("profile.showPhoneCheck")}
            </label>
            <label className="flex min-h-[44px] items-center gap-2.5 text-forest-900 cursor-pointer">
              <input
                type="checkbox"
                checked={showEmailPublicly}
                onChange={(e) => setShowEmailPublicly(e.target.checked)}
                className="h-5 w-5 rounded border-forest-400 text-emerald-700"
              />
              {t("profile.showEmailCheck")}
            </label>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-semibold text-white hover:bg-forest-950 disabled:opacity-50 transition-colors"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? t("profile.savingBtn") : t("profile.saveBtn")}
          </button>
        </div>
      </form>
    </div>
  );
}
