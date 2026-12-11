"""Evaluation metrics and Module 2 Baseline vs Proposed reproducible benchmark."""

from dataclasses import dataclass
import math
from typing import Sequence

from ai.contracts import (
    CustomerRequirements,
    DiscoverableOpportunity,
    DiscoveryMatchCandidate,
    EvaluationReport,
    EvaluationSample,
)
from ai.explanations import GroundedDiscoveryExplanationGenerator
from ai.matching import HybridDiscoveryMatcher
from ai.ranking import BaselineKeywordPopularityRanker, CommunityAwareDiscoveryRanker


def precision_at_k(
    recommended_ids: Sequence[str],
    relevant_ids: frozenset[str] | set[str],
    k: int,
) -> float:
    """Compute Precision@K for a single ranked recommendation list."""
    if k <= 0:
        raise ValueError("k must be a positive integer.")
    top_k = list(recommended_ids[:k])
    if not top_k:
        return 0.0
    hits = sum(1 for item_id in top_k if item_id in relevant_ids)
    return hits / len(top_k)


def recall_at_k(
    recommended_ids: Sequence[str],
    relevant_ids: frozenset[str] | set[str],
    k: int,
) -> float:
    """Compute Recall@K for a single ranked recommendation list."""
    if k <= 0:
        raise ValueError("k must be a positive integer.")
    if not relevant_ids:
        return 0.0
    top_k = recommended_ids[:k]
    hits = sum(1 for item_id in top_k if item_id in relevant_ids)
    return hits / len(relevant_ids)


def ndcg_at_k(
    recommended_ids: Sequence[str],
    relevant_ids: frozenset[str] | set[str],
    k: int,
) -> float:
    """Compute binary Normalized Discounted Cumulative Gain (NDCG@K)."""
    if k <= 0:
        raise ValueError("k must be a positive integer.")
    if not relevant_ids:
        return 0.0

    top_k = recommended_ids[:k]
    dcg = sum(
        1.0 / math.log2(idx + 2)
        for idx, item_id in enumerate(top_k)
        if item_id in relevant_ids
    )
    ideal_hits = min(len(relevant_ids), k)
    idcg = sum(1.0 / math.log2(idx + 2) for idx in range(ideal_hits))
    return dcg / idcg if idcg > 0 else 0.0


def extraction_field_f1(
    predicted_fields: dict[str, str],
    expected_fields: dict[str, str],
) -> float:
    """Compute exact-match micro-F1 across structured extraction fields."""
    if not predicted_fields and not expected_fields:
        return 1.0
    if not predicted_fields or not expected_fields:
        return 0.0

    normalized_pred = {
        k: v.strip().lower() for k, v in predicted_fields.items() if v.strip()
    }
    normalized_exp = {
        k: v.strip().lower() for k, v in expected_fields.items() if v.strip()
    }
    if not normalized_pred and not normalized_exp:
        return 1.0
    if not normalized_pred or not normalized_exp:
        return 0.0

    true_positives = sum(
        1
        for key, value in normalized_pred.items()
        if normalized_exp.get(key) == value
    )
    precision = true_positives / len(normalized_pred)
    recall = true_positives / len(normalized_exp)
    if precision + recall == 0:
        return 0.0
    return (2 * precision * recall) / (precision + recall)


def evaluate_recommendations(
    samples: Sequence[EvaluationSample],
    k: int = 5,
) -> EvaluationReport:
    """Aggregate Precision@K, Recall@K, NDCG@K, and constraint satisfaction rate."""
    if k <= 0:
        raise ValueError("k must be a positive integer.")
    if not samples:
        return EvaluationReport(
            k=k,
            sample_count=0,
            precision_at_k=0.0,
            recall_at_k=0.0,
            ndcg_at_k=0.0,
            constraint_satisfaction_rate=0.0,
        )

    precisions = [precision_at_k(s.recommended_ids, s.relevant_ids, k) for s in samples]
    recalls = [recall_at_k(s.recommended_ids, s.relevant_ids, k) for s in samples]
    ndcgs = [ndcg_at_k(s.recommended_ids, s.relevant_ids, k) for s in samples]

    all_constraint_flags = [
        flag for s in samples for flag in s.constraint_satisfied_flags[:k]
    ]
    constraint_rate = (
        sum(1 for flag in all_constraint_flags if flag) / len(all_constraint_flags)
        if all_constraint_flags
        else 0.0
    )

    n = len(samples)
    return EvaluationReport(
        k=k,
        sample_count=n,
        precision_at_k=round(sum(precisions) / n, 4),
        recall_at_k=round(sum(recalls) / n, 4),
        ndcg_at_k=round(sum(ndcgs) / n, 4),
        constraint_satisfaction_rate=round(constraint_rate, 4),
    )


# --- Module 2: Reproducible Synthetic Benchmark & Fairness Evaluation ---


@dataclass(frozen=True)
class SyntheticBenchmarkQuery:
    query_id: str
    requirements: CustomerRequirements
    relevant_ids: frozenset[str]


@dataclass(frozen=True)
class SystemBenchmarkMetrics:
    system_name: str
    k: int
    query_count: int
    precision_at_k: float
    constraint_satisfaction_rate: float
    provider_exposure_diversity: float
    category_coverage: float
    mean_relevance_score: float
    exposure_concentration_hhi: float
    unique_providers_surfaced: int
    total_catalog_providers: int
    unique_categories_surfaced: int


@dataclass(frozen=True)
class BenchmarkComparisonReport:
    is_synthetic_benchmark: bool
    k: int
    baseline: SystemBenchmarkMetrics
    proposed: SystemBenchmarkMetrics


def create_synthetic_discovery_benchmark() -> tuple[
    tuple[DiscoverableOpportunity, ...],
    tuple[SyntheticBenchmarkQuery, ...],
]:
    """Build a transparent, synthetic catalog and query set for reproducible evaluation."""
    catalog = (
        DiscoverableOpportunity(
            opportunity_id="syn-turm-1",
            provider_id="prov-pop-1",
            title="Guntur Organic Turmeric Powder (Popular FPO)",
            category="agriculture_farm_products",
            description="Sun-dried organic turmeric haldi powder packed in 1 kg bags.",
            status="verified",
            offerings=("organic turmeric powder", "haldi"),
            compensation_min=450.0,
            compensation_max=480.0,
            compensation_unit="INR/kg",
            state="Andhra Pradesh",
            district="Guntur",
            service_area="Guntur district",
            seasonal_availability="Year-round",
            organization_name="Guntur Spice Hub FPO",
            provider_type="fpo",
            provider_total_impressions=120,
            listing_enquiries=18,
        ),
        DiscoverableOpportunity(
            opportunity_id="syn-turm-2",
            provider_id="prov-new-1",
            title="Natural Farm Turmeric Powder — Tenali Women SHG",
            category="agriculture_farm_products",
            description="Single-origin organic turmeric powder grown by local women farmers near Guntur.",
            status="verified",
            offerings=("organic turmeric powder", "raw turmeric"),
            compensation_min=420.0,
            compensation_max=460.0,
            compensation_unit="INR/kg",
            state="Andhra Pradesh",
            district="Guntur",
            block="Tenali",
            service_area="Tenali & Guntur",
            seasonal_availability="Year-round",
            organization_name="Tenali Pragati Mahila SHG",
            provider_type="shg",
            provider_total_impressions=1,
            listing_enquiries=0,
        ),
        DiscoverableOpportunity(
            opportunity_id="syn-turm-3",
            provider_id="prov-new-2",
            title="Premium Export Turmeric — Over Budget",
            category="agriculture_farm_products",
            description="Organic turmeric powder bulk gift hamper near Guntur.",
            status="verified",
            offerings=("organic turmeric powder",),
            compensation_min=1400.0,
            compensation_max=1600.0,
            compensation_unit="INR/pack",
            state="Andhra Pradesh",
            district="Guntur",
            seasonal_availability="Year-round",
            organization_name="Amaravati Naturals",
            provider_type="msme",
            provider_total_impressions=45,
            listing_enquiries=4,
        ),
        DiscoverableOpportunity(
            opportunity_id="syn-food-1",
            provider_id="prov-pop-1",
            title="Guntur Spice Hub Millet Tiffin",
            category="traditional_food",
            description="Millet snack boxes and traditional pickles in Guntur.",
            status="verified",
            offerings=("millet snacks", "pickles"),
            compensation_min=250.0,
            compensation_unit="INR/box",
            state="Andhra Pradesh",
            district="Guntur",
            seasonal_availability="Year-round",
            organization_name="Guntur Spice Hub FPO",
            provider_type="fpo",
            provider_total_impressions=120,
            listing_enquiries=12,
        ),
        DiscoverableOpportunity(
            opportunity_id="syn-food-2",
            provider_id="prov-new-3",
            title="Kondapalli Village Family Lunch & Traditional Meals",
            category="traditional_food",
            description="Authentic Andhra traditional village food experience cooked fresh for families near Vijayawada.",
            status="verified",
            offerings=("traditional village food", "family meal", "jaggery sweets"),
            compensation_min=350.0,
            compensation_max=500.0,
            compensation_unit="INR/person",
            state="Andhra Pradesh",
            district="Vijayawada",
            block="Kondapalli",
            service_area="Vijayawada & NTR district",
            seasonal_availability="Weekend & Year-round",
            organization_name="Annapurna Rural Kitchen SHG",
            provider_type="shg",
            provider_total_impressions=0,
            listing_enquiries=0,
        ),
        DiscoverableOpportunity(
            opportunity_id="syn-craft-1",
            provider_id="prov-new-4",
            title="Kondapalli Wooden Toys & Bamboo Handicrafts",
            category="arts_handicrafts",
            description="Handcrafted wooden toys and bamboo baskets made by village artisans near Vijayawada.",
            status="verified",
            offerings=("wooden toys", "bamboo baskets", "handicrafts"),
            compensation_min=300.0,
            compensation_max=900.0,
            compensation_unit="INR/piece",
            state="Andhra Pradesh",
            district="Vijayawada",
            seasonal_availability="Year-round",
            organization_name="Kondapalli Artisan Guild",
            provider_type="artisan",
            provider_total_impressions=2,
            listing_enquiries=0,
        ),
        DiscoverableOpportunity(
            opportunity_id="syn-dairy-1",
            provider_id="prov-new-5",
            title="Fresh A2 Cow Milk & Bilona Ghee — Mangalagiri Dairy",
            category="dairy_allied_livelihoods",
            description="Daily morning delivery of fresh A2 cow milk and traditional bilona ghee in Guntur.",
            status="verified",
            offerings=("a2 cow milk", "bilona ghee"),
            compensation_min=75.0,
            compensation_max=85.0,
            compensation_unit="INR/litre",
            state="Andhra Pradesh",
            district="Guntur",
            block="Mangalagiri",
            seasonal_availability="Year-round",
            organization_name="Mangalagiri Pashupalak Collective",
            provider_type="dairy_enterprise",
            provider_total_impressions=1,
            listing_enquiries=0,
        ),
        DiscoverableOpportunity(
            opportunity_id="syn-tour-1",
            provider_id="prov-new-6",
            title="Krishna River Farm Stay & Village Walk",
            category="rural_experiences_tourism",
            description="Weekend rural homestay and guided organic farm tour near Vijayawada.",
            status="verified",
            offerings=("farm stay", "village tour"),
            compensation_min=1200.0,
            compensation_max=1800.0,
            compensation_unit="INR/night",
            state="Andhra Pradesh",
            district="Vijayawada",
            seasonal_availability="October to March",
            organization_name="Haritha Eco Homestay",
            provider_type="homestay_owner",
            provider_total_impressions=2,
            listing_enquiries=0,
        ),
    )

    queries = (
        SyntheticBenchmarkQuery(
            query_id="q1-turmeric",
            requirements=CustomerRequirements(
                raw_query="I want to buy organic turmeric powder from a local producer near Guntur within ₹500.",
                category="agriculture_farm_products",
                keywords=("organic", "turmeric", "powder"),
                location="Guntur",
                max_budget=500.0,
                additional_preferences=("local producer",),
            ),
            relevant_ids=frozenset({"syn-turm-1", "syn-turm-2"}),
        ),
        SyntheticBenchmarkQuery(
            query_id="q2-village-food",
            requirements=CustomerRequirements(
                raw_query="I want a traditional village food experience for my family near Vijayawada.",
                category="traditional_food",
                keywords=("traditional", "village", "food", "family"),
                location="Vijayawada",
            ),
            relevant_ids=frozenset({"syn-food-2"}),
        ),
        SyntheticBenchmarkQuery(
            query_id="q3-handicrafts",
            requirements=CustomerRequirements(
                raw_query="Handmade bamboo baskets or wooden handicrafts near Vijayawada under ₹1000",
                category="arts_handicrafts",
                keywords=("bamboo", "baskets", "handicrafts", "wooden"),
                location="Vijayawada",
                max_budget=1000.0,
            ),
            relevant_ids=frozenset({"syn-craft-1"}),
        ),
        SyntheticBenchmarkQuery(
            query_id="q4-dairy",
            requirements=CustomerRequirements(
                raw_query="Fresh A2 cow milk near Guntur under ₹100",
                category="dairy_allied_livelihoods",
                keywords=("a2", "cow", "milk"),
                location="Guntur",
                max_budget=100.0,
            ),
            relevant_ids=frozenset({"syn-dairy-1"}),
        ),
        SyntheticBenchmarkQuery(
            query_id="q5-farmstay",
            requirements=CustomerRequirements(
                raw_query="Village farm stay experience near Vijayawada in winter under ₹2000",
                category="rural_experiences_tourism",
                keywords=("farm", "stay", "village"),
                location="Vijayawada",
                max_budget=2000.0,
                availability_requirement="winter",
            ),
            relevant_ids=frozenset({"syn-tour-1"}),
        ),
    )
    return catalog, queries


def _compute_metrics_for_runs(
    system_name: str,
    k: int,
    catalog: Sequence[DiscoverableOpportunity],
    runs: Sequence[tuple[SyntheticBenchmarkQuery, Sequence[DiscoveryMatchCandidate]]],
) -> SystemBenchmarkMetrics:
    precisions: list[float] = []
    relevances: list[float] = []
    constraint_flags: list[bool] = []
    provider_impressions: dict[str, int] = {}
    surfaced_categories: set[str] = set()

    for query, candidates in runs:
        top_k = list(candidates[:k])
        rec_ids = [c.opportunity.opportunity_id for c in top_k]
        precisions.append(precision_at_k(rec_ids, query.relevant_ids, k))
        relevances.append(ndcg_at_k(rec_ids, query.relevant_ids, k))
        for cand in top_k:
            constraint_flags.append(cand.is_eligible)
            pid = cand.opportunity.provider_id
            provider_impressions[pid] = provider_impressions.get(pid, 0) + 1
            surfaced_categories.add(cand.opportunity.category)

    total_recs = sum(provider_impressions.values())
    if total_recs > 0:
        hhi = sum((count / total_recs) ** 2 for count in provider_impressions.values())
    else:
        hhi = 0.0

    catalog_providers = {opp.provider_id for opp in catalog}
    catalog_categories = {opp.category for opp in catalog}

    n = len(runs) or 1
    return SystemBenchmarkMetrics(
        system_name=system_name,
        k=k,
        query_count=len(runs),
        precision_at_k=round(sum(precisions) / n, 4),
        constraint_satisfaction_rate=round(
            (sum(1 for f in constraint_flags if f) / len(constraint_flags))
            if constraint_flags
            else 0.0,
            4,
        ),
        provider_exposure_diversity=round(
            len(provider_impressions) / len(catalog_providers)
            if catalog_providers
            else 0.0,
            4,
        ),
        category_coverage=round(
            len(surfaced_categories) / len(catalog_categories)
            if catalog_categories
            else 0.0,
            4,
        ),
        mean_relevance_score=round(sum(relevances) / n, 4),
        exposure_concentration_hhi=round(hhi, 4),
        unique_providers_surfaced=len(provider_impressions),
        total_catalog_providers=len(catalog_providers),
        unique_categories_surfaced=len(surfaced_categories),
    )


def compare_baseline_vs_proposed(k: int = 3) -> BenchmarkComparisonReport:
    """Run reproducible evaluation comparing Baseline vs Proposed discovery engine."""
    catalog, queries = create_synthetic_discovery_benchmark()
    matcher = HybridDiscoveryMatcher()
    proposed_ranker = CommunityAwareDiscoveryRanker()
    explainer = GroundedDiscoveryExplanationGenerator()
    baseline_ranker = BaselineKeywordPopularityRanker()

    baseline_runs: list[tuple[SyntheticBenchmarkQuery, Sequence[DiscoveryMatchCandidate]]] = []
    proposed_runs: list[tuple[SyntheticBenchmarkQuery, Sequence[DiscoveryMatchCandidate]]] = []

    for q in queries:
        base_cands = baseline_ranker.rank(q.requirements, catalog, limit=k)
        baseline_runs.append((q, base_cands))

        evaluated = [matcher.evaluate_candidate(q.requirements, opp) for opp in catalog]
        eligible = [c for c in evaluated if c.is_eligible]
        ranked = proposed_ranker.rank(eligible, limit=k)
        explained = [explainer.explain(q.requirements, c) for c in ranked]
        proposed_runs.append((q, explained))

    return BenchmarkComparisonReport(
        is_synthetic_benchmark=True,
        k=k,
        baseline=_compute_metrics_for_runs("Baseline (Keyword + Popularity)", k, catalog, baseline_runs),
        proposed=_compute_metrics_for_runs("Proposed (Hybrid + Community-Aware)", k, catalog, proposed_runs),
    )
