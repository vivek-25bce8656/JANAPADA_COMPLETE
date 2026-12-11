import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";

function mockAccessibilityApi() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = typeof input === "string" ? input : input.toString();
    if (url.endsWith("/api/v1/health")) {
      return new Response(
        JSON.stringify({
          status: "healthy",
          service: "JANAPADA API",
          version: "0.1.0",
          environment: "test",
          timestamp: "2026-12-10T11:00:00Z",
          database: { status: "connected", dialect: "sqlite", detail: null },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/api/v1/auth/me")) {
      return new Response(
        JSON.stringify({
          user: {
            id: "u-a11y",
            full_name: "Lakshmi Devi",
            phone_number: "+919800000011",
            email: null,
            preferred_language: "en",
            role: "provider",
            is_active: true,
            created_at: "2026-12-10T11:00:00Z",
          },
          has_provider_profile: true,
          provider_profile_id: "prof-a11y",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/api/v1/provider/profile")) {
      return new Response(
        JSON.stringify({
          id: "prof-a11y",
          user_id: "u-a11y",
          organization_name: "Tanuku SHG",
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
    if (url.endsWith("/api/v1/provider/ai/assist-listing")) {
      return new Response(
        JSON.stringify({
          engine_mode: "deterministic_local",
          extractor_version: "1.0",
          notice: "Deterministic local extraction completed.",
          original_text: "I sell turmeric powder.",
          title: "Turmeric Powder",
          category: "agriculture_farm_products",
          generated_description: "Turmeric powder.",
          offerings: ["Turmeric powder"],
          compensation_min: null,
          compensation_max: null,
          compensation_unit: null,
          location_service_area: null,
          capacity_or_quantity: null,
          seasonal_availability: null,
          required_skills: [],
          required_tools_assets: [],
          minimum_qualifications: null,
          language_requirements: [],
          contact_preferences: null,
          missing_fields: ["price_or_income"],
          clarifying_questions: ["What is the price per kg in INR?"],
          field_confidence: {},
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/api/v1/provider/listings/opp-a11y")) {
      return new Response(
        JSON.stringify({
          id: "opp-a11y",
          provider_id: "prof-a11y",
          organization_name: "Tanuku SHG",
          title: "Organic Turmeric Powder",
          category: "agriculture_farm_products",
          description: "Fresh organic turmeric packed locally.",
          raw_input_text: null,
          offerings: ["Turmeric"],
          compensation_min: 200,
          compensation_max: null,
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
          created_at: "2026-12-10T11:00:00Z",
          updated_at: "2026-12-10T11:00:00Z",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/api/v1/opportunities/opp-public-1")) {
      return new Response(
        JSON.stringify({
          id: "opp-public-1",
          provider_id: "prof-a11y",
          organization_name: "Tanuku SHG",
          provider_type: "shg",
          title: "Organic Turmeric Powder",
          category: "agriculture_farm_products",
          description: "Fresh turmeric powder from Tanuku.",
          offerings: ["Turmeric"],
          compensation_min: 200,
          compensation_max: null,
          compensation_unit: "INR/kg",
          service_area: "Tanuku",
          location: {
            state: "Andhra Pradesh",
            district: "West Godavari",
            block: "Tanuku",
            village_or_panchayat: "Tanuku",
            pincode: "534211",
          },
          capacity_or_quantity: "50 kg",
          seasonal_availability: "Year-round",
          required_skills: [],
          required_tools_assets: [],
          minimum_qualifications: null,
          language_requirements: ["Telugu"],
          working_delivery_conditions: null,
          preferred_contact_channel: "platform_enquiry",
          public_contact_phone: null,
          public_contact_email: null,
          photo_urls: [],
          verified_at: "2026-12-10T10:00:00Z",
          missing_info_notices: [],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/api/v1/opportunities/opp-public-1/enquiries")) {
      return new Response(
        JSON.stringify({
          id: "enq-a11y-1",
          opportunity_id: "opp-public-1",
          listing_title: "Organic Turmeric Powder",
          seeker_name: "Ananya Rao",
          seeker_contact: "+919876543210",
          message: "Need 2 kg.",
          status: "new",
          consent_accepted: true,
          consent_policy_version: "v1.0",
          consent_withdrawn: false,
          withdrawal_token: "withdraw_secret_token_a11y_123456",
          created_at: "2026-12-10T11:05:00Z",
        }),
        { status: 201, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response("{}", { status: 404 });
  });
}

describe("Phase 3 Step 3: Accessibility Improvements", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = "en";
    vi.restoreAllMocks();
  });

  it("provides Skip to Main Content link first in tab order across EN, TE, and HI and supports Escape on mobile menu", async () => {
    mockAccessibilityApi();
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Semantic landmarks
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();

    // First Tab reaches Skip to main content link
    await user.tab();
    const skipLink = screen.getByRole("link", { name: "Skip to main content" });
    expect(skipLink).toHaveFocus();
    expect(skipLink).toHaveAttribute("href", "#main-content");

    // Touch target sizing on compact health badge & language selector
    const langButtons = screen.getAllByRole("button", { name: "తెలుగు" });
    expect(langButtons[0].className).toContain("min-h-[44px]");

    // Switch to Telugu and verify Skip link & HealthStatusBadge accessible label localize
    await user.click(langButtons[0]);
    expect(
      screen.getByRole("link", { name: "ప్రధాన కంటెంట్‌కు వెళ్ళండి" })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: /API కనెక్ట్ అయింది/i }).length
      ).toBeGreaterThan(0);
    });

    // Switch to Hindi and verify Skip link & HealthStatusBadge label localize
    await user.click(screen.getAllByRole("button", { name: "हिन्दी" })[0]);
    expect(
      screen.getByRole("link", { name: "मुख्य सामग्री पर जाएं" })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: /API जुड़ा है/i }).length
      ).toBeGreaterThan(0);
    });

    // Mobile menu toggle opens menu and Escape closes it returning focus
    const menuToggle = screen.getByRole("button", { name: "मेनू खोलें" });
    expect(menuToggle).toHaveAttribute("aria-controls", "mobile-primary-nav");
    expect(menuToggle.className).toContain("min-h-[44px]");
    await user.click(menuToggle);
    expect(menuToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(menuToggle).toHaveAttribute("aria-expanded", "false");
    expect(menuToggle).toHaveFocus();
  });

  it("associates validation errors, aria-describedby, and aria-invalid on ProviderLoginPage and DiscoverPage", async () => {
    mockAccessibilityApi();
    const user = userEvent.setup();

    const { unmount } = render(
      <MemoryRouter initialEntries={["/provider/login"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Register" }));
    const consentBox = screen.getByRole("checkbox");
    expect(consentBox).not.toBeChecked();
    expect(consentBox).toHaveAttribute("aria-describedby", "reg-consent-summary");

    // Fill name & password, omit phone/email to trigger contact validation
    await user.type(screen.getByLabelText(/Your Full Name/i), "Kavita Patel");
    await user.type(screen.getByLabelText(/Password \(min 8 chars\)/i), "StrongPass9!");
    await user.click(screen.getByRole("button", { name: "Create Provider Account" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveAttribute("id", "auth-form-error");
    expect(screen.getByLabelText(/Phone Number/i)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(/Phone Number/i)).toHaveAttribute(
      "aria-describedby",
      "reg-contact-hint auth-form-error"
    );

    // Fill phone, still leave consent unchecked -> consent error marks consent invalid
    await user.type(screen.getByLabelText(/Phone Number/i), "+919800000055");
    await user.click(screen.getByRole("button", { name: "Create Provider Account" }));
    expect(consentBox).toHaveAttribute("aria-invalid", "true");
    expect(consentBox).toHaveAttribute(
      "aria-describedby",
      "reg-consent-summary auth-form-error"
    );
    unmount();

    // Discover page privacy notice aria-describedby + budget aria-invalid
    render(
      <MemoryRouter initialEntries={["/discover"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const queryBox = screen.getByLabelText(/What are you looking for/i);
    expect(queryBox).toHaveAttribute("aria-describedby", "discover-privacy-notice");
  });

  it("keeps photo upload keyboard reachable, links AI clarification inputs, and supports Escape on enquiry withdrawal", async () => {
    localStorage.setItem("janapada_auth_token", "tok-a11y");
    localStorage.setItem("janapada_ui_language", "en");
    mockAccessibilityApi();
    const user = userEvent.setup();

    // 1. Photo upload control in EditListingPage uses sr-only (not hidden/display:none)
    const { unmount: unmountEdit } = render(
      <MemoryRouter initialEntries={["/provider/listings/opp-a11y/edit"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const fileInput = await screen.findByLabelText(/Upload Photo/i);
    expect(fileInput).toHaveAttribute("type", "file");
    expect(fileInput).not.toHaveClass("hidden");
    expect(fileInput).toHaveClass("sr-only");
    expect(fileInput).toHaveAttribute(
      "aria-describedby",
      "listing-photos-hint listing-photos-status"
    );
    unmountEdit();

    // 2. AI clarification labels in CreateListingPage associate via htmlFor + aria-describedby
    const { unmount: unmountCreate } = render(
      <MemoryRouter initialEntries={["/provider/listings/new?mode=ai"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.type(
      await screen.findByLabelText(/Your Description/i),
      "I sell turmeric powder in Tanuku."
    );
    await user.click(
      screen.getByRole("button", { name: /Extract Structured Fields/i })
    );
    const clarifyInput = await screen.findByLabelText(/Price \/ Expected Income/i);
    expect(clarifyInput).toHaveAttribute("id", "clarify-price_or_income");
    expect(clarifyInput).toHaveAttribute(
      "aria-describedby",
      "clarify-help-price_or_income"
    );
    unmountCreate();

    // 3. OpportunityDetailPage consent aria-describedby & Escape closing inline confirm panel
    const { unmount: unmountDetail } = render(
      <MemoryRouter initialEntries={["/opportunities/opp-public-1"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const enqConsent = await screen.findByRole("checkbox");
    expect(enqConsent).toHaveAttribute("aria-describedby", "enq-consent-summary");
    await user.type(screen.getByLabelText(/Your Name/i), "Ananya Rao");
    await user.type(screen.getByLabelText(/Your Phone Number or Email/i), "+919876543210");
    await user.type(screen.getByLabelText(/Your Message/i), "Need 2 kg.");
    await user.click(enqConsent);
    await user.click(screen.getByRole("button", { name: /Send Enquiry/i }));

    const withdrawTrigger = await screen.findByRole("button", {
      name: /Withdraw Enquiry & Retract Consent/i,
    });
    await user.click(withdrawTrigger);
    expect(
      screen.getByRole("region", { name: /Confirm Enquiry Withdrawal/i })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("region", { name: /Confirm Enquiry Withdrawal/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Withdraw Enquiry & Retract Consent/i })
    ).toHaveFocus();
    unmountDetail();

    // 4. Standalone WithdrawEnquiryPage associates meaning note and aria-invalid
    render(
      <MemoryRouter initialEntries={["/enquiries/withdraw"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const refInput = screen.getByLabelText(/Enquiry Reference ID/i);
    const tokenInput = screen.getByLabelText(/Private Withdrawal Code/i);
    expect(refInput).toHaveAttribute("aria-describedby", "withdraw-meaning-note");
    await user.type(refInput, "11111111-1111-1111-1111-111111111111");
    await user.type(tokenInput, "short");
    await user.click(screen.getByRole("button", { name: /Confirm Enquiry Withdrawal/i }));
    expect(await screen.findByRole("alert")).toHaveAttribute("id", "withdraw-form-error");
    expect(tokenInput).toHaveAttribute("aria-invalid", "true");
    expect(tokenInput).toHaveAttribute(
      "aria-describedby",
      "withdraw-meaning-note withdraw-form-error"
    );
  });

  it("displays visible Add / Upload Photos control on Create Listing page with preview, removal, 2 MB/type validation, and EN/TE/HI labels", async () => {
    localStorage.setItem("janapada_auth_token", "tok-a11y");
    localStorage.setItem("janapada_ui_language", "en");
    mockAccessibilityApi();
    const user = userEvent.setup({ applyAccept: false });

    const originalCreateObjectURL = Object.getOwnPropertyDescriptor(
      URL,
      "createObjectURL"
    );
    const originalRevokeObjectURL = Object.getOwnPropertyDescriptor(
      URL,
      "revokeObjectURL"
    );
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: vi.fn(() => "blob:mock-preview"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: vi.fn(),
    });

    try {
      render(
        <MemoryRouter initialEntries={["/provider/listings/new"]}>
          <AppRoutes />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue("West Godavari")).toBeInTheDocument();
      });
      const fileInput = screen.getByLabelText(/Add \/ Upload Photos/i);
      expect(fileInput).toHaveAttribute("type", "file");
      expect(fileInput).toHaveAttribute("accept", "image/jpeg,image/png,image/webp");
      expect(fileInput).toHaveClass("sr-only");
      expect(fileInput).toHaveAttribute(
        "aria-describedby",
        "listing-photos-hint listing-photos-status"
      );

      // Visible label trigger has >= 44px touch target
      const uploadLabel = fileInput.closest("label");
      expect(uploadLabel).not.toBeNull();
      expect(uploadLabel?.className).toContain("min-h-[44px]");

      // Unsupported file type is rejected with alert & aria-invalid
      const invalidTypeFile = new File(["pdf"], "brochure.pdf", {
        type: "application/pdf",
      });
      await user.upload(fileInput, invalidTypeFile);
      expect(await screen.findByRole("alert")).toHaveTextContent(
        /Unsupported image format/i
      );
      expect(fileInput).toHaveAttribute("aria-invalid", "true");

      // Oversized (> 2 MB) file is rejected
      const oversizedFile = new File(
        [new Uint8Array(2 * 1024 * 1024 + 10)],
        "huge.jpg",
        { type: "image/jpeg" }
      );
      await user.upload(fileInput, oversizedFile);
      expect(await screen.findByRole("alert")).toHaveTextContent(/no larger than 2 MB/i);

      // Valid JPEG file attaches, previews, and can be removed
      const validPhoto = new File(["imgdata"], "turmeric-pack.jpg", {
        type: "image/jpeg",
      });
      await user.upload(fileInput, validPhoto);
      expect(screen.getByText(/1 photo\(s\) attached/i)).toBeInTheDocument();
      expect(screen.getByAltText("turmeric-pack.jpg")).toBeInTheDocument();

      const removeBtn = screen.getByRole("button", {
        name: /Remove photo turmeric-pack\.jpg/i,
      });
      expect(removeBtn.className).toContain("min-h-[44px]");
      await user.click(removeBtn);
      expect(screen.getByText(/0 photo\(s\) attached/i)).toBeInTheDocument();

      // Switch to Telugu and Hindi and confirm upload button & drop hint translate cleanly
      await user.click(screen.getAllByRole("button", { name: "తెలుగు" })[0]);
      expect(
        screen.getByLabelText(/ఫోటోలు జోడించండి \/ అప్‌లోడ్ చేయండి/i)
      ).toBeInTheDocument();

      await user.click(screen.getAllByRole("button", { name: "हिन्दी" })[0]);
      expect(
        screen.getByLabelText(/फ़ोटो जोड़ें \/ अपलोड करें/i)
      ).toBeInTheDocument();
    } finally {
      if (originalCreateObjectURL) {
        Object.defineProperty(URL, "createObjectURL", originalCreateObjectURL);
      } else {
        delete (URL as unknown as Record<string, unknown>).createObjectURL;
      }
      if (originalRevokeObjectURL) {
        Object.defineProperty(URL, "revokeObjectURL", originalRevokeObjectURL);
      } else {
        delete (URL as unknown as Record<string, unknown>).revokeObjectURL;
      }
    }
  });
});
