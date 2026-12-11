import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";

function mockHealthAndApi(
  handler: (url: string, init?: RequestInit) => Response | Promise<Response>
) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = typeof input === "string" ? input : input.toString();
    if (url.endsWith("/api/v1/health")) {
      return new Response(
        JSON.stringify({
          status: "healthy",
          service: "JANAPADA API",
          version: "0.1.0",
          environment: "test",
          timestamp: "2026-12-08T18:00:00Z",
          database: { status: "connected", dialect: "sqlite", detail: null },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return handler(url, init);
  });
}

describe("Provider Access Desk UI", () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("redirects unauthenticated users from provider dashboard to login", async () => {
    mockHealthAndApi(() => new Response("{}", { status: 404 }));

    render(
      <MemoryRouter initialEntries={["/provider/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", {
        name: /Sign in to Your Provider Desk/i,
      })
    ).toBeInTheDocument();
  });

  it("supports AI-assisted extraction, clarification display, and explicit approval gate", async () => {
    localStorage.setItem("janapada_auth_token", "test-token");
    localStorage.setItem("janapada_ui_language", "en");
    const user = userEvent.setup();

    mockHealthAndApi((url, init) => {
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(
          JSON.stringify({
            user: {
              id: "user-1",
              full_name: "Kavita Patel",
              phone_number: "+919800000001",
              email: null,
              preferred_language: "hi",
              role: "provider",
              is_active: true,
              created_at: "2026-12-08T18:00:00Z",
            },
            has_provider_profile: true,
            provider_profile_id: "prof-1",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/provider/profile")) {
        return new Response(
          JSON.stringify({
            id: "prof-1",
            user_id: "user-1",
            organization_name: "Narmada SHG",
            provider_type: "shg",
            enterprise_category: "Dairy",
            bio: null,
            preferred_language: "hi",
            contact_phone: "+919800000001",
            contact_email: null,
            whatsapp_number: null,
            show_phone_publicly: false,
            show_email_publicly: false,
            preferred_contact_channel: "platform_enquiry",
            service_area_description: "Ichhawar block",
            is_verified: false,
            location: {
              id: "loc-1",
              state: "Madhya Pradesh",
              district: "Sehore",
              block: "Ichhawar",
              village_or_panchayat: "Brijishnagar",
              pincode: "466115",
            },
            created_at: "2026-12-08T18:00:00Z",
            updated_at: "2026-12-08T18:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/provider/ai/assist-listing") && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            engine_mode: "deterministic_rule_based",
            extractor_version: "deterministic-rule-v1",
            external_llm_connected: false,
            notice: "Extracted using deterministic rule-based parsing.",
            original_text: "Fresh cow milk available daily in Ichhawar block.",
            title: "Fresh cow milk available daily in Ichhawar block",
            category: "dairy_allied_livelihoods",
            generated_description:
              "Fresh cow milk available daily in Ichhawar block.\n\nConfirmed Details:\n- Service area: Ichhawar, Sehore",
            offerings: [],
            compensation_min: null,
            compensation_max: null,
            compensation_unit: null,
            location_service_area: "Ichhawar, Sehore",
            capacity_or_quantity: null,
            seasonal_availability: null,
            required_skills: [],
            required_tools_assets: [],
            minimum_qualifications: null,
            language_requirements: [],
            contact_preferences: null,
            missing_fields: ["price_or_income", "capacity_or_quantity"],
            clarifying_questions: [
              "What is the price, rate, or expected income?",
              "What quantity or stock is available?",
            ],
            field_confidence: { category: 0.75 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/provider/listings/new?mode=ai"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const textarea = await screen.findByLabelText(/Your Description/i);
    await user.type(textarea, "Fresh cow milk available daily in Ichhawar block.");
    await user.click(screen.getByRole("button", { name: /Extract Structured Fields/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Missing Information Needs Your Clarification/i)
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/Not specified \(not invented\)/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Continue to Full Form & Approve/i })
    );

    // Explicit approval checkbox must appear and block submit until checked
    const approvalBox = await screen.findByRole("checkbox", {
      name: /I have reviewed and approve this AI-assisted listing/i,
    });
    expect(approvalBox).not.toBeChecked();

    await user.click(
      screen.getByRole("button", { name: /Save & Submit for Review/i })
    );
    expect(
      await screen.findByText(/check the explicit approval box/i)
    ).toBeInTheDocument();
  });

  it("initializes AI-assisted listing language from Telugu provider profile and supports manual add/remove", async () => {
    localStorage.setItem("janapada_auth_token", "test-token");
    localStorage.setItem("janapada_ui_language", "en");
    const user = userEvent.setup();

    mockHealthAndApi((url, init) => {
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(
          JSON.stringify({
            user: {
              id: "user-te",
              full_name: "Lakshmi Devi",
              phone_number: "+919800000099",
              email: null,
              preferred_language: "te",
              role: "provider",
              is_active: true,
              created_at: "2026-12-10T01:00:00Z",
            },
            has_provider_profile: true,
            provider_profile_id: "prof-te",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/provider/profile")) {
        return new Response(
          JSON.stringify({
            id: "prof-te",
            user_id: "user-te",
            organization_name: "Tanuku Turmeric SHG",
            provider_type: "shg",
            enterprise_category: "Spices",
            bio: null,
            preferred_language: "te",
            contact_phone: "+919800000099",
            contact_email: null,
            whatsapp_number: null,
            show_phone_publicly: false,
            show_email_publicly: false,
            preferred_contact_channel: "platform_enquiry",
            service_area_description: "Tanuku",
            is_verified: false,
            location: {
              id: "loc-te",
              state: "Andhra Pradesh",
              district: "West Godavari",
              block: "Tanuku",
              village_or_panchayat: null,
              pincode: null,
            },
            created_at: "2026-12-10T01:00:00Z",
            updated_at: "2026-12-10T01:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/provider/ai/assist-listing") && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            engine_mode: "deterministic_rule_based",
            extractor_version: "deterministic-rule-v1",
            external_llm_connected: false,
            notice: "Extracted using deterministic rule-based parsing.",
            original_text: "I sell turmeric powder in Tanuku.",
            title: "I sell turmeric powder in Tanuku",
            category: "agriculture_farm_products",
            generated_description:
              "I sell turmeric powder in Tanuku.\n\nConfirmed Details:\n- Service area: Tanuku, West Godavari",
            offerings: [],
            compensation_min: null,
            compensation_max: null,
            compensation_unit: null,
            location_service_area: "Tanuku, West Godavari",
            capacity_or_quantity: null,
            seasonal_availability: null,
            required_skills: [],
            required_tools_assets: [],
            minimum_qualifications: null,
            language_requirements: [],
            contact_preferences: null,
            missing_fields: ["price_or_income", "language_requirements"],
            clarifying_questions: ["What price?", "Which languages?"],
            field_confidence: { category: 0.75 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/provider/listings/new?mode=ai"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const textarea = await screen.findByLabelText(/Your Description/i);
    await user.type(textarea, "I sell turmeric powder in Tanuku.");
    await user.click(screen.getByRole("button", { name: /Extract Structured Fields/i }));

    // Must NOT claim AI extracted a language when it did not
    expect(
      await screen.findByText(/Not stated in description/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Form will start with your profile language \(Telugu\)/i)
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Continue to Full Form & Approve/i })
    );

    const langInput = await screen.findByLabelText(/Language Requirements/i);
    expect(langInput).toHaveValue("Telugu");

    // Manual add and remove
    await user.click(screen.getByRole("button", { name: "Add English" }));
    expect(langInput).toHaveValue("Telugu, English");
    await user.click(screen.getByRole("button", { name: "Remove Telugu" }));
    expect(langInput).toHaveValue("English");
  });

  it.each([
    { code: "hi", expected: "Hindi", label: "Hindi" },
    { code: "en", expected: "English", label: "English" },
    { code: "", expected: "", label: "missing" },
  ])(
    "handles $label provider language preference safely without inventing a language",
    async ({ code, expected }) => {
      localStorage.setItem("janapada_auth_token", "test-token");
      localStorage.setItem("janapada_ui_language", "en");
      const user = userEvent.setup();

      mockHealthAndApi((url, init) => {
        if (url.endsWith("/api/v1/auth/me")) {
          return new Response(
            JSON.stringify({
              user: {
                id: "user-lang",
                full_name: "Provider User",
                phone_number: "+919800000088",
                email: null,
                preferred_language: code,
                role: "provider",
                is_active: true,
                created_at: "2026-12-10T01:00:00Z",
              },
              has_provider_profile: true,
              provider_profile_id: "prof-lang",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        if (url.endsWith("/api/v1/provider/profile")) {
          return new Response(
            JSON.stringify({
              id: "prof-lang",
              user_id: "user-lang",
              organization_name: "Rural Collective",
              provider_type: "fpo",
              enterprise_category: null,
              bio: null,
              preferred_language: code,
              contact_phone: "+919800000088",
              contact_email: null,
              whatsapp_number: null,
              show_phone_publicly: false,
              show_email_publicly: false,
              preferred_contact_channel: "platform_enquiry",
              service_area_description: null,
              is_verified: false,
              location: {
                id: "loc-lang",
                state: "Andhra Pradesh",
                district: "Guntur",
                block: null,
                village_or_panchayat: null,
                pincode: null,
              },
              created_at: "2026-12-10T01:00:00Z",
              updated_at: "2026-12-10T01:00:00Z",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        if (url.endsWith("/api/v1/provider/ai/assist-listing") && init?.method === "POST") {
          return new Response(
            JSON.stringify({
              engine_mode: "deterministic_rule_based",
              extractor_version: "deterministic-rule-v1",
              external_llm_connected: false,
              notice: "Extracted using deterministic rule-based parsing.",
              original_text: "I sell organic honey in Guntur.",
              title: "I sell organic honey in Guntur",
              category: "agriculture_farm_products",
              generated_description: "I sell organic honey in Guntur.",
              offerings: [],
              compensation_min: null,
              compensation_max: null,
              compensation_unit: null,
              location_service_area: "Guntur",
              capacity_or_quantity: null,
              seasonal_availability: null,
              required_skills: [],
              required_tools_assets: [],
              minimum_qualifications: null,
              language_requirements: [],
              contact_preferences: null,
              missing_fields: ["language_requirements"],
              clarifying_questions: ["Which languages?"],
              field_confidence: { category: 0.75 },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        return new Response("{}", { status: 404 });
      });

      render(
        <MemoryRouter initialEntries={["/provider/listings/new?mode=ai"]}>
          <AppRoutes />
        </MemoryRouter>
      );

      const textarea = await screen.findByLabelText(/Your Description/i);
      await user.type(textarea, "I sell organic honey in Guntur.");
      await user.click(screen.getByRole("button", { name: /Extract Structured Fields/i }));
      await user.click(
        await screen.findByRole("button", { name: /Continue to Full Form & Approve/i })
      );

      const langInput = await screen.findByLabelText(/Language Requirements/i);
      expect(langInput).toHaveValue(expected);
    }
  );

  it("preserves existing saved language requirements when editing a listing", async () => {
    localStorage.setItem("janapada_auth_token", "test-token");
    localStorage.setItem("janapada_ui_language", "en");

    mockHealthAndApi((url) => {
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(
          JSON.stringify({
            user: {
              id: "user-te",
              full_name: "Lakshmi Devi",
              phone_number: "+919800000099",
              email: null,
              preferred_language: "te",
              role: "provider",
              is_active: true,
              created_at: "2026-12-10T01:00:00Z",
            },
            has_provider_profile: true,
            provider_profile_id: "prof-te",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/provider/listings/opp-edit-1")) {
        return new Response(
          JSON.stringify({
            id: "opp-edit-1",
            provider_id: "prof-te",
            organization_name: "Tanuku Turmeric SHG",
            title: "Saved Spice Listing",
            category: "agriculture_farm_products",
            description: "Turmeric powder packed in Tanuku.",
            raw_input_text: null,
            offerings: [],
            compensation_min: 450,
            compensation_max: null,
            compensation_unit: "INR/kg",
            service_area: "Tanuku",
            location: null,
            capacity_or_quantity: null,
            seasonal_availability: null,
            required_skills: [],
            required_tools_assets: [],
            minimum_qualifications: null,
            language_requirements: ["Kannada", "English"],
            working_delivery_conditions: null,
            enquiry_preferences: { preferred_channel: "platform_enquiry" },
            photo_urls: [],
            status: "draft",
            ai_assisted: false,
            ai_approved_by_provider: false,
            ai_approved_at: null,
            submitted_at: null,
            verified_at: null,
            verification_feedback: null,
            is_archived: false,
            archived_at: null,
            view_count: 0,
            enquiry_count: 0,
            created_at: "2026-12-10T01:00:00Z",
            updated_at: "2026-12-10T01:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/provider/listings/opp-edit-1/edit"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const langInput = await screen.findByLabelText(/Language Requirements/i);
    expect(langInput).toHaveValue("Kannada, English");
  });
});
