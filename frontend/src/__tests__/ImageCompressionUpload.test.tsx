import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import {
  DEFAULT_REQUEST_TIMEOUT_MS,
  fetchPublicVerifiedListings,
  PHOTO_UPLOAD_TIMEOUT_MS,
  uploadListingPhoto,
} from "../services/api";
import {
  compressListingImage,
  computeTargetDimensions,
  formatFileSize,
  MAX_PHOTO_BYTES,
  replaceFileExtensionForMime,
  type CanvasLike,
} from "../utils/imageCompression";

function makeFakeCanvas(options: {
  hasAlphaPixels?: boolean;
  toBlobMap?: Record<string, { size: number; type?: string } | null>;
}): CanvasLike {
  const ctx = {
    drawImage: vi.fn(),
    getImageData: () => ({
      data: new Uint8ClampedArray(
        options.hasAlphaPixels ? [255, 0, 0, 120] : [255, 0, 0, 255]
      ),
    }),
  };
  return {
    width: 0,
    height: 0,
    getContext: () => ctx,
    toBlob: (cb, mime = "image/jpeg") => {
      const entry = options.toBlobMap?.[mime];
      if (!entry) {
        cb(null);
        return;
      }
      const actualType = entry.type ?? mime;
      cb(new Blob([new Uint8Array(entry.size)], { type: actualType }));
    },
  };
}

describe("Phase 3 Step 4A: Client-Side Image Compression & Reliable Photo Upload", () => {
  afterEach(() => {
    localStorage.clear();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("resizes large images preserving aspect ratio and never enlarges small images", () => {
    expect(computeTargetDimensions(4000, 3000, 1280)).toEqual({
      width: 1280,
      height: 960,
      resized: true,
    });
    expect(computeTargetDimensions(1600, 3200, 1280)).toEqual({
      width: 640,
      height: 1280,
      resized: true,
    });
    expect(computeTargetDimensions(640, 480, 1280)).toEqual({
      width: 640,
      height: 480,
      resized: false,
    });
  });

  it("compresses oversized JPEG, matches extension to MIME, and skips output if larger than original", async () => {
    const bigJpeg = new File([new Uint8Array(1_600_000)], "field_harvest.jpeg", {
      type: "image/jpeg",
    });

    const compressed = await compressListingImage(bigJpeg, {
      loadImage: async () => ({ width: 3200, height: 2400 }),
      createCanvas: () =>
        makeFakeCanvas({
          toBlobMap: { "image/jpeg": { size: 280_000, type: "image/jpeg" } },
        }),
    });

    expect(compressed.wasResized).toBe(true);
    expect(compressed.wasCompressed).toBe(true);
    expect(compressed.width).toBe(1280);
    expect(compressed.height).toBe(960);
    expect(compressed.finalBytes).toBe(280_000);
    expect(compressed.file.type).toBe("image/jpeg");
    expect(compressed.file.name).toBe("field_harvest.jpg");

    // Do not return compressed image if larger than original
    const tinyJpeg = new File([new Uint8Array(18_000)], "tiny.jpg", {
      type: "image/jpeg",
    });
    const keptOriginal = await compressListingImage(tinyJpeg, {
      loadImage: async () => ({ width: 200, height: 150 }),
      createCanvas: () =>
        makeFakeCanvas({
          toBlobMap: { "image/jpeg": { size: 25_000, type: "image/jpeg" } },
        }),
    });

    expect(keptOriginal.wasCompressed).toBe(false);
    expect(keptOriginal.file).toBe(tinyJpeg);
    expect(keptOriginal.finalBytes).toBe(18_000);
  });

  it("preserves PNG transparency and matches extension with output MIME type", async () => {
    const transparentPng = new File([new Uint8Array(600_000)], "craft-logo.png", {
      type: "image/png",
    });

    const result = await compressListingImage(transparentPng, {
      loadImage: async () => ({ width: 1000, height: 1000 }),
      createCanvas: () =>
        makeFakeCanvas({
          hasAlphaPixels: true,
          toBlobMap: {
            "image/webp": { size: 210_000, type: "image/webp" },
            "image/png": { size: 420_000, type: "image/png" },
          },
        }),
    });

    expect(result.preservedTransparency).toBe(true);
    expect(result.wasCompressed).toBe(true);
    expect(result.file.type).toBe("image/webp");
    expect(result.file.name).toBe("craft-logo.webp");

    // Opaque PNG without alpha converts safely to JPEG with matching .jpg extension
    const opaquePng = new File([new Uint8Array(900_000)], "turmeric.png", {
      type: "image/png",
    });
    const converted = await compressListingImage(opaquePng, {
      loadImage: async () => ({ width: 2000, height: 1500 }),
      createCanvas: () =>
        makeFakeCanvas({
          hasAlphaPixels: false,
          toBlobMap: { "image/jpeg": { size: 260_000, type: "image/jpeg" } },
        }),
    });

    expect(converted.preservedTransparency).toBe(false);
    expect(converted.file.type).toBe("image/jpeg");
    expect(converted.file.name).toBe("turmeric.jpg");
    expect(replaceFileExtensionForMime("photo.WEBP", "image/png")).toBe("photo.png");
    expect(formatFileSize(307_200)).toBe("300 KB");
  });

  it("falls back safely when Canvas is unavailable or decode fails, and rejects files still > 2 MB after fallback", async () => {
    const oversizedFile = new File(
      [new Uint8Array(MAX_PHOTO_BYTES + 1024)],
      "camera_raw.jpg",
      { type: "image/jpeg" }
    );

    const fallbackResult = await compressListingImage(oversizedFile, {
      createCanvas: () => null,
    });
    expect(fallbackResult.usedFallback).toBe(true);
    expect(fallbackResult.file).toBe(oversizedFile);
    expect(fallbackResult.finalBytes).toBeGreaterThan(MAX_PHOTO_BYTES);

    const decodeFailure = await compressListingImage(
      new File([new Uint8Array(50_000)], "ok.webp", { type: "image/webp" }),
      {
        loadImage: async () => {
          throw new Error("corrupt header");
        },
        createCanvas: () => makeFakeCanvas({}),
      }
    );
    expect(decodeFailure.usedFallback).toBe(true);
    expect(decodeFailure.finalBytes).toBe(50_000);
  });

  it("applies the 35s timeout only to photo uploads while leaving standard API timeouts at 12s", async () => {
    expect(DEFAULT_REQUEST_TIMEOUT_MS).toBe(12_000);
    expect(PHOTO_UPLOAD_TIMEOUT_MS).toBe(35_000);

    vi.useFakeTimers();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation((_url, init) => {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
    });

    // Standard GET still aborts at 12s (3 attempts * 12s -> triggers abort quickly per attempt)
    const getPromise = fetchPublicVerifiedListings().catch((e) => e);
    await vi.advanceTimersByTimeAsync(12_100);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(25_000);
    const getErr = await getPromise;
    expect(getErr.code).toBe("request_timeout");

    // Photo upload does NOT time out at 12s or 25s; only at 35s
    let settled = false;
    const uploadPromise = uploadListingPhoto(
      "tok-1",
      "list-1",
      new File(["abc"], "pot.jpg", { type: "image/jpeg" })
    )
      .catch((e) => e)
      .finally(() => {
        settled = true;
      });

    await vi.advanceTimersByTimeAsync(25_000);
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(10_500);
    const uploadErr = await uploadPromise;
    expect(settled).toBe(true);
    expect(uploadErr.code).toBe("request_timeout");
  });

  it("retains failed photos and retries them cleanly without recreating the listing on Create Listing", async () => {
    localStorage.setItem("janapada_auth_token", "tok-upload");
    localStorage.setItem("janapada_ui_language", "en");

    let createCalls = 0;
    let photoUploadCalls = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/v1/health")) {
        return new Response(
          JSON.stringify({
            status: "healthy",
            service: "JANAPADA API",
            version: "0.1.0",
            environment: "test",
            timestamp: "2026-12-10T10:00:00Z",
            database: { status: "connected", dialect: "sqlite", detail: null },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(
          JSON.stringify({
            user: {
              id: "u-up",
              full_name: "Lakshmi",
              phone_number: "+919800000011",
              email: null,
              preferred_language: "en",
              role: "provider",
              is_active: true,
              created_at: "2026-12-10T10:00:00Z",
            },
            has_provider_profile: true,
            provider_profile_id: "p-up",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.endsWith("/api/v1/provider/profile")) {
        return new Response(
          JSON.stringify({
            id: "p-up",
            user_id: "u-up",
            organization_name: "Tanuku SHG",
            provider_type: "shg",
            preferred_language: "en",
            location: { state: "AP", district: "WGD" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.endsWith("/api/v1/provider/listings")) {
        createCalls += 1;
        return new Response(
          JSON.stringify({
            id: "opp-created-1",
            provider_id: "p-up",
            organization_name: "Tanuku SHG",
            title: "Organic Turmeric Powder",
            category: "agriculture_farm_products",
            description: "Fresh organic turmeric from Tanuku.",
            offerings: [],
            compensation_min: null,
            compensation_max: null,
            compensation_unit: null,
            service_area: "Tanuku",
            location: null,
            capacity_or_quantity: null,
            seasonal_availability: null,
            required_skills: [],
            required_tools_assets: [],
            minimum_qualifications: null,
            language_requirements: ["English"],
            working_delivery_conditions: null,
            enquiry_preferences: {},
            raw_input_text: null,
            ai_assisted: false,
            ai_approved_by_provider: false,
            status: "draft",
            verification_feedback: null,
            is_archived: false,
            photo_urls: [],
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.endsWith("/api/v1/provider/listings/opp-created-1/photos")) {
        photoUploadCalls += 1;
        if (photoUploadCalls === 1) {
          return new Response(
            JSON.stringify({ error: { message: "Temporary gateway error", code: "upload_failed" } }),
            { status: 502, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            id: "opp-created-1",
            photo_urls: ["/api/v1/opportunities/opp-created-1/photos/abc123.jpg"],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });

    const user = userEvent.setup({ applyAccept: false });
    render(
      <MemoryRouter initialEntries={["/provider/listings/new"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue("WGD")).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/Listing Title/i), "Organic Turmeric Powder");
    await user.type(
      screen.getByLabelText(/Detailed Description/i),
      "Fresh organic turmeric from Tanuku."
    );

    const fileInput = screen.getByLabelText(/Add \/ Upload Photos/i);
    await user.upload(
      fileInput,
      new File([new Uint8Array(4096)], "turmeric.jpg", { type: "image/jpeg" })
    );

    expect(screen.getByText("turmeric.jpg")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Save as Draft/i }));

    // Upload fails -> photo stays retained with Retry upload button
    const retryBtn = await screen.findByRole("button", { name: /Retry upload/i });
    expect(retryBtn).toBeInTheDocument();
    expect(createCalls).toBe(1);
    expect(photoUploadCalls).toBe(1);

    // Retry upload directly without re-selecting file or recreating listing
    await user.click(retryBtn);
    await waitFor(() => {
      expect(screen.getByText("Uploaded")).toBeInTheDocument();
    });
    expect(createCalls).toBe(1);
    expect(photoUploadCalls).toBe(2);
  });
});
