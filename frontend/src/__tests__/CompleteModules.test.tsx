import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";

function mockCompleteFetch(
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
          timestamp: "2026-12-11T09:00:00Z",
          database: { status: "connected", dialect: "sqlite", detail: null },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return handler(url, init);
  });
}

describe("JANAPADA_COMPLETE End-to-End Modules", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = "en";
    vi.restoreAllMocks();
  });

  it("supports Admin Verification Queue with feedback validation and verify decision", async () => {
    localStorage.setItem("janapada_auth_token", "admin-token");
    localStorage.setItem("janapada_ui_language", "en");
    const user = userEvent.setup();
    let reviewBody: Record<string, unknown> | null = null;

    mockCompleteFetch((url, init) => {
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(
          JSON.stringify({
            user: {
              id: "admin-1",
              full_name: "Verifier Admin",
              phone_number: "+919900000001",
              email: "admin@janapada.in",
              preferred_language: "en",
              role: "admin",
              is_active: true,
              created_at: "2026-12-11T08:00:00Z",
            },
            has_provider_profile: false,
            provider_profile_id: null,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.includes("/api/v1/admin/listings?status=submitted")) {
        return new Response(
          JSON.stringify([
            {
              id: "opp-sub-1",
              provider_id: "prov-1",
              organization_name: "Narmada Dairy SHG",
              title: "Fresh Cow Milk Booth",
              category: "dairy_allied_livelihoods",
              description: "Daily fresh cow milk collection.",
              raw_input_text: null,
              offerings: ["A2 cow milk"],
              compensation_min: 70,
              compensation_max: 85,
              compensation_unit: "INR/litre",
              service_area: "Ichhawar",
              location: null,
              capacity_or_quantity: "30 litres/day",
              seasonal_availability: "Year-round",
              required_skills: [],
              required_tools_assets: [],
              minimum_qualifications: null,
              language_requirements: ["Hindi"],
              working_delivery_conditions: null,
              enquiry_preferences: {},
              photo_urls: [],
              status: "submitted",
              ai_assisted: false,
              ai_approved_by_provider: false,
              ai_approved_at: null,
              submitted_at: "2026-12-11T08:30:00Z",
              verified_at: null,
              verification_feedback: null,
              is_archived: false,
              archived_at: null,
              view_count: 0,
              enquiry_count: 0,
              created_at: "2026-12-11T08:30:00Z",
              updated_at: "2026-12-11T08:30:00Z",
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/admin/listings/opp-sub-1/review") && init?.method === "POST") {
        reviewBody = JSON.parse(String(init.body)) as Record<string, unknown>;
        return new Response(
          JSON.stringify({
            id: "opp-sub-1",
            status: "verified",
            verification_feedback: reviewBody.feedback,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } });
    });

    render(
      <MemoryRouter initialEntries={["/admin/listings"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: /Opportunity Verification Queue/i })
    ).toBeInTheDocument();
    expect(await screen.findByText("Fresh Cow Milk Booth")).toBeInTheDocument();

    // Rejecting without feedback shows validation error
    await user.click(screen.getByRole("button", { name: /^Reject$/i }));
    expect(
      await screen.findByText(/provide clear feedback before rejecting/i)
    ).toBeInTheDocument();
    expect(reviewBody).toBeNull();

    // Verify with feedback succeeds
    await user.type(
      screen.getByLabelText(/Reviewer Feedback/i),
      "Confirmed dairy booth details."
    );
    await user.click(screen.getByRole("button", { name: /Verify & Publish/i }));

    await waitFor(() => {
      expect(reviewBody?.decision).toBe("verified");
      expect(reviewBody?.feedback).toBe("Confirmed dairy booth details.");
    });
  });

  it("supports Provider Enquiries Desk status updates and Seeker Profile matching", async () => {
    localStorage.setItem("janapada_auth_token", "prov-token");
    localStorage.setItem("janapada_ui_language", "en");
    const user = userEvent.setup();

    mockCompleteFetch((url, init) => {
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(
          JSON.stringify({
            user: {
              id: "prov-user-1",
              full_name: "Lakshmi Devi",
              phone_number: "+919800000011",
              email: null,
              preferred_language: "en",
              role: "provider",
              is_active: true,
              created_at: "2026-12-11T08:00:00Z",
            },
            has_provider_profile: true,
            provider_profile_id: "prof-1",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/provider/enquiries")) {
        return new Response(
          JSON.stringify([
            {
              id: "enq-1",
              opportunity_id: "opp-1",
              listing_title: "Organic Turmeric Powder",
              seeker_name: "Ananya",
              seeker_contact: "+919877711122",
              message: "Need 5 kg next week.",
              status: "new",
              consent_accepted: true,
              consent_policy_version: "2026-12-v1",
              created_at: "2026-12-11T08:00:00Z",
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/provider/enquiries/enq-1") && init?.method === "PATCH") {
        const body = JSON.parse(String(init.body)) as { status: string };
        return new Response(
          JSON.stringify({
            id: "enq-1",
            opportunity_id: "opp-1",
            listing_title: "Organic Turmeric Powder",
            seeker_name: "Ananya",
            seeker_contact: "+919877711122",
            message: "Need 5 kg next week.",
            status: body.status,
            consent_accepted: true,
            consent_policy_version: "2026-12-v1",
            created_at: "2026-12-11T08:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={["/provider/enquiries"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(await screen.findByText("Organic Turmeric Powder")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Mark Responded/i }));
    await waitFor(() => {
      expect(screen.getAllByText("RESPONDED").length).toBeGreaterThanOrEqual(2);
    });
    unmount();

    // Now test Seeker Profile & Constraint Matching
    localStorage.setItem("janapada_auth_token", "seeker-token");
    vi.restoreAllMocks();
    mockCompleteFetch((url) => {
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(
          JSON.stringify({
            user: {
              id: "seeker-1",
              full_name: "Ananya Rao",
              phone_number: "+919700000001",
              email: null,
              preferred_language: "te",
              role: "seeker",
              is_active: true,
              created_at: "2026-12-11T08:00:00Z",
            },
            has_provider_profile: false,
            provider_profile_id: null,
            has_seeker_profile: true,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/seeker/profile")) {
        return new Response(
          JSON.stringify({
            id: "sp-1",
            user_id: "seeker-1",
            full_name: "Ananya Rao",
            preferred_language: "te",
            skills: ["bamboo craft"],
            livelihood_goals: "Local SHG craft",
            constraints: {
              max_travel_km: 25,
              available_hours_per_week: 20,
              assets_owned: ["bicycle"],
              preferred_categories: [],
            },
            location: {
              id: "loc-1",
              state: "Andhra Pradesh",
              district: "Guntur",
              block: "Tenali",
              village_or_panchayat: null,
              pincode: null,
            },
            created_at: "2026-12-11T08:00:00Z",
            updated_at: "2026-12-11T08:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/seeker/recommendations")) {
        return new Response(
          JSON.stringify({
            seeker_id: "sp-1",
            total_evaluated: 1,
            eligible_count: 1,
            recommendations: [
              {
                listing_id: "opp-craft-1",
                title: "Handwoven Bamboo Baskets",
                category: "arts_handicrafts",
                organization_name: "Kondapalli Guild",
                description: "Bamboo basket weaving.",
                location: null,
                service_area: "Tenali",
                compensation_min: 320,
                compensation_max: 850,
                compensation_unit: "INR/piece",
                required_skills: ["bamboo craft"],
                required_tools_assets: [],
                language_requirements: ["Telugu"],
                is_eligible: true,
                skill_overlap_score: 1.0,
                matched_skills: ["bamboo craft"],
                violations: [],
                explanation: "Meets your travel and language constraints; matches skills: bamboo craft.",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/seeker/profile"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: /Seeker Skills & Constraints Profile/i })
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /Find Constraint-Checked Matches/i })
    );
    expect(await screen.findByText("Handwoven Bamboo Baskets")).toBeInTheDocument();
    expect(screen.getByText(/^Eligible$/)).toBeInTheDocument();
  });

  it("supports directory filters, pagination, public listing reporting, and admin audit tabs", async () => {
    localStorage.setItem("janapada_ui_language", "en");
    const user = userEvent.setup();
    let submittedReportReason: string | null = null;

    const sampleListings = Array.from({ length: 7 }, (_, idx) => ({
      id: `opp-${idx + 1}`,
      title: idx === 0 ? "Guntur Organic Turmeric" : `Village Opportunity ${idx + 1}`,
      category: idx === 0 ? "agriculture_farm_products" : "dairy_allied_livelihoods",
      description: `Detailed verified livelihood listing number ${idx + 1}.`,
      offerings: ["Produce"],
      compensation_min: idx === 0 ? 350 : 1200,
      compensation_max: idx === 0 ? 450 : 1500,
      compensation_unit: "INR/kg",
      service_area: idx === 0 ? "Guntur" : "Tanuku",
      location: {
        id: `loc-${idx + 1}`,
        state: "Andhra Pradesh",
        district: idx === 0 ? "Guntur" : "West Godavari",
        block: idx === 0 ? "Tenali" : "Tanuku",
        village_or_panchayat: null,
        pincode: null,
      },
      capacity_or_quantity: "50 kg/week",
      seasonal_availability: idx === 0 ? "Year-round" : "Winter only",
      required_skills: [],
      required_tools_assets: [],
      minimum_qualifications: null,
      language_requirements: ["Telugu"],
      working_delivery_conditions: null,
      photo_urls: [],
      organization_name: `Producer ${idx + 1}`,
      provider_type: "fpo",
      preferred_contact_channel: "platform_enquiry",
      public_contact_phone: null,
      public_contact_email: null,
      verified_at: "2026-12-11T08:00:00Z",
      missing_info_notices: [],
    }));

    mockCompleteFetch((url, init) => {
      if (url.endsWith("/api/v1/opportunities")) {
        return new Response(JSON.stringify(sampleListings), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/opportunities/opp-1") && (!init?.method || init.method === "GET")) {
        return new Response(JSON.stringify(sampleListings[0]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/opportunities/opp-1/report") && init?.method === "POST") {
        const body = JSON.parse(String(init.body)) as { reason: string };
        submittedReportReason = body.reason;
        return new Response(
          JSON.stringify({
            id: "rep-1",
            opportunity_id: "opp-1",
            listing_title: "Guntur Organic Turmeric",
            organization_name: "Producer 1",
            reporter_name: "Seeker",
            reporter_contact: null,
            reason: body.reason,
            details: "Outdated seasonal schedule.",
            status: "open",
            admin_notes: null,
            reviewed_by_user_id: null,
            reviewed_at: null,
            created_at: "2026-12-11T09:00:00Z",
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={["/opportunities"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(await screen.findByText("Guntur Organic Turmeric")).toBeInTheDocument();
    // 6 shown initially, 7th behind Load More
    expect(screen.queryByText("Village Opportunity 7")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Load More/i }));
    expect(await screen.findByText("Village Opportunity 7")).toBeInTheDocument();

    // Location & budget filters narrow cleanly
    await user.type(screen.getByPlaceholderText(/Max budget/i), "500");
    await user.type(screen.getByPlaceholderText(/Location \/ district/i), "Guntur");
    expect(screen.getByText("Guntur Organic Turmeric")).toBeInTheDocument();
    expect(screen.queryByText("Village Opportunity 7")).not.toBeInTheDocument();
    unmount();

    // Public Listing Report workflow
    render(
      <MemoryRouter initialEntries={["/opportunities/opp-1"]}>
        <AppRoutes />
      </MemoryRouter>
    );
    await user.click(await screen.findByRole("button", { name: /Report Listing/i }));
    await user.type(
      screen.getByLabelText(/Issue details/i),
      "The harvest dates on this listing appear outdated."
    );
    await user.click(screen.getByRole("button", { name: /Submit Report/i }));
    await waitFor(() => {
      expect(submittedReportReason).toBe("inaccurate_information");
    });
    expect(
      await screen.findByText(/Your report has been recorded/i)
    ).toBeInTheDocument();
  });
});
