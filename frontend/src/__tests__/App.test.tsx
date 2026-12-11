import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";

function mockHealthyFetch() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
    new Response(
      JSON.stringify({
        status: "healthy",
        service: "JANAPADA API",
        version: "0.1.0",
        environment: "development",
        timestamp: "2026-12-08T17:00:00Z",
        database: { status: "connected", dialect: "sqlite", detail: null },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    )
  );
}

describe("JANAPADA Application Shell", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders JANAPADA branding, tagline, and navigation links", async () => {
    mockHealthyFetch();

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getAllByText(/JANAPADA/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Discover Opportunities\. Empower Rural India\./i,
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Overview" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Opportunities" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Architecture" })
    ).toBeInTheDocument();

    const connectedBadges = await screen.findAllByText(/API Connected/i);
    expect(connectedBadges.length).toBeGreaterThan(0);
  });

  it("renders the Opportunities route", async () => {
    mockHealthyFetch();

    render(
      <MemoryRouter initialEntries={["/opportunities"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Livelihood Opportunity Categories/i,
      })
    ).toBeInTheDocument();

    const connectedBadges = await screen.findAllByText(/API Connected/i);
    expect(connectedBadges.length).toBeGreaterThan(0);
  });
});
