import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";

function mockDiscoveryFetch(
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
          timestamp: "2026-12-09T12:00:00Z",
          database: { status: "connected", dialect: "sqlite", detail: null },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return handler(url, init);
  });
}

describe("Module 2 Customer Discovery & Enquiry UI", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("extracts requirements, runs matching, and displays grounded match cards", async () => {
    const user = userEvent.setup();

    mockDiscoveryFetch((url, init) => {
      if (url.endsWith("/api/v1/discovery/extract-requirements")) {
        return new Response(
          JSON.stringify({
            raw_query: "I need 5 kg of organic turmeric near Guntur under ₹800.",
            category: "agriculture_farm_products",
            category_confident: true,
            keywords: ["organic", "turmeric"],
            location: "Guntur",
            max_budget: 800,
            quantity: "5 kg",
            availability_requirement: null,
            additional_preferences: ["organic"],
            uncertain_fields: [],
            clarification_messages: [],
            is_unrecognized: false,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/discovery/match") && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            search_id: "search-1",
            algorithm_version: "hybrid-community-v1",
            weights: {
              w1_preference: 0.4,
              w2_location: 0.2,
              w3_availability: 0.1,
              w4_category: 0.15,
              w5_opportunity: 0.15,
              formula: "R = w1(P) + w2(L) + w3(A) + w4(C) + w5(O)",
            },
            applied_requirements: { raw_query: "" },
            total_evaluated: 2,
            total_eligible: 1,
            returned_count: 1,
            limit: 10,
            offset: 0,
            matches: [
              {
                listing_id: "opp-1",
                provider_id: "prov-1",
                title: "Tenali Organic Turmeric Powder",
                category: "agriculture_farm_products",
                category_label: "Agriculture and Farm Products",
                description: "Sun-dried organic turmeric grown near Guntur.",
                offerings: ["organic turmeric"],
                location: {
                  id: "loc-1",
                  state: "Andhra Pradesh",
                  district: "Guntur",
                  block: "Tenali",
                  village_or_panchayat: null,
                  pincode: null,
                },
                service_area: "Guntur",
                compensation_min: 450,
                compensation_max: null,
                compensation_unit: "INR/kg",
                seasonal_availability: "Year-round",
                capacity_or_quantity: "50 kg",
                organization_name: "Tenali Pragati SHG",
                provider_type: "shg",
                preferred_contact_channel: "platform_enquiry",
                public_contact_phone: null,
                public_contact_email: null,
                photo_urls: [],
                match_score: 0.89,
                component_scores: {
                  preference_relevance: 0.9,
                  location_suitability: 1.0,
                  availability_suitability: 0.65,
                  category_relevance: 1.0,
                  opportunity_contribution: 1.0,
                },
                explanation_reasons: [
                  "Matches your selected category (Agriculture and Farm Products).",
                  "Fits within your ₹800 budget (starts at ₹450).",
                  "Helps discover a less-visible eligible local provider.",
                ],
                qualifications: [],
                matched_keywords: ["organic", "turmeric"],
              },
            ],
            no_match_reason: null,
            suggested_actions: [],
            excluded_summary: {},
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/discover"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /Find Rural Opportunities/i })
    ).toBeInTheDocument();

    const input = screen.getByLabelText(/What are you looking for\?/i);
    await user.type(
      input,
      "I need 5 kg of organic turmeric near Guntur under ₹800."
    );
    await user.click(screen.getByRole("button", { name: /Understand Query/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Preferred Location/i)).toHaveValue("Guntur");
    });
    expect(screen.getByLabelText(/Maximum Budget/i)).toHaveValue(800);

    await user.click(screen.getByRole("button", { name: /Find Matches/i }));

    expect(
      await screen.findByText(/Tenali Organic Turmeric Powder/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Why this match\?/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Helps discover a less-visible eligible local provider/i)
    ).toBeInTheDocument();
  });

  it("displays no-match explanation and enquiry acknowledgement on detail page", async () => {
    const user = userEvent.setup();

    mockDiscoveryFetch((url, init) => {
      if (url.endsWith("/api/v1/discovery/match")) {
        return new Response(
          JSON.stringify({
            search_id: "search-2",
            algorithm_version: "hybrid-community-v1",
            weights: {
              w1_preference: 0.4,
              w2_location: 0.2,
              w3_availability: 0.1,
              w4_category: 0.15,
              w5_opportunity: 0.15,
              formula: "R = w1(P) + w2(L) + w3(A) + w4(C) + w5(O)",
            },
            applied_requirements: { raw_query: "" },
            total_evaluated: 2,
            total_eligible: 0,
            returned_count: 0,
            limit: 10,
            offset: 0,
            matches: [],
            no_match_reason: "No verified listings matched location 'Shimla'.",
            suggested_actions: [
              {
                action_key: "clear_location",
                label: "Broaden Location",
                description: "Search across all districts.",
              },
            ],
            excluded_summary: { location_mismatch: 2 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/opportunities/opp-1") && (!init || init.method !== "POST")) {
        return new Response(
          JSON.stringify({
            id: "opp-1",
            title: "Tenali Organic Turmeric Powder",
            category: "agriculture_farm_products",
            description: "Sun-dried organic turmeric grown near Guntur.",
            offerings: ["organic turmeric"],
            compensation_min: null,
            compensation_max: null,
            compensation_unit: null,
            service_area: "Guntur",
            location: null,
            capacity_or_quantity: null,
            seasonal_availability: null,
            required_skills: [],
            required_tools_assets: [],
            minimum_qualifications: null,
            language_requirements: ["Telugu"],
            working_delivery_conditions: null,
            photo_urls: [],
            organization_name: "Tenali Pragati SHG",
            provider_type: "shg",
            preferred_contact_channel: "platform_enquiry",
            public_contact_phone: null,
            public_contact_email: null,
            verified_at: "2026-12-09T10:00:00Z",
            missing_info_notices: [
              "Price or expected income is not listed by the provider — confirm via enquiry.",
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/opportunities/opp-1/enquiries") && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            id: "enq-1",
            opportunity_id: "opp-1",
            listing_title: "Tenali Organic Turmeric Powder",
            seeker_name: "Ananya Rao",
            seeker_contact: "+919877711122",
            message: "Please share price for 5 kg.",
            status: "new",
            created_at: "2026-12-09T12:00:00Z",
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

    await user.type(screen.getByLabelText(/Preferred Location/i), "Shimla");
    await user.click(screen.getByRole("button", { name: /Find Matches/i }));

    expect(
      await screen.findByText(/Why no listings matched/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Broaden Location/i })
    ).toBeInTheDocument();

    unmount();

    // Verify Listing Detail & Enquiry Acknowledgement
    render(
      <MemoryRouter initialEntries={["/opportunities/opp-1"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: /Tenali Organic Turmeric Powder/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Information Limitations/i)
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Your Name/i), "Ananya Rao");
    await user.type(
      screen.getByLabelText(/Your Phone Number or Email/i),
      "+919877711122"
    );
    await user.type(
      screen.getByLabelText(/Your Message/i),
      "Please share price for 5 kg."
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: /I consent to sharing my name, contact details, and message/i,
      })
    );
    await user.click(screen.getByRole("button", { name: /Send Enquiry/i }));

    expect(
      await screen.findByText(/Enquiry Submitted Successfully/i)
    ).toBeInTheDocument();
  });

  it("shows clear immediate availability no-match guidance and lets user broaden availability", async () => {
    const user = userEvent.setup();

    mockDiscoveryFetch((url, init) => {
      if (url.endsWith("/api/v1/discovery/match") && init?.method === "POST") {
        const body = JSON.parse(String(init.body || "{}"));
        if (body.availability_requirement === "immediate") {
          return new Response(
            JSON.stringify({
              search_id: "search-imm-1",
              algorithm_version: "hybrid-community-v1",
              weights: {
                w1_preference: 0.4,
                w2_location: 0.2,
                w3_availability: 0.1,
                w4_category: 0.15,
                w5_opportunity: 0.15,
                formula: "R = w1(P) + w2(L) + w3(A) + w4(C) + w5(O)",
              },
              applied_requirements: body,
              total_evaluated: 1,
              total_eligible: 0,
              returned_count: 0,
              limit: 10,
              offset: 0,
              matches: [],
              no_match_reason:
                "Immediate availability has not been explicitly confirmed by any matching provider. You can contact providers directly to confirm stock or choose a broader availability preference.",
              suggested_actions: [
                {
                  action_key: "clear_availability",
                  label: "Choose Broader Availability & Contact Provider",
                  description:
                    "Clear the strict immediate requirement to view matching listings and send an enquiry to confirm current stock.",
                },
              ],
              excluded_summary: { availability_mismatch: 1 },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            search_id: "search-imm-2",
            algorithm_version: "hybrid-community-v1",
            weights: {
              w1_preference: 0.4,
              w2_location: 0.2,
              w3_availability: 0.1,
              w4_category: 0.15,
              w5_opportunity: 0.15,
              formula: "R = w1(P) + w2(L) + w3(A) + w4(C) + w5(O)",
            },
            applied_requirements: body,
            total_evaluated: 1,
            total_eligible: 1,
            returned_count: 1,
            limit: 10,
            offset: 0,
            matches: [
              {
                listing_id: "opp-tanuku",
                provider_id: "prov-tanuku",
                title: "Tanuku Organic Turmeric Powder",
                category: "agriculture_farm_products",
                category_label: "Agriculture and Farm Products",
                description: "Turmeric powder in Tanuku.",
                offerings: ["organic turmeric powder"],
                location: null,
                service_area: "Tanuku",
                compensation_min: 420,
                compensation_max: null,
                compensation_unit: "INR/kg",
                seasonal_availability: "Year-round, subject to stock availability",
                capacity_or_quantity: null,
                organization_name: "Tanuku Farmers FPO",
                provider_type: "fpo",
                preferred_contact_channel: "platform_enquiry",
                public_contact_phone: null,
                public_contact_email: null,
                photo_urls: [],
                match_score: 0.82,
                component_scores: {
                  preference_relevance: 0.9,
                  location_suitability: 1.0,
                  availability_suitability: 0.55,
                  category_relevance: 1.0,
                  opportunity_contribution: 1.0,
                },
                explanation_reasons: [
                  "Located in or serving your preferred area (Tanuku).",
                ],
                qualifications: [
                  "Provider notes availability is subject to stock — confirm readiness before ordering.",
                ],
                matched_keywords: ["organic", "turmeric", "powder"],
              },
            ],
            no_match_reason: null,
            suggested_actions: [],
            excluded_summary: {},
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/discover"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/Preferred Location/i), "Tanuku");
    await user.type(screen.getByLabelText(/Availability Preference/i), "immediate");
    await user.click(screen.getByRole("button", { name: /Find Matches/i }));

    expect(
      await screen.findByText(/Immediate availability has not been explicitly confirmed/i)
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: /Choose Broader Availability & Contact Provider/i,
      })
    );

    expect(
      await screen.findByText(/Tanuku Organic Turmeric Powder/i)
    ).toBeInTheDocument();
  });
});
