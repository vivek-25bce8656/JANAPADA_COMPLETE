import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";

describe("DiscoveryAnalyticsPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders live analytics, benchmark table, and honest interpretation guide", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/v1/health")) {
        return new Response(
          JSON.stringify({
            status: "healthy",
            service: "JANAPADA API",
            version: "0.1.0",
            environment: "test",
            timestamp: "2026-12-10T01:15:00Z",
            database: { status: "connected", dialect: "sqlite", detail: null },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/api/v1/discovery/analytics")) {
        return new Response(
          JSON.stringify({
            eligible_providers_count: 1,
            eligible_listings_count: 1,
            total_searches: 2,
            total_impressions: 2,
            providers_receiving_recommendations: 1,
            category_coverage_count: 1,
            total_supported_categories: 7,
            exposure_concentration_hhi: 1.0,
            top_provider_exposure_share: 1.0,
            provider_exposure_distribution: [
              {
                provider_id: "prov-1",
                organization_name: "Tanuku Spice SHG",
                impressions_count: 2,
                share_percentage: 100,
              },
            ],
            category_breakdown: [],
            data_disclaimer: "Metrics reflect genuine recorded database events only.",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.includes("/api/v1/discovery/evaluation")) {
        return new Response(
          JSON.stringify({
            is_synthetic_benchmark: true,
            note: "Calculated live from a reproducible synthetic benchmark dataset.",
            k: 3,
            baseline: {
              system_name: "Baseline (Keyword + Popularity)",
              k: 3,
              query_count: 5,
              precision_at_k: 0.6667,
              constraint_satisfaction_rate: 0.5455,
              provider_exposure_diversity: 1.0,
              category_coverage: 1.0,
              mean_relevance_score: 0.9839,
              exposure_concentration_hhi: 0.157,
              unique_providers_surfaced: 7,
              total_catalog_providers: 7,
              unique_categories_surfaced: 5,
            },
            proposed: {
              system_name: "Proposed (Hybrid + Community-Aware)",
              k: 3,
              query_count: 5,
              precision_at_k: 1.0,
              constraint_satisfaction_rate: 1.0,
              provider_exposure_diversity: 0.8571,
              category_coverage: 1.0,
              mean_relevance_score: 1.0,
              exposure_concentration_hhi: 0.1667,
              unique_providers_surfaced: 6,
              total_catalog_providers: 7,
              unique_categories_surfaced: 5,
            },
            generated_at: "2026-12-10T01:15:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={["/discovery/analytics"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: /How to Interpret These Results/i })
    ).toBeInTheDocument();

    expect(screen.getByText(/Live Database Telemetry/i)).toBeInTheDocument();
    const interpretationRegion = screen.getByRole("region", {
      name: /How to Interpret These Results/i,
    });
    expect(interpretationRegion).toHaveTextContent(
      /not evidence of real-world livelihood impact/i
    );
    expect(interpretationRegion).toHaveTextContent(/over-budget \/ ineligible/i);
    expect(interpretationRegion).toHaveTextContent(/not an improvement/i);
    expect(interpretationRegion).toHaveTextContent(
      /does not establish superiority on every fairness metric/i
    );
    expect(interpretationRegion).toHaveTextContent(/HHI = 1/i);
    expect(interpretationRegion).toHaveTextContent(
      /rather than a meaningful multi-provider fairness evaluation/i
    );
  });
});
