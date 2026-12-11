import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";

function mockPrivacyFetch(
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
          timestamp: "2026-12-10T01:30:00Z",
          database: { status: "connected", dialect: "sqlite", detail: null },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return handler(url, init);
  });
}

describe("Privacy & Consent UI Controls", () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("keeps registration consent unchecked by default, blocks without consent, and sends consent when checked", async () => {
    localStorage.setItem("janapada_ui_language", "en");
    const user = userEvent.setup();
    const captured: { body: Record<string, unknown> | null } = { body: null };

    mockPrivacyFetch((url, init) => {
      if (url.endsWith("/api/v1/auth/register") && init?.method === "POST") {
        captured.body = JSON.parse(String(init.body)) as Record<string, unknown>;
        return new Response(
          JSON.stringify({
            access_token: "tok-123",
            token_type: "bearer",
            expires_at: "2026-12-11T01:30:00Z",
            user: {
              id: "u1",
              full_name: "Kavita Patel",
              phone_number: "+919800000001",
              email: null,
              preferred_language: "te",
              role: "provider",
              is_active: true,
              consent_accepted: true,
              consent_accepted_at: "2026-12-10T01:30:00Z",
              consent_policy_version: "2026-12-v1",
              created_at: "2026-12-10T01:30:00Z",
            },
            has_provider_profile: false,
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.endsWith("/api/v1/provider/profile")) {
        return new Response("{}", { status: 404 });
      }
      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/provider/login"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /^Register$/i }));

    const consentBox = screen.getByRole("checkbox", {
      name: /I consent to JANAPADA collecting and storing my account and provider details/i,
    });
    expect(consentBox).not.toBeChecked();

    await user.type(screen.getByLabelText(/Your Full Name/i), "Kavita Patel");
    await user.type(screen.getByLabelText(/Phone Number/i), "+919800000001");
    await user.type(screen.getByLabelText(/Password/i), "StrongPass123!");

    await user.click(
      screen.getByRole("button", { name: /Create Provider Account/i })
    );

    expect(
      await screen.findByText(/accept the data collection consent notice/i)
    ).toBeInTheDocument();
    expect(captured.body).toBeNull();

    await user.click(consentBox);
    expect(consentBox).toBeChecked();
    await user.click(
      screen.getByRole("button", { name: /Create Provider Account/i })
    );

    expect(
      await screen.findByRole("heading", { name: /Rural Provider Profile/i })
    ).toBeInTheDocument();
    expect(captured.body?.consent_accepted).toBe(true);
    expect(captured.body?.consent_policy_version).toBe("2026-12-v1");
  });

  it("keeps enquiry consent unchecked by default, blocks without consent, and shows discovery privacy notice", async () => {
    const user = userEvent.setup();
    const capturedEnquiry: { body: Record<string, unknown> | null } = { body: null };

    mockPrivacyFetch((url, init) => {
      if (url.endsWith("/api/v1/opportunities/opp-1") && (!init || init.method !== "POST")) {
        return new Response(
          JSON.stringify({
            id: "opp-1",
            title: "Organic Turmeric Powder",
            category: "agriculture_farm_products",
            description: "Tanuku turmeric powder.",
            offerings: [],
            compensation_min: 250,
            compensation_max: 250,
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
            photo_urls: [],
            organization_name: "Tanuku Producer",
            provider_type: "producer",
            preferred_contact_channel: "platform_enquiry",
            public_contact_phone: null,
            public_contact_email: null,
            verified_at: "2026-12-10T01:00:00Z",
            missing_info_notices: [],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/opportunities/opp-1/enquiries") && init?.method === "POST") {
        capturedEnquiry.body = JSON.parse(String(init.body)) as Record<string, unknown>;
        return new Response(
          JSON.stringify({
            id: "enq-1",
            opportunity_id: "opp-1",
            listing_title: "Organic Turmeric Powder",
            seeker_name: "Ananya",
            seeker_contact: "+919877711122",
            message: "Interested in 5 kg.",
            status: "new",
            consent_accepted: true,
            consent_accepted_at: "2026-12-10T01:30:00Z",
            consent_policy_version: "2026-12-v1",
            created_at: "2026-12-10T01:30:00Z",
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={["/discover"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Search criteria and applied filters may be stored/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/do not enter passwords, sensitive personal information/i)
    ).toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={["/opportunities/opp-1"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await screen.findByRole("heading", { name: /Organic Turmeric Powder/i });
    const enqConsent = screen.getByRole("checkbox", {
      name: /I consent to sharing my name, contact details, and message/i,
    });
    expect(enqConsent).not.toBeChecked();

    await user.type(screen.getByLabelText(/Your Name/i), "Ananya");
    await user.type(screen.getByLabelText(/Your Phone Number or Email/i), "+919877711122");
    await user.type(screen.getByLabelText(/Your Message/i), "Interested in 5 kg.");

    await user.click(screen.getByRole("button", { name: /Send Enquiry/i }));
    expect(
      await screen.findByText(/check the consent box/i)
    ).toBeInTheDocument();
    expect(capturedEnquiry.body).toBeNull();

    await user.click(enqConsent);
    await user.click(screen.getByRole("button", { name: /Send Enquiry/i }));
    expect(
      await screen.findByText(/Enquiry Submitted Successfully/i)
    ).toBeInTheDocument();
    expect(capturedEnquiry.body?.consent_accepted).toBe(true);
    expect(capturedEnquiry.body?.consent_policy_version).toBe("2026-12-v1");
  });

  it("supports inline enquiry withdrawal with confirmation notice and token submission", async () => {
    const user = userEvent.setup();
    const capturedWithdraw: { body: Record<string, unknown> | null } = { body: null };

    mockPrivacyFetch((url, init) => {
      if (url.endsWith("/api/v1/opportunities/opp-1") && (!init || init.method !== "POST")) {
        return new Response(
          JSON.stringify({
            id: "opp-1",
            title: "Organic Turmeric Powder",
            category: "agriculture_farm_products",
            description: "Tanuku turmeric powder.",
            offerings: [],
            compensation_min: 250,
            compensation_max: 250,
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
            photo_urls: [],
            organization_name: "Tanuku Producer",
            provider_type: "producer",
            preferred_contact_channel: "platform_enquiry",
            public_contact_phone: null,
            public_contact_email: null,
            verified_at: "2026-12-10T01:00:00Z",
            missing_info_notices: [],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/opportunities/opp-1/enquiries") && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            id: "enq-99",
            opportunity_id: "opp-1",
            listing_title: "Organic Turmeric Powder",
            seeker_name: "Ananya",
            seeker_contact: "+919877711122",
            message: "Interested in 5 kg.",
            status: "new",
            consent_accepted: true,
            consent_accepted_at: "2026-12-10T01:30:00Z",
            consent_policy_version: "2026-12-v1",
            consent_withdrawn: false,
            consent_withdrawn_at: null,
            withdrawal_token: "secret-withdrawal-token-99",
            created_at: "2026-12-10T01:30:00Z",
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }

      if (
        url.endsWith("/api/v1/opportunities/opp-1/enquiries/enq-99/withdraw") &&
        init?.method === "POST"
      ) {
        capturedWithdraw.body = JSON.parse(String(init.body)) as Record<string, unknown>;
        return new Response(
          JSON.stringify({
            id: "enq-99",
            opportunity_id: "opp-1",
            listing_title: "Organic Turmeric Powder",
            status: "withdrawn",
            consent_accepted: true,
            consent_withdrawn: true,
            consent_withdrawn_at: "2026-12-10T02:00:00Z",
            consent_policy_version: "2026-12-v1",
            notice:
              "Your enquiry has been withdrawn and consent for sharing your details with this provider has been retracted. It will no longer appear as an active enquiry to the provider. This record and timestamp remain stored for audit transparency. Note: withdrawing an enquiry does not cancel a purchase, booking, or payment.",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/opportunities/opp-1"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await screen.findByRole("heading", { name: /Organic Turmeric Powder/i });
    await user.type(screen.getByLabelText(/Your Name/i), "Ananya");
    await user.type(screen.getByLabelText(/Your Phone Number or Email/i), "+919877711122");
    await user.type(screen.getByLabelText(/Your Message/i), "Interested in 5 kg.");
    await user.click(
      screen.getByRole("checkbox", {
        name: /I consent to sharing my name, contact details, and message/i,
      })
    );
    await user.click(screen.getByRole("button", { name: /Send Enquiry/i }));

    expect(
      await screen.findByText(/Enquiry Submitted Successfully/i)
    ).toBeInTheDocument();
    expect(screen.getByText("secret-withdrawal-token-99")).toBeInTheDocument();

    // Opening confirmation panel does not submit withdrawal immediately
    await user.click(
      screen.getByRole("button", { name: /Withdraw Enquiry & Retract Consent/i })
    );
    expect(screen.getByText(/Confirm Enquiry Withdrawal/i)).toBeInTheDocument();
    expect(
      screen.getByText(/not.*cancel a confirmed purchase, booking, or payment/i)
    ).toBeInTheDocument();
    expect(capturedWithdraw.body).toBeNull();

    // Confirming triggers the withdrawal request and displays timestamped receipt
    await user.click(screen.getByRole("button", { name: /Confirm Withdrawal/i }));
    expect(
      await screen.findByText(/Enquiry Withdrawn & Consent Retracted/i)
    ).toBeInTheDocument();
    expect(capturedWithdraw.body?.withdrawal_token).toBe("secret-withdrawal-token-99");
  });

  it("supports standalone enquiry withdrawal page without collecting PII", async () => {
    const user = userEvent.setup();
    const capturedStandalone: { body: Record<string, unknown> | null } = { body: null };

    mockPrivacyFetch((url, init) => {
      if (url.endsWith("/api/v1/enquiries/enq-55/withdraw") && init?.method === "POST") {
        capturedStandalone.body = JSON.parse(String(init.body)) as Record<string, unknown>;
        return new Response(
          JSON.stringify({
            id: "enq-55",
            opportunity_id: "opp-1",
            listing_title: "Organic Turmeric Powder",
            status: "withdrawn",
            consent_accepted: true,
            consent_withdrawn: true,
            consent_withdrawn_at: "2026-12-10T02:15:00Z",
            consent_policy_version: "2026-12-v1",
            notice:
              "Your enquiry has been withdrawn and consent for sharing your details with this provider has been retracted.",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/enquiries/withdraw"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /Withdraw an Enquiry & Retract Consent/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No personal information .* is collected on this page/i)
    ).toBeInTheDocument();

    const confirmBox = screen.getByRole("checkbox", {
      name: /I confirm that I want to withdraw this enquiry/i,
    });
    expect(confirmBox).not.toBeChecked();

    await user.type(screen.getByLabelText(/Enquiry Reference ID/i), "enq-55");
    await user.type(
      screen.getByLabelText(/Private Withdrawal Code/i),
      "token-value-1234567890"
    );
    await user.click(
      screen.getByRole("button", { name: /Confirm Enquiry Withdrawal/i })
    );
    expect(
      await screen.findByText(/confirm that you understand what withdrawing/i)
    ).toBeInTheDocument();
    expect(capturedStandalone.body).toBeNull();

    await user.click(confirmBox);
    await user.click(
      screen.getByRole("button", { name: /Confirm Enquiry Withdrawal/i })
    );
    expect(
      await screen.findByText(/Enquiry Withdrawn & Consent Retracted/i)
    ).toBeInTheDocument();
    expect(capturedStandalone.body?.withdrawal_token).toBe("token-value-1234567890");
  });
});
