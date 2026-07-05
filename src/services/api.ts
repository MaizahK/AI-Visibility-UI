import type {
  BusinessProfile,
  ContentRecommendation,
  CreateProfileInput,
  DiscoveredQuery,
  PipelineRun,
  PipelineRunSummary,
  ProfileInsights,
  QueriesResponse,
  QueryFilters,
} from "../types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000";

export class ApiError extends Error {
  code: string;
  details: Record<string, unknown>;
  status: number;

  constructor(message: string, code: string, status: number, details: Record<string, unknown> = {}) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...init,
    });
  } catch {
    throw new ApiError(
      "Could not reach the API. Is the backend running?",
      "network_error",
      0
    );
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    let code = "unknown_error";
    let details: Record<string, unknown> = {};
    try {
      const body = await response.json();
      message = body?.error?.message ?? message;
      code = body?.error?.code ?? code;
      details = body?.error?.details ?? {};
    } catch {
      // response body wasn't JSON; keep the generic message
    }
    throw new ApiError(message, code, response.status, details);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

function buildQueryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  listProfiles: () => request<{ profiles: BusinessProfile[] }>("/api/v1/profiles"),

  createProfile: (input: CreateProfileInput) =>
    request<BusinessProfile>("/api/v1/profiles", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  getProfile: (profileUuid: string) =>
    request<BusinessProfile>(`/api/v1/profiles/${profileUuid}`),

  getInsights: (profileUuid: string) =>
    request<ProfileInsights>(`/api/v1/profiles/${profileUuid}/insights`),

  runPipeline: (profileUuid: string) =>
    request<PipelineRunSummary>(`/api/v1/profiles/${profileUuid}/run`, { method: "POST" }),

  listRuns: (profileUuid: string) =>
    request<{ runs: PipelineRun[] }>(`/api/v1/profiles/${profileUuid}/runs`),

  listQueries: (profileUuid: string, filters: QueryFilters = {}) =>
    request<QueriesResponse>(
      `/api/v1/profiles/${profileUuid}/queries${buildQueryString({
        min_score: filters.min_score,
        status: filters.status,
        search: filters.search,
        page: filters.page,
        per_page: filters.per_page,
      })}`
    ),

  listRecommendations: (profileUuid: string) =>
    request<{ recommendations: ContentRecommendation[] }>(
      `/api/v1/profiles/${profileUuid}/recommendations`
    ),

  recheckQuery: (queryUuid: string) =>
    request<DiscoveredQuery>(`/api/v1/queries/${queryUuid}/recheck`, { method: "POST" }),
};
