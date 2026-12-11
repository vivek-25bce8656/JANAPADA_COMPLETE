import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import {
  localizeApiError,
  localizeBackendNotice,
  localizeSuggestedAction,
  translate,
} from "../i18n/translations";

function mockBasicApi(options?: { preferredLanguage?: string }) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = typeof input === "string" ? input : input.toString();
    if (url.endsWith("/api/v1/health")) {
      return new Response(
        JSON.stringify({
          status: "healthy",
          service: "JANAPADA API",
          version: "0.1.0",
          environment: "test",
          timestamp: "2026-12-10T10:30:00Z",
          database: { status: "connected", dialect: "sqlite", detail: null },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/api/v1/auth/me")) {
      return new Response(
        JSON.stringify({
          user: {
            id: "u-lang",
            full_name: "Lakshmi Devi",
            phone_number: "+919800000011",
            email: null,
            preferred_language: options?.preferredLanguage ?? "te",
            role: "provider",
            is_active: true,
            created_at: "2026-12-10T10:30:00Z",
          },
          has_provider_profile: false,
          provider_profile_id: null,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/api/v1/opportunities")) {
      return new Response("[]", {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (url.endsWith("/api/v1/discovery/analytics")) {
      return new Response(
        JSON.stringify({
          eligible_providers_count: 1,
          eligible_listings_count: 1,
          providers_receiving_recommendations: 1,
          total_impressions: 3,
          category_coverage_count: 1,
          total_supported_categories: 7,
          exposure_concentration_hhi: 1,
          provider_exposure_distribution: [
            {
              provider_id: "p1",
              organization_name: "Tanuku SHG",
              impressions_count: 3,
              share_percentage: 100,
            },
          ],
          data_disclaimer:
            "Metrics reflect genuine recorded database events only. No livelihood impact claims are inferred from impression counts alone.",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.includes("/api/v1/discovery/evaluation")) {
      return new Response(
        JSON.stringify({
          k: 3,
          note: "Calculated live from a reproducible synthetic benchmark dataset comparing a popularity/keyword baseline against the constraint-aware community ranking engine.",
          baseline: {
            system_name: "Baseline",
            precision_at_k: 0.4,
            constraint_satisfaction_rate: 0.6,
            mean_relevance_score: 0.55,
            provider_exposure_diversity: 1.0,
            unique_providers_surfaced: 7,
            total_catalog_providers: 7,
            category_coverage: 1.0,
            exposure_concentration_hhi: 0.157,
          },
          proposed: {
            system_name: "Proposed",
            precision_at_k: 0.9,
            constraint_satisfaction_rate: 1.0,
            mean_relevance_score: 0.92,
            provider_exposure_diversity: 0.857,
            unique_providers_surfaced: 6,
            total_catalog_providers: 7,
            category_coverage: 1.0,
            exposure_concentration_hhi: 0.1667,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/api/v1/provider/profile")) {
      return new Response(
        JSON.stringify({
          id: "prof-1",
          user_id: "u-lang",
          organization_name: "Tanuku Turmeric SHG",
          provider_type: "shg",
          enterprise_category: "Spices",
          bio: null,
          preferred_language: "te",
          contact_phone: "+919800000011",
          contact_email: null,
          whatsapp_number: null,
          show_phone_publicly: false,
          show_email_publicly: false,
          preferred_contact_channel: "platform_enquiry",
          service_area_description: "Tanuku",
          location: {
            state: "Andhra Pradesh",
            district: "West Godavari",
            block: "Tanuku",
            village_or_panchayat: "Tanuku",
            pincode: "534211",
          },
          verification_status: "verified",
          is_active: true,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/api/v1/provider/listings/list-1")) {
      return new Response(
        JSON.stringify({
          id: "list-1",
          provider_id: "prof-1",
          organization_name: "Tanuku Turmeric SHG",
          title: "Organic Turmeric Powder",
          category: "agriculture_farm_products",
          description: "Fresh turmeric powder.",
          offerings: ["Turmeric powder"],
          compensation_min: 180,
          compensation_max: 220,
          compensation_unit: "INR/kg",
          service_area: "Tanuku",
          location: null,
          capacity_or_quantity: "50 kg",
          seasonal_availability: "Year-round",
          required_skills: [],
          required_tools_assets: [],
          minimum_qualifications: null,
          language_requirements: ["Telugu"],
          working_delivery_conditions: null,
          enquiry_preferences: {},
          raw_input_text: null,
          ai_assisted: true,
          ai_approved_by_provider: false,
          status: "draft",
          verification_feedback: "Please add weight unit.",
          is_archived: false,
          photo_urls: [],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response("{}", { status: 404 });
  });
}

describe("Phase 3 Step 2: Multilingual Support (en, te, hi)", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = "en";
    vi.restoreAllMocks();
  });

  it("defaults guests to English, switches among English/Telugu/Hindi, updates html lang, and persists selection", async () => {
    mockBasicApi();
    const user = userEvent.setup();

    const { unmount } = render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Guest default is English
    expect(document.documentElement.lang).toBe("en");
    expect(
      screen.getByRole("link", { name: "Discover" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Find Rural Opportunities/i })
    ).toBeInTheDocument();

    // Switch to Telugu
    await user.click(screen.getByRole("button", { name: "తెలుగు" }));
    expect(document.documentElement.lang).toBe("te");
    expect(localStorage.getItem("janapada_ui_language")).toBe("te");
    expect(
      screen.getByRole("link", { name: "వెతకండి" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /గ్రామీణ అవకాశాలను కనుగొనండి/i })
    ).toBeInTheDocument();

    // Switch to Hindi
    await user.click(screen.getByRole("button", { name: "हिन्दी" }));
    expect(document.documentElement.lang).toBe("hi");
    expect(localStorage.getItem("janapada_ui_language")).toBe("hi");
    expect(
      screen.getByRole("link", { name: "खोजें" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /ग्रामीण अवसर खोजें/i })
    ).toBeInTheDocument();

    unmount();

    // Persistence across remount / refresh
    render(
      <MemoryRouter initialEntries={["/discover"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(document.documentElement.lang).toBe("hi");
    expect(
      screen.getByRole("heading", { name: /ग्रामीण अवसर खोजें/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/कृपया पासवर्ड या संवेदनशील निजी जानकारी दर्ज न करें/i)
    ).toBeInTheDocument();
  });

  it("initializes language from provider preferred_language without overriding explicit user selection", async () => {
    localStorage.setItem("janapada_auth_token", "tok-provider");
    mockBasicApi({ preferredLanguage: "te" });
    const user = userEvent.setup();

    const { unmount } = render(
      <MemoryRouter initialEntries={["/enquiries/withdraw"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Provider with preferred_language="te" initializes Telugu UI when no explicit choice exists
    await waitFor(() => {
      expect(document.documentElement.lang).toBe("te");
    });
    expect(
      screen.getByRole("heading", {
        name: /విచారణను ఉపసంహరించుకోండి & సమ్మతిని వెనక్కి తీసుకోండి/i,
      })
    ).toBeInTheDocument();

    // User explicitly switches to English in Navbar
    await user.click(screen.getByRole("button", { name: "English" }));
    expect(document.documentElement.lang).toBe("en");
    expect(localStorage.getItem("janapada_ui_language")).toBe("en");

    unmount();

    // Remount with user.preferred_language still "te" MUST keep explicit "en" choice
    render(
      <MemoryRouter initialEntries={["/enquiries/withdraw"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "Discover" })).toBeInTheDocument();
    });
    expect(document.documentElement.lang).toBe("en");
  });

  it("falls back safely to English for missing translation keys and translates consent/withdrawal notices", () => {
    expect(translate("te", "detail.enquiryConsentSummary")).toContain("ప్రొవైడర్");
    expect(translate("hi", "withdraw.meaning3")).toContain("पक्की खरीद");
    // Missing key in target language safely falls back to English or key string
    expect(translate("te", "non.existent.translation.key")).toBe(
      "non.existent.translation.key"
    );
  });

  it("localizes AboutPage, HomePage milestone, and OpportunitiesPage sector summaries in Telugu & Hindi", async () => {
    mockBasicApi();
    localStorage.setItem("janapada_ui_language", "te");

    const { unmount } = render(
      <MemoryRouter initialEntries={["/about"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /JANAPADA సాంకేతిక నిర్మాణం/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/ఫ్రంటెండ్ షెల్/i)).toBeInTheDocument();
    unmount();

    localStorage.setItem("janapada_ui_language", "hi");
    const { unmount: unmountHome } = render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /सभी मुख्य सेवाओं के लिए तैयार/i })
    ).toBeInTheDocument();
    unmountHome();

    render(
      <MemoryRouter initialEntries={["/opportunities"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/अचार, पापड़, गुड़, मोटे अनाज का आटा और SHG पारंपरिक व्यंजन/i)
      ).toBeInTheDocument();
    });
  });

  it("localizes DiscoveryAnalyticsPage, PreviewListingPage, Profile, and ListingForm secondary labels", async () => {
    localStorage.setItem("janapada_auth_token", "tok-provider");
    localStorage.setItem("janapada_ui_language", "te");
    mockBasicApi({ preferredLanguage: "te" });

    const { unmount } = render(
      <MemoryRouter initialEntries={["/discovery/analytics"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /ఈ ఫలితాలను ఎలా అర్థం చేసుకోవాలి/i })
      ).toBeInTheDocument();
    });
    expect(
      screen.getByText(/డేటాబేస్‌లో నమోదైన నిజమైన సంఘటనలను మాత్రమే/i)
    ).toBeInTheDocument();
    unmount();

    const { unmount: unmountPreview } = render(
      <MemoryRouter initialEntries={["/provider/listings/list-1/preview"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/AI-సహాయక డ్రాఫ్ట్‌కు మీ స్పష్టమైన ఆమోదం అవసరం/i)
      ).toBeInTheDocument();
    });
    expect(
      screen.getByRole("button", { name: /AI డ్రాఫ్ట్‌ను ఆమోదించండి/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/సేవలు & నైపుణ్యాలు/i)).toBeInTheDocument();
    unmountPreview();

    const { unmount: unmountProfile } = render(
      <MemoryRouter initialEntries={["/provider/profile"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByLabelText(/సంస్థ \/ వ్యాపార పేరు/i)
      ).toBeInTheDocument();
    });
    unmountProfile();

    localStorage.setItem("janapada_ui_language", "hi");
    render(
      <MemoryRouter initialEntries={["/provider/listings/new"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue("West Godavari")).toBeInTheDocument();
      expect(
        screen.getByLabelText(/प्रदान किए जाने वाले उत्पाद या सेवाएं/i)
      ).toBeInTheDocument();
      expect(
        screen.getByLabelText(/पूछताछ और संपर्क प्राथमिकता/i)
      ).toBeInTheDocument();
    });
  });

  it("localizes backend validation errors, discovery notices, missing-info notices, and withdrawal notices safely", () => {
    expect(
      localizeApiError("te", "Explicit consent is required.", "consent_required")
    ).toContain("సమ్మతి");
    expect(
      localizeApiError("hi", "Invalid credentials.", "invalid_credentials")
    ).toContain("लॉगिन विवरण सही नहीं हैं");

    expect(
      localizeBackendNotice(
        "te",
        "Explicitly confirms current stock and immediate availability (Ready today)."
      )
    ).toContain("తక్షణ లభ్యత");

    expect(
      localizeBackendNotice(
        "te",
        "Provider notes availability is subject to stock — confirm readiness before ordering."
      )
    ).toContain("స్టాక్");

    expect(
      localizeBackendNotice(
        "hi",
        "Immediate availability has not been explicitly confirmed by any matching provider (general descriptions such as 'year-round', 'seasonal', 'subject to stock availability', or unknown availability do not confirm current stock or immediate delivery). You can contact providers directly to confirm stock or choose a broader availability preference."
      )
    ).toContain("तत्काल स्टॉक");

    expect(
      localizeBackendNotice(
        "hi",
        "Your enquiry has been withdrawn and consent for sharing your details with this provider has been retracted. It will no longer appear as an active enquiry to the provider. This record and timestamp remain stored for audit transparency. Note: withdrawing an enquiry does not cancel a purchase, booking, or payment."
      )
    ).toContain("वापस ले ली गई");

    const localizedAction = localizeSuggestedAction("te", {
      action_key: "clear_availability",
      label: "Broaden availability",
      description: "See listings available year-round or seasonally and confirm immediate stock via enquiry.",
    });
    expect(localizedAction.label).toContain("లభ్యత");
    expect(localizedAction.description).toContain("విచారణ");

    // Unrecognized dynamic text must pass through untouched rather than inventing a translation
    const customFeedback = "Please upload another photo of the turmeric batch.";
    expect(localizeBackendNotice("hi", customFeedback)).toBe(customFeedback);
  });
});
