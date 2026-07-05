export type VisibilityStatus = "visible" | "not_visible" | "unknown";
export type IntentType = "comparison" | "transactional" | "informational" | "navigational";
export type Priority = "high" | "medium" | "low";
export type ContentType = "blog_post" | "landing_page" | "faq" | "comparison_page" | "case_study";
export type RunStatus = "running" | "completed" | "partial" | "failed";

export interface ProfileStats {
  total_queries_discovered: number;
  avg_opportunity_score: number | null;
  total_recommendations: number;
  last_run_status: RunStatus | null;
  last_run_at: string | null;
  total_runs: number;
}

export interface BusinessProfile {
  profile_uuid: string;
  name: string;
  domain: string;
  industry: string;
  description: string;
  competitors: string[];
  status: string;
  created_at: string;
  updated_at: string;
  stats?: ProfileStats;
}

export interface DiscoveredQuery {
  query_uuid: string;
  profile_uuid: string;
  run_uuid: string | null;
  query_text: string;
  intent_type: IntentType;
  estimated_search_volume: number;
  competitive_difficulty: number;
  opportunity_score: number;
  score_history: number[];
  domain_visible: boolean;
  visibility_position: number | null;
  visibility_status: VisibilityStatus;
  visibility_reasoning: string | null;
  cited_domains: string[];
  share_of_voice: number;
  discovered_at: string;
  updated_at: string;
}

export interface ContentRecommendation {
  recommendation_uuid: string;
  profile_uuid: string;
  target_query_uuid: string | null;
  content_type: ContentType;
  title: string;
  rationale: string;
  target_keywords: string[];
  priority: Priority;
  created_at: string;
}

export interface PipelineRun {
  run_uuid: string;
  profile_uuid: string;
  status: RunStatus;
  queries_discovered: number;
  queries_scored: number;
  recommendations_generated: number;
  tokens_used: number | null;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
}

export interface PipelineRunSummary extends PipelineRun {
  top_opportunity_queries: DiscoveredQuery[];
  recommendations: ContentRecommendation[];
}

export interface PaginationMeta {
  page: number;
  per_page: number;
  total_items: number;
  total_pages: number;
}

export interface QueriesResponse {
  queries: DiscoveredQuery[];
  pagination: PaginationMeta;
}

export interface QueryFilters {
  min_score?: number;
  status?: VisibilityStatus;
  search?: string;
  page?: number;
  per_page?: number;
}

export interface CreateProfileInput {
  name: string;
  domain: string;
  industry: string;
  description: string;
  competitors: string[];
}

export interface DomainCount {
  domain: string;
  count: number;
}

export interface BrandEntity extends DomainCount {
  name: string;
}

export interface ShareOfVoiceEntry {
  domain: string;
  name: string;
  is_you: boolean;
  pct: number;
}

export interface ProfileInsights {
  total_mentions: number;
  total_search_volume: number;
  total_visible_volume: number;
  total_queries: number;
  top_source_domains: DomainCount[];
  top_brand_entities: BrandEntity[];
  share_of_voice: ShareOfVoiceEntry[];
  avg_opportunity_score_delta_pct: number | null;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}
