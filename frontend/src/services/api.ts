import type {
  AIAssistRequest,
  AIAssistResponse,
  AdminAuditLogRead,
  ApiErrorPayload,
  AuthMeResponse,
  DiscoveryAnalyticsResponse,
  DiscoveryMatchRequest,
  DiscoveryMatchResponse,
  EnquiryRead,
  EnquiryWithdrawResponse,
  EvaluationBenchmarkResponse,
  ExtractRequirementsResponse,
  HealthCheckResponse,
  ListingCreatePayload,
  ListingRead,
  ListingReportCreatePayload,
  ListingReportRead,
  ListingReviewRequest,
  OpportunityStatus,
  ProviderDashboardResponse,
  ProviderProfileRead,
  ProviderProfileUpsert,
  ProviderType,
  PublicListingRead,
  SeekerProfileRead,
  SeekerProfileUpsert,
  SeekerRecommendationsResponse,
  TokenResponse,
} from "../types/api";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export const DEFAULT_REQUEST_TIMEOUT_MS = 12_000;
export const PHOTO_UPLOAD_TIMEOUT_MS = 35_000;
export const GET_MAX_RETRIES = 2;
export const GET_RETRY_DELAYS_MS = [120, 280] as const;

export const FRIENDLY_NETWORK_ERROR_MESSAGE =
  "Unable to reach JANAPADA right now. Please check your internet connection and try again.";
export const FRIENDLY_TIMEOUT_ERROR_MESSAGE =
  "The request took too long to respond. Please check your connection and try again.";

export class ApiRequestError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;

  constructor(
    message: string,
    status?: number,
    code?: string,
    options?: { isNetworkError?: boolean; isTimeout?: boolean }
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
    this.isTimeout = Boolean(options?.isTimeout);
    this.isNetworkError = Boolean(options?.isNetworkError ?? status === undefined);
  }
}

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export function subscribeUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function notifyUnauthorized(): void {
  for (const listener of unauthorizedListeners) {
    listener();
  }
}

export function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function composeTimeoutSignal(
  externalSignal?: AbortSignal,
  timeoutMs: number = DEFAULT_REQUEST_TIMEOUT_MS
): {
  signal: AbortSignal;
  didTimeout: () => boolean;
  cleanup: () => void;
} {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason);
  };
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason);
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener("abort", onExternalAbort);
    },
  };
}

function isRetryableStatus(status: number): boolean {
  return status >= 500 && status < 600;
}

async function requestJson<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
    signal?: AbortSignal;
    timeoutMs?: number;
    maxRetries?: number;
  } = {}
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const { body, token, signal, timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS } = options;
  // Safe retry rule: only idempotent GET requests are ever retried automatically.
  const maxRetries =
    method === "GET" ? Math.max(0, options.maxRetries ?? GET_MAX_RETRIES) : 0;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const { signal: attemptSignal, didTimeout, cleanup } = composeTimeoutSignal(
      signal,
      timeoutMs
    );

    let response: Response;
    try {
      response = await fetch(buildApiUrl(path), {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: attemptSignal,
      });
    } catch (err) {
      cleanup();
      if (signal?.aborted) {
        throw err;
      }
      const timedOut = didTimeout();
      const canRetry = attempt < maxRetries;
      if (canRetry) {
        const delay = GET_RETRY_DELAYS_MS[attempt] ?? GET_RETRY_DELAYS_MS[GET_RETRY_DELAYS_MS.length - 1];
        await sleepWithAbort(delay, signal);
        continue;
      }
      throw new ApiRequestError(
        timedOut ? FRIENDLY_TIMEOUT_ERROR_MESSAGE : FRIENDLY_NETWORK_ERROR_MESSAGE,
        undefined,
        timedOut ? "request_timeout" : "network_error",
        { isNetworkError: true, isTimeout: timedOut }
      );
    } finally {
      cleanup();
    }

    if (response.status === 204) {
      return undefined as T;
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      if (attempt < maxRetries && isRetryableStatus(response.status)) {
        const delay = GET_RETRY_DELAYS_MS[attempt] ?? GET_RETRY_DELAYS_MS[GET_RETRY_DELAYS_MS.length - 1];
        await sleepWithAbort(delay, signal);
        continue;
      }
      throw new ApiRequestError(
        `Server returned an unexpected response (HTTP ${response.status}). Please try again.`,
        response.status,
        "invalid_response"
      );
    }

    if (!response.ok) {
      if (token && response.status === 401) {
        notifyUnauthorized();
      }
      if (attempt < maxRetries && isRetryableStatus(response.status)) {
        const delay = GET_RETRY_DELAYS_MS[attempt] ?? GET_RETRY_DELAYS_MS[GET_RETRY_DELAYS_MS.length - 1];
        await sleepWithAbort(delay, signal);
        continue;
      }
      const errPayload = data as ApiErrorPayload;
      const fallbackMessage =
        response.status === 401
          ? "Your session has expired. Please sign in again."
          : `Request failed (HTTP ${response.status}). Please try again.`;
      throw new ApiRequestError(
        errPayload.error?.message ?? fallbackMessage,
        response.status,
        errPayload.error?.code
      );
    }

    return data as T;
  }

  throw new ApiRequestError(FRIENDLY_NETWORK_ERROR_MESSAGE, undefined, "network_error", {
    isNetworkError: true,
  });
}

let inflightHealthRequest: Promise<HealthCheckResponse> | null = null;

async function performHealthFetch(signal?: AbortSignal): Promise<HealthCheckResponse> {
  const url = buildApiUrl("/api/v1/health");
  for (let attempt = 0; attempt <= GET_MAX_RETRIES; attempt += 1) {
    const { signal: attemptSignal, didTimeout, cleanup } = composeTimeoutSignal(
      signal,
      DEFAULT_REQUEST_TIMEOUT_MS
    );
    let response: Response;
    try {
      response = await fetch(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: attemptSignal,
      });
    } catch (err) {
      cleanup();
      if (signal?.aborted) {
        throw err;
      }
      const timedOut = didTimeout();
      if (attempt < GET_MAX_RETRIES) {
        const delay =
          GET_RETRY_DELAYS_MS[attempt] ??
          GET_RETRY_DELAYS_MS[GET_RETRY_DELAYS_MS.length - 1];
        await sleepWithAbort(delay, signal);
        continue;
      }
      throw new ApiRequestError(
        timedOut ? FRIENDLY_TIMEOUT_ERROR_MESSAGE : FRIENDLY_NETWORK_ERROR_MESSAGE,
        undefined,
        timedOut ? "request_timeout" : "network_error",
        { isNetworkError: true, isTimeout: timedOut }
      );
    } finally {
      cleanup();
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      if (attempt < GET_MAX_RETRIES && isRetryableStatus(response.status)) {
        const delay =
          GET_RETRY_DELAYS_MS[attempt] ??
          GET_RETRY_DELAYS_MS[GET_RETRY_DELAYS_MS.length - 1];
        await sleepWithAbort(delay, signal);
        continue;
      }
      throw new ApiRequestError(
        `Health service returned an unexpected response (HTTP ${response.status}).`,
        response.status
      );
    }

    if (!response.ok) {
      if (
        typeof data === "object" &&
        data !== null &&
        "status" in data &&
        (data as HealthCheckResponse).status === "degraded"
      ) {
        return data as HealthCheckResponse;
      }
      if (attempt < GET_MAX_RETRIES && isRetryableStatus(response.status)) {
        const delay =
          GET_RETRY_DELAYS_MS[attempt] ??
          GET_RETRY_DELAYS_MS[GET_RETRY_DELAYS_MS.length - 1];
        await sleepWithAbort(delay, signal);
        continue;
      }
      const errPayload = data as ApiErrorPayload;
      throw new ApiRequestError(
        errPayload.error?.message ??
          `Health check failed (HTTP ${response.status}).`,
        response.status,
        errPayload.error?.code
      );
    }

    return data as HealthCheckResponse;
  }

  throw new ApiRequestError(FRIENDLY_NETWORK_ERROR_MESSAGE, undefined, "network_error", {
    isNetworkError: true,
  });
}

export function fetchHealthStatus(
  signal?: AbortSignal,
  options?: { force?: boolean }
): Promise<HealthCheckResponse> {
  if (!signal && !options?.force && inflightHealthRequest) {
    return inflightHealthRequest;
  }
  const requestPromise = performHealthFetch(signal).finally(() => {
    if (inflightHealthRequest === requestPromise) {
      inflightHealthRequest = null;
    }
  });
  if (!signal) {
    inflightHealthRequest = requestPromise;
  }
  return requestPromise;
}

export const PRIVACY_CONSENT_POLICY_VERSION = "2026-12-v1";

// Auth API
export function registerProviderAccount(payload: {
  full_name: string;
  phone_number?: string | null;
  email?: string | null;
  password: string;
  preferred_language: string;
  organization_name?: string | null;
  provider_type?: ProviderType | null;
  consent_accepted: boolean;
  consent_policy_version?: string;
}): Promise<TokenResponse> {
  return requestJson<TokenResponse>("/api/v1/auth/register", {
    method: "POST",
    body: {
      ...payload,
      consent_policy_version:
        payload.consent_policy_version ?? PRIVACY_CONSENT_POLICY_VERSION,
    },
  });
}

export function registerSeekerAccount(payload: {
  full_name: string;
  phone_number?: string | null;
  email?: string | null;
  password: string;
  preferred_language: string;
  consent_accepted: boolean;
  consent_policy_version?: string;
}): Promise<TokenResponse> {
  return requestJson<TokenResponse>("/api/v1/auth/register-seeker", {
    method: "POST",
    body: {
      ...payload,
      consent_policy_version:
        payload.consent_policy_version ?? PRIVACY_CONSENT_POLICY_VERSION,
    },
  });
}

export function loginUser(payload: {
  identifier: string;
  password: string;
}): Promise<TokenResponse> {
  return requestJson<TokenResponse>("/api/v1/auth/login", {
    method: "POST",
    body: payload,
  });
}

export function logoutUser(token: string): Promise<void> {
  return requestJson<void>("/api/v1/auth/logout", {
    method: "POST",
    token,
  });
}

export function fetchCurrentUser(token: string): Promise<AuthMeResponse> {
  return requestJson<AuthMeResponse>("/api/v1/auth/me", { token });
}

// Provider Profile, Dashboard & Enquiries
export function fetchProviderProfile(token: string): Promise<ProviderProfileRead> {
  return requestJson<ProviderProfileRead>("/api/v1/provider/profile", { token });
}

export function saveProviderProfile(
  token: string,
  payload: ProviderProfileUpsert
): Promise<ProviderProfileRead> {
  return requestJson<ProviderProfileRead>("/api/v1/provider/profile", {
    method: "PUT",
    body: payload,
    token,
  });
}

export function fetchProviderDashboard(
  token: string
): Promise<ProviderDashboardResponse> {
  return requestJson<ProviderDashboardResponse>("/api/v1/provider/dashboard", {
    token,
  });
}

export function fetchProviderEnquiries(token: string): Promise<EnquiryRead[]> {
  return requestJson<EnquiryRead[]>("/api/v1/provider/enquiries", { token });
}

export function updateEnquiryStatus(
  token: string,
  enquiryId: string,
  status: "new" | "read" | "responded" | "closed"
): Promise<EnquiryRead> {
  return requestJson<EnquiryRead>(`/api/v1/provider/enquiries/${enquiryId}`, {
    method: "PATCH",
    body: { status },
    token,
  });
}

// Provider Listings & Photos
export function fetchProviderListings(
  token: string,
  options: { status?: OpportunityStatus | ""; includeArchived?: boolean } = {}
): Promise<ListingRead[]> {
  const params = new URLSearchParams();
  if (options.status) {
    params.set("status", options.status);
  }
  if (options.includeArchived) {
    params.set("include_archived", "true");
  }
  const query = params.toString();
  return requestJson<ListingRead[]>(
    `/api/v1/provider/listings${query ? `?${query}` : ""}`,
    { token }
  );
}

export function fetchProviderListing(
  token: string,
  listingId: string
): Promise<ListingRead> {
  return requestJson<ListingRead>(`/api/v1/provider/listings/${listingId}`, {
    token,
  });
}

export function createProviderListing(
  token: string,
  payload: ListingCreatePayload
): Promise<ListingRead> {
  return requestJson<ListingRead>("/api/v1/provider/listings", {
    method: "POST",
    body: payload,
    token,
  });
}

export function updateProviderListing(
  token: string,
  listingId: string,
  payload: Partial<ListingCreatePayload>
): Promise<ListingRead> {
  return requestJson<ListingRead>(`/api/v1/provider/listings/${listingId}`, {
    method: "PUT",
    body: payload,
    token,
  });
}

export function approveAiListing(
  token: string,
  listingId: string
): Promise<ListingRead> {
  return requestJson<ListingRead>(
    `/api/v1/provider/listings/${listingId}/approve-ai`,
    { method: "POST", token }
  );
}

export function submitProviderListing(
  token: string,
  listingId: string
): Promise<ListingRead> {
  return requestJson<ListingRead>(
    `/api/v1/provider/listings/${listingId}/submit`,
    { method: "POST", token }
  );
}

export function archiveProviderListing(
  token: string,
  listingId: string,
  archived = true
): Promise<ListingRead> {
  return requestJson<ListingRead>(
    `/api/v1/provider/listings/${listingId}/archive?archived=${archived ? "true" : "false"}`,
    { method: "POST", token }
  );
}

export function deleteProviderListingPhoto(
  token: string,
  listingId: string,
  filename: string
): Promise<ListingRead> {
  return requestJson<ListingRead>(
    `/api/v1/provider/listings/${listingId}/photos/${encodeURIComponent(filename)}`,
    { method: "DELETE", token }
  );
}

export async function uploadListingPhoto(
  token: string,
  listingId: string,
  file: File,
  options?: { timeoutMs?: number }
): Promise<ListingRead> {
  const formData = new FormData();
  formData.append("file", file);

  const { signal, didTimeout, cleanup } = composeTimeoutSignal(
    undefined,
    options?.timeoutMs ?? PHOTO_UPLOAD_TIMEOUT_MS
  );
  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(`/api/v1/provider/listings/${listingId}/photos`),
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
        signal,
      }
    );
  } catch {
    cleanup();
    const timedOut = didTimeout();
    throw new ApiRequestError(
      timedOut ? FRIENDLY_TIMEOUT_ERROR_MESSAGE : FRIENDLY_NETWORK_ERROR_MESSAGE,
      undefined,
      timedOut ? "request_timeout" : "network_error",
      { isNetworkError: true, isTimeout: timedOut }
    );
  } finally {
    cleanup();
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiRequestError(
      `Photo upload returned an unexpected response (HTTP ${response.status}).`,
      response.status
    );
  }
  if (!response.ok) {
    if (token && response.status === 401) {
      notifyUnauthorized();
    }
    const errPayload = data as ApiErrorPayload;
    throw new ApiRequestError(
      errPayload.error?.message ?? "Failed to upload photo.",
      response.status,
      errPayload.error?.code
    );
  }
  return data as ListingRead;
}

// AI-Assisted Listing Creation
export function runAiListingAssist(
  token: string,
  payload: AIAssistRequest
): Promise<AIAssistResponse> {
  return requestJson<AIAssistResponse>("/api/v1/provider/ai/assist-listing", {
    method: "POST",
    body: payload,
    token,
  });
}

// Public Verified Opportunities & Enquiries
export function fetchPublicVerifiedListings(options?: {
  category?: string | null;
  q?: string | null;
}): Promise<PublicListingRead[]> {
  const params = new URLSearchParams();
  if (options?.category) params.set("category", options.category);
  if (options?.q) params.set("q", options.q);
  const query = params.toString();
  return requestJson<PublicListingRead[]>(
    `/api/v1/opportunities${query ? `?${query}` : ""}`
  );
}

// Admin Verification & Moderation
export function fetchAdminListings(
  token: string,
  options: { status?: OpportunityStatus | ""; includeArchived?: boolean } = {}
): Promise<ListingRead[]> {
  const params = new URLSearchParams();
  if (options.status) params.set("status", options.status);
  if (options.includeArchived) params.set("include_archived", "true");
  const query = params.toString();
  return requestJson<ListingRead[]>(
    `/api/v1/admin/listings${query ? `?${query}` : ""}`,
    { token }
  );
}

export function fetchAdminListing(
  token: string,
  listingId: string
): Promise<ListingRead> {
  return requestJson<ListingRead>(`/api/v1/admin/listings/${listingId}`, {
    token,
  });
}

export function reviewAdminListing(
  token: string,
  listingId: string,
  payload: ListingReviewRequest
): Promise<ListingRead> {
  return requestJson<ListingRead>(`/api/v1/admin/listings/${listingId}/review`, {
    method: "POST",
    body: payload,
    token,
  });
}

export function archiveAdminListing(
  token: string,
  listingId: string,
  archived = true
): Promise<ListingRead> {
  return requestJson<ListingRead>(
    `/api/v1/admin/listings/${listingId}/archive?archived=${archived ? "true" : "false"}`,
    {
      method: "POST",
      token,
    }
  );
}

export function fetchAdminReports(
  token: string,
  status?: string
): Promise<ListingReportRead[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return requestJson<ListingReportRead[]>(`/api/v1/admin/reports${query}`, {
    token,
  });
}

export function reviewAdminReport(
  token: string,
  reportId: string,
  payload: { status: "reviewed" | "dismissed"; admin_notes?: string | null }
): Promise<ListingReportRead> {
  return requestJson<ListingReportRead>(`/api/v1/admin/reports/${reportId}`, {
    method: "PATCH",
    body: payload,
    token,
  });
}

export function fetchAdminAuditLogs(
  token: string,
  limit = 100
): Promise<AdminAuditLogRead[]> {
  return requestJson<AdminAuditLogRead[]>(
    `/api/v1/admin/audit-logs?limit=${limit}`,
    { token }
  );
}

export function reportPublicOpportunity(
  listingId: string,
  payload: ListingReportCreatePayload
): Promise<ListingReportRead> {
  return requestJson<ListingReportRead>(
    `/api/v1/opportunities/${listingId}/report`,
    {
      method: "POST",
      body: payload,
    }
  );
}

// Seeker Profile & Constraint Matching
export function fetchSeekerProfile(token: string): Promise<SeekerProfileRead> {
  return requestJson<SeekerProfileRead>("/api/v1/seeker/profile", { token });
}

export function saveSeekerProfile(
  token: string,
  payload: SeekerProfileUpsert
): Promise<SeekerProfileRead> {
  return requestJson<SeekerProfileRead>("/api/v1/seeker/profile", {
    method: "PUT",
    body: payload,
    token,
  });
}

export function fetchSeekerRecommendations(
  token: string
): Promise<SeekerRecommendationsResponse> {
  return requestJson<SeekerRecommendationsResponse>(
    "/api/v1/seeker/recommendations",
    { token }
  );
}

export function fetchPublicOpportunityDetail(
  listingId: string
): Promise<PublicListingRead> {
  return requestJson<PublicListingRead>(`/api/v1/opportunities/${listingId}`);
}

export function submitPublicEnquiry(
  listingId: string,
  payload: {
    seeker_name: string;
    seeker_contact: string;
    message: string;
    consent_accepted: boolean;
    consent_policy_version?: string;
  }
): Promise<EnquiryRead> {
  return requestJson<EnquiryRead>(`/api/v1/opportunities/${listingId}/enquiries`, {
    method: "POST",
    body: {
      ...payload,
      consent_policy_version:
        payload.consent_policy_version ?? PRIVACY_CONSENT_POLICY_VERSION,
    },
  });
}

export function withdrawOpportunityEnquiry(
  listingId: string,
  enquiryId: string,
  withdrawalToken: string
): Promise<EnquiryWithdrawResponse> {
  return requestJson<EnquiryWithdrawResponse>(
    `/api/v1/opportunities/${listingId}/enquiries/${enquiryId}/withdraw`,
    {
      method: "POST",
      body: { withdrawal_token: withdrawalToken },
    }
  );
}

export function withdrawEnquiryById(
  enquiryId: string,
  withdrawalToken: string
): Promise<EnquiryWithdrawResponse> {
  return requestJson<EnquiryWithdrawResponse>(
    `/api/v1/enquiries/${enquiryId}/withdraw`,
    {
      method: "POST",
      body: { withdrawal_token: withdrawalToken },
    }
  );
}

// Module 2: Customer Discovery, Matching, Analytics & Evaluation
export function extractCustomerRequirements(
  query: string
): Promise<ExtractRequirementsResponse> {
  return requestJson<ExtractRequirementsResponse>(
    "/api/v1/discovery/extract-requirements",
    { method: "POST", body: { query } }
  );
}

export function runDiscoveryMatch(
  payload: DiscoveryMatchRequest
): Promise<DiscoveryMatchResponse> {
  return requestJson<DiscoveryMatchResponse>("/api/v1/discovery/match", {
    method: "POST",
    body: payload,
  });
}

export function recordDiscoveryImpression(payload: {
  search_id?: string | null;
  opportunity_id: string;
  event_type: "impression_click" | "view";
}): Promise<{ status: string }> {
  return requestJson<{ status: string }>("/api/v1/discovery/impressions", {
    method: "POST",
    body: payload,
  });
}

export function fetchDiscoveryAnalytics(): Promise<DiscoveryAnalyticsResponse> {
  return requestJson<DiscoveryAnalyticsResponse>("/api/v1/discovery/analytics");
}

export function fetchEvaluationBenchmark(
  k = 3
): Promise<EvaluationBenchmarkResponse> {
  return requestJson<EvaluationBenchmarkResponse>(
    `/api/v1/discovery/evaluation?k=${k}`
  );
}
