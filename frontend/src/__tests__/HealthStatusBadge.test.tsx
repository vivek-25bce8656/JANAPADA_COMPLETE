import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HealthStatusBadge } from "../components/HealthStatusBadge";

describe("HealthStatusBadge", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("displays connected database and version details when backend is healthy", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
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

    render(<HealthStatusBadge variant="detailed" />);

    await waitFor(() => {
      expect(screen.getByText("healthy")).toBeInTheDocument();
    });
    expect(screen.getByText(/connected \(sqlite\)/i)).toBeInTheDocument();
    expect(screen.getByText("v0.1.0")).toBeInTheDocument();
  });

  it("displays a clear error message when backend cannot be reached", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));

    render(<HealthStatusBadge variant="detailed" />);

    await waitFor(() => {
      expect(
        screen.getByText(/Backend Connection Unavailable/i)
      ).toBeInTheDocument();
    });
  });
});
