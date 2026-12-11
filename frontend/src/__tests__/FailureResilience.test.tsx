import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import { GET_MAX_RETRIES, submitPublicEnquiry } from "../services/api";

const HEALTH_OK_PAYLOAD = {
  status: "healthy",
  service: "JANAPADA API",
  version: "0.1.0",
  environment: "test",
  timestamp: "2026-12-10T10:15:00Z",
  database: { status: "connected", dialect: "sqlite", detail: null },
};

const USER_OK_PAYLOAD = {
  user: {
    id: "user-1",
    full_name: "Lakshmi Devi",
    phone_number: "+919800000001",
    email: null,
    preferred_language: "te",
    role: "provider",
    is_active: true,
    consent_accepted: true,
    consent_accepted_at: "2026-12-10T01:00:00Z",
    consent_policy_version: "2026-12-v1",
    created_at: "2026-12-10T01:00:00Z",
  },
  has_provider_profile: true,
  provider_profile_id: "prof-1",
};

const DASHBOARD_OK_PAYLOAD = {
  provider_name: "Lakshmi Devi",
  organization_name: "Tanuku Producers SHG",
  is_profile_complete: true,
  counts: {
    total_listings: 1,
    draft_listings: 0,
    submitted_listings: 0,
    under_review_listings: 0,
    verified_listings: 1,
    rejected_listings: 0,
    suspended_listings: 0,
    archived_listings: 0,
    new_enquiries: 0,
  },
  recent_activity: [],
  listing_performance: [],
};

describe("Phase 3 Step 1: Failure-safe Auth & API Resilience", () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("preserves auth token on offline refresh, shows recoverable error, and recovers on retry", async () => {
    localStorage.setItem("janapada_auth_token", "saved-offline-token");
    const user = userEvent.setup();
    let authMeAttempts = 0;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/v1/health")) {
        return new Response(JSON.stringify(HEALTH_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/auth/me")) {
        authMeAttempts += 1;
        if (authMeAttempts <= 1 + GET_MAX_RETRIES) {
          throw new TypeError("Failed to fetch");
        }
        return new Response(JSON.stringify(USER_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/provider/dashboard")) {
        return new Response(JSON.stringify(DASHBOARD_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/provider/enquiries")) {
        return new Response("[]", {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/provider/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: /Could Not Verify Session/i })
    ).toBeInTheDocument();
    expect(localStorage.getItem("janapada_auth_token")).toBe("saved-offline-token");
    expect(authMeAttempts).toBe(1 + GET_MAX_RETRIES);

    await user.click(screen.getByRole("button", { name: /Retry Connection/i }));
    expect(
      await screen.findByRole("heading", { name: /Tanuku Producers SHG/i })
    ).toBeInTheDocument();
  });

  it("preserves auth token when /auth/me returns HTTP 500", async () => {
    localStorage.setItem("janapada_auth_token", "token-during-500");

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/v1/health")) {
        return new Response(JSON.stringify(HEALTH_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(
          JSON.stringify({
            error: { code: "server_error", message: "Temporary database error." },
          }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/provider/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: /Could Not Verify Session/i })
    ).toBeInTheDocument();
    expect(localStorage.getItem("janapada_auth_token")).toBe("token-during-500");
  });

  it("clears invalid session on HTTP 401 and redirects to login", async () => {
    localStorage.setItem("janapada_auth_token", "expired-token");

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/v1/health")) {
        return new Response(JSON.stringify(HEALTH_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(
          JSON.stringify({
            error: { code: "session_revoked", message: "Session has expired." },
          }),
          { status: 401, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/provider/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: /Sign in to Your Provider Desk/i })
    ).toBeInTheDocument();
    expect(localStorage.getItem("janapada_auth_token")).toBeNull();
    expect(screen.getByText(/Your session expired or was signed out/i)).toBeInTheDocument();
  });

  it("clears token on explicit logout", async () => {
    localStorage.setItem("janapada_auth_token", "active-token");
    localStorage.setItem("janapada_ui_language", "en");
    const user = userEvent.setup();
    let logoutCalled = 0;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/v1/health")) {
        return new Response(JSON.stringify(HEALTH_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(JSON.stringify(USER_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/provider/dashboard")) {
        return new Response(JSON.stringify(DASHBOARD_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/provider/enquiries")) {
        return new Response("[]", { status: 200 });
      }
      if (url.endsWith("/api/v1/auth/logout") && init?.method === "POST") {
        logoutCalled += 1;
        return new Response(null, { status: 204 });
      }
      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/provider/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await screen.findByRole("heading", { name: /Tanuku Producers SHG/i });
    await user.click(screen.getByRole("button", { name: /Logout/i }));

    await waitFor(() => {
      expect(localStorage.getItem("janapada_auth_token")).toBeNull();
    });
    expect(logoutCalled).toBe(1);
    expect(
      await screen.findByRole("heading", { name: /Sign in to Your Provider Desk/i })
    ).toBeInTheDocument();
  });

  it("retries safe GET requests only up to limit and never auto-retries POST", async () => {
    let getCalls = 0;
    let postCalls = 0;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/v1/health")) {
        return new Response(JSON.stringify(HEALTH_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/opportunities") && (!init?.method || init.method === "GET")) {
        getCalls += 1;
        throw new TypeError("Network drop");
      }
      if (url.endsWith("/api/v1/opportunities/opp-1/enquiries") && init?.method === "POST") {
        postCalls += 1;
        throw new TypeError("Network drop during submit");
      }
      return new Response("{}", { status: 404 });
    });

    // POST must never automatically retry
    await expect(
      submitPublicEnquiry("opp-1", {
        seeker_name: "Ravi",
        seeker_contact: "+919876543210",
        message: "Need 5 kg",
        consent_accepted: true,
      })
    ).rejects.toThrow(/internet connection/i);
    expect(postCalls).toBe(1);

    // OpportunitiesPage fails cleanly after bounded GET retries and shows Retry control
    render(
      <MemoryRouter initialEntries={["/opportunities"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Verified listings are temporarily unavailable/i)
    ).toBeInTheDocument();
    expect(getCalls).toBe(1 + GET_MAX_RETRIES);
    expect(screen.getByRole("button", { name: /Retry/i })).toBeInTheDocument();
  });

  it("shares health request across Navbar + HomePage and recovers on Retry", async () => {
    const user = userEvent.setup();
    let healthCalls = 0;
    let oppsCalls = 0;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/v1/health")) {
        healthCalls += 1;
        if (healthCalls <= 1 + GET_MAX_RETRIES) {
          throw new TypeError("Offline");
        }
        return new Response(JSON.stringify(HEALTH_OK_PAYLOAD), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/v1/opportunities")) {
        oppsCalls += 1;
        if (oppsCalls <= 1 + GET_MAX_RETRIES) {
          throw new TypeError("Offline");
        }
        return new Response(
          JSON.stringify([
            {
              id: "opp-1",
              title: "Organic Turmeric Powder",
              category: "agriculture_farm_products",
              description: "Fresh turmeric from Tanuku.",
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
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Navbar + HomePage both mount HealthStatusBadge, sharing ONE initial check (1 + 2 retries = 3)
    expect(
      await screen.findByText(/Backend Connection Unavailable/i)
    ).toBeInTheDocument();
    expect(healthCalls).toBe(1 + GET_MAX_RETRIES);

    await user.click(screen.getByRole("button", { name: /^Retry$/i }));
    await waitFor(() => {
      expect(screen.getAllByText(/API Connected/i).length).toBeGreaterThan(0);
    });
    unmount();

    // OpportunitiesPage retry recovers verified listings after outage clears
    render(
      <MemoryRouter initialEntries={["/opportunities"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Verified listings are temporarily unavailable/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Retry/i }));
    expect(await screen.findByText("Organic Turmeric Powder")).toBeInTheDocument();
  });
});
