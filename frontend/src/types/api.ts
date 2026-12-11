export interface DatabaseHealth {
  status: "connected" | "error";
  dialect: string;
  detail?: string | null;
}

export interface HealthCheckResponse {
  status: "healthy" | "degraded";
  service: string;
  version: string;
  environment: string;
  timestamp: string;
  database: DatabaseHealth;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

export type UserRole = "seeker" | "provider" | "coordinator" | "admin";

export type ProviderType =
  | "fpo"
  | "shg"
  | "msme"
  | "ngo"
  | "govt_scheme"
  | "local_enterprise"
  | "individual"
  | "producer"
  | "artisan"
  | "dairy_enterprise"
  | "traditional_food_maker"
  | "homestay_owner"
  | "micro_enterprise";

export type OpportunityCategory =
  | "agriculture_farm_products"
  | "dairy_allied_livelihoods"
  | "traditional_food"
  | "arts_handicrafts"
  | "rural_experiences_tourism"
  | "local_services"
  | "training_skill_opportunities"
  | "agriculture"
  | "dairy_livestock"
  | "handicrafts"
  | "skill_training"
  | "rural_services"
  | "micro_enterprise"
  | "seasonal_work";

export type OpportunityStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "verified"
  | "rejected"
  | "suspended"
  | "active"
  | "paused"
  | "closed";

export interface UserRead {
  id: string;
  full_name: string;
  phone_number: string | null;
  email: string | null;
  preferred_language: string;
  role: UserRole;
  is_active: boolean;
  consent_accepted?: boolean;
  consent_accepted_at?: string | null;
  consent_policy_version?: string | null;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_at: string;
  user: UserRead;
  has_provider_profile: boolean;
  has_seeker_profile?: boolean;
}

export interface AuthMeResponse {
  user: UserRead;
  has_provider_profile: boolean;
  provider_profile_id: string | null;
  has_seeker_profile?: boolean;
  seeker_profile_id?: string | null;
}

export interface LocationInput {
  state: string;
  district: string;
  block?: string | null;
  village_or_panchayat?: string | null;
  pincode?: string | null;
}

export interface LocationRead extends LocationInput {
  id: string;
}

export interface ProviderProfileUpsert {
  organization_name: string;
  provider_type: ProviderType;
  enterprise_category?: string | null;
  bio?: string | null;
  preferred_language: string;
  contact_phone?: string | null;
  contact_email?: string | null;
  whatsapp_number?: string | null;
  show_phone_publicly: boolean;
  show_email_publicly: boolean;
  preferred_contact_channel: "platform_enquiry" | "phone" | "whatsapp" | "email";
  service_area_description?: string | null;
  location: LocationInput;
}

export interface ProviderProfileRead extends Omit<ProviderProfileUpsert, "location"> {
  id: string;
  user_id: string;
  is_verified: boolean;
  location: LocationRead | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStatusCounts {
  total_listings: number;
  draft_listings: number;
  submitted_listings: number;
  under_review_listings: number;
  verified_listings: number;
  rejected_listings: number;
  suspended_listings: number;
  archived_listings: number;
  new_enquiries: number;
}

export interface AuditLogRead {
  id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface ListingPerformanceItem {
  listing_id: string;
  title: string;
  status: string;
  view_count: number;
  enquiry_count: number;
}

export interface DailyActivityItem {
  date: string;
  views_count: number;
  enquiries_count: number;
}

export interface ProviderDashboardResponse {
  provider_name: string;
  organization_name: string;
  is_profile_complete: boolean;
  counts: DashboardStatusCounts;
  recent_activity: AuditLogRead[];
  listing_performance: ListingPerformanceItem[];
  daily_activity_summary?: DailyActivityItem[];
}

export interface EnquiryRead {
  id: string;
  opportunity_id: string;
  listing_title: string;
  seeker_name: string;
  seeker_contact: string;
  message: string;
  status: "new" | "read" | "responded" | "closed" | "withdrawn";
  consent_accepted?: boolean;
  consent_accepted_at?: string | null;
  consent_policy_version?: string | null;
  consent_withdrawn?: boolean;
  consent_withdrawn_at?: string | null;
  withdrawal_token?: string;
  created_at: string;
}

export interface EnquiryWithdrawResponse {
  id: string;
  opportunity_id: string;
  listing_title: string;
  status: "withdrawn";
  consent_accepted: boolean;
  consent_withdrawn: boolean;
  consent_withdrawn_at: string;
  consent_policy_version?: string | null;
  notice: string;
}

export interface ListingCreatePayload {
  title: string;
  category: OpportunityCategory;
  description: string;
  raw_input_text?: string | null;
  offerings: string[];
  compensation_min?: number | null;
  compensation_max?: number | null;
  compensation_unit?: string | null;
  service_area?: string | null;
  location?: LocationInput | null;
  capacity_or_quantity?: string | null;
  seasonal_availability?: string | null;
  required_skills: string[];
  required_tools_assets: string[];
  minimum_qualifications?: string | null;
  language_requirements: string[];
  working_delivery_conditions?: string | null;
  enquiry_preferences: Record<string, unknown>;
  photo_urls: string[];
  ai_assisted: boolean;
  ai_approved_by_provider: boolean;
}

export interface AdminProviderSummary {
  provider_id: string;
  organization_name: string;
  provider_type: string;
  contact_name: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  location_summary: string | null;
  is_verified: boolean;
}

export interface ListingRead extends ListingCreatePayload {
  id: string;
  provider_id: string;
  organization_name: string;
  provider?: AdminProviderSummary | null;
  location: LocationRead | null;
  status: OpportunityStatus;
  ai_approved_at: string | null;
  submitted_at: string | null;
  verified_at: string | null;
  verification_feedback: string | null;
  is_archived: boolean;
  archived_at: string | null;
  view_count: number;
  enquiry_count: number;
  created_at: string;
  updated_at: string;
}

export interface PublicListingRead {
  id: string;
  title: string;
  category: OpportunityCategory;
  description: string;
  offerings: string[];
  compensation_min: number | null;
  compensation_max: number | null;
  compensation_unit: string | null;
  service_area: string | null;
  location: LocationRead | null;
  capacity_or_quantity: string | null;
  seasonal_availability: string | null;
  required_skills: string[];
  required_tools_assets: string[];
  minimum_qualifications: string | null;
  language_requirements: string[];
  working_delivery_conditions: string | null;
  photo_urls: string[];
  organization_name: string;
  provider_type: string;
  preferred_contact_channel: string;
  public_contact_phone: string | null;
  public_contact_email: string | null;
  verified_at: string | null;
  missing_info_notices?: string[];
}

// --- Module 2: Discovery, Matching, Analytics & Evaluation ---

export interface ExtractRequirementsResponse {
  raw_query: string;
  category: string | null;
  category_confident: boolean;
  keywords: string[];
  location: string | null;
  max_budget: number | null;
  quantity: string | null;
  availability_requirement: string | null;
  additional_preferences: string[];
  uncertain_fields: string[];
  clarification_messages: string[];
  is_unrecognized: boolean;
}

export interface DiscoveryMatchRequest {
  raw_query: string;
  category?: string | null;
  keywords?: string[];
  location?: string | null;
  max_budget?: number | null;
  quantity?: string | null;
  availability_requirement?: string | null;
  additional_preferences?: string[];
  limit?: number;
  offset?: number;
}

export interface ComponentScoresRead {
  preference_relevance: number;
  location_suitability: number;
  availability_suitability: number;
  category_relevance: number;
  opportunity_contribution: number;
}

export interface RecommendedListingCard {
  listing_id: string;
  provider_id: string;
  title: string;
  category: string;
  category_label: string;
  description: string;
  offerings: string[];
  location: LocationRead | null;
  service_area: string | null;
  compensation_min: number | null;
  compensation_max: number | null;
  compensation_unit: string | null;
  seasonal_availability: string | null;
  capacity_or_quantity: string | null;
  organization_name: string;
  provider_type: string;
  preferred_contact_channel: string;
  public_contact_phone: string | null;
  public_contact_email: string | null;
  photo_urls: string[];
  match_score: number;
  component_scores: ComponentScoresRead;
  explanation_reasons: string[];
  qualifications: string[];
  matched_keywords: string[];
}

export interface SuggestedAlternativeAction {
  action_key: string;
  label: string;
  description: string;
}

export interface RankingFormulaWeightsRead {
  w1_preference: number;
  w2_location: number;
  w3_availability: number;
  w4_category: number;
  w5_opportunity: number;
  formula: string;
}

export interface DiscoveryMatchResponse {
  search_id: string;
  algorithm_version: string;
  weights: RankingFormulaWeightsRead;
  applied_requirements: DiscoveryMatchRequest;
  total_evaluated: number;
  total_eligible: number;
  returned_count: number;
  limit: number;
  offset: number;
  matches: RecommendedListingCard[];
  no_match_reason: string | null;
  suggested_actions: SuggestedAlternativeAction[];
  excluded_summary: Record<string, number>;
}

export interface ProviderExposureItem {
  provider_id: string;
  organization_name: string;
  impressions_count: number;
  share_percentage: number;
}

export interface CategoryConversionItem {
  category: string;
  category_label: string;
  impressions_count: number;
  enquiries_count: number;
  conversion_rate: number | null;
  note: string | null;
}

export interface GeographicDistributionItem {
  district: string;
  state: string;
  verified_listings_count: number;
  impressions_count: number;
}

export interface DiscoveryAnalyticsResponse {
  eligible_providers_count: number;
  eligible_listings_count: number;
  total_searches: number;
  total_impressions: number;
  providers_receiving_recommendations: number;
  category_coverage_count: number;
  total_supported_categories: number;
  exposure_concentration_hhi: number;
  top_provider_exposure_share: number;
  provider_exposure_distribution: ProviderExposureItem[];
  category_breakdown: CategoryConversionItem[];
  geographic_breakdown?: GeographicDistributionItem[];
  data_disclaimer: string;
}

export interface ListingReportCreatePayload {
  reason:
    | "inaccurate_information"
    | "unavailable_or_closed"
    | "misleading_pricing"
    | "safety_or_quality_concern"
    | "spam_or_duplicate"
    | "other";
  details: string;
  reporter_name?: string | null;
  reporter_contact?: string | null;
}

export interface ListingReportRead {
  id: string;
  opportunity_id: string;
  listing_title: string;
  organization_name: string;
  reporter_name: string | null;
  reporter_contact: string | null;
  reason: string;
  details: string;
  status: string;
  admin_notes: string | null;
  reviewed_by_user_id: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface AdminAuditLogRead {
  id: string;
  actor_user_id: string | null;
  actor_role: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface BenchmarkSystemRead {
  system_name: string;
  k: number;
  query_count: number;
  precision_at_k: number;
  constraint_satisfaction_rate: number;
  provider_exposure_diversity: number;
  category_coverage: number;
  mean_relevance_score: number;
  exposure_concentration_hhi: number;
  unique_providers_surfaced: number;
  total_catalog_providers: number;
  unique_categories_surfaced: int_or_num;
}

type int_or_num = number;

export interface EvaluationBenchmarkResponse {
  is_synthetic_benchmark: boolean;
  note: string;
  k: number;
  baseline: BenchmarkSystemRead;
  proposed: BenchmarkSystemRead;
  generated_at: string;
}

export interface AIAssistRequest {
  raw_text: string;
  source_language: string;
  district?: string | null;
  block?: string | null;
  village?: string | null;
  clarifications?: Record<string, string>;
}

export interface AIAssistResponse {
  engine_mode: string;
  extractor_version: string;
  external_llm_connected: boolean;
  notice: string;
  original_text: string;
  title: string;
  category: OpportunityCategory;
  generated_description: string;
  offerings: string[];
  compensation_min: number | null;
  compensation_max: number | null;
  compensation_unit: string | null;
  location_service_area: string | null;
  capacity_or_quantity: string | null;
  seasonal_availability: string | null;
  required_skills: string[];
  required_tools_assets: string[];
  minimum_qualifications: string | null;
  language_requirements: string[];
  contact_preferences: string | null;
  missing_fields: string[];
  clarifying_questions: string[];
  field_confidence: Record<string, number>;
}

export type ListingReviewDecision =
  | "under_review"
  | "verified"
  | "rejected"
  | "suspended";

export interface ListingReviewRequest {
  decision: ListingReviewDecision;
  feedback?: string | null;
}

export interface SeekerConstraintsInput {
  max_travel_km: number | null;
  available_hours_per_week: number | null;
  assets_owned: string[];
  preferred_categories: string[];
}

export interface SeekerProfileUpsert {
  preferred_language: string;
  skills: string[];
  livelihood_goals?: string | null;
  constraints: SeekerConstraintsInput;
  location?: LocationInput | null;
}

export interface SeekerProfileRead {
  id: string;
  user_id: string;
  full_name: string;
  preferred_language: string;
  skills: string[];
  livelihood_goals: string | null;
  constraints: SeekerConstraintsInput;
  location: LocationRead | null;
  created_at: string;
  updated_at: string;
}

export interface SeekerConstraintViolationRead {
  constraint_name: string;
  severity: "hard" | "soft" | string;
  expected: string;
  actual: string;
}

export interface SeekerMatchItem {
  listing_id: string;
  title: string;
  category: string;
  organization_name: string;
  description: string;
  location: LocationRead | null;
  service_area: string | null;
  compensation_min: number | null;
  compensation_max: number | null;
  compensation_unit: string | null;
  required_skills: string[];
  required_tools_assets: string[];
  language_requirements: string[];
  is_eligible: boolean;
  skill_overlap_score: number;
  matched_skills: string[];
  violations: SeekerConstraintViolationRead[];
  explanation: string;
}

export interface SeekerRecommendationsResponse {
  seeker_id: string;
  total_evaluated: number;
  eligible_count: number;
  recommendations: SeekerMatchItem[];
}
