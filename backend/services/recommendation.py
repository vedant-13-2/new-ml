from typing import List, Dict, Any

def generate_hr_recommendations(
    predicted_score: float, 
    targeted_productivity: float, 
    input_data: Dict[str, Any], 
    shap_contributions: List[Dict[str, Any]]
) -> List[str]:
    """
    Generates actionable, data-driven HR and operational recommendations 
    based on predicted productivity, targeted goals, and SHAP feature contributions.
    """
    recommendations = []

    # 1. Performance vs Target Gap Analysis
    gap = predicted_score - targeted_productivity
    if gap < -0.15:
        recommendations.append(
            f"Significant productivity deficit (-{abs(gap):.2f}) relative to management target ({targeted_productivity:.2f}). "
            "Conduct line balancing audit and assess potential material delays."
        )
    elif gap < 0:
        recommendations.append(
            f"Slight productivity gap (-{abs(gap):.2f}) observed. Minor adjustments to incentive allocation or task assignment may close the gap."
        )
    else:
        recommendations.append(
            f"Target exceeded by +{gap:.2f}! Productivity is tracking above target expectations ({targeted_productivity:.2f})."
        )

    # 2. Overtime Analysis
    overtime = float(input_data.get('over_time', 0))
    no_workers = max(float(input_data.get('no_of_workers', 1)), 1.0)
    overtime_per_worker = overtime / no_workers

    if overtime_per_worker > 120:
        recommendations.append(
            f"High overtime burden ({overtime_per_worker:.1f} mins/worker). Prolonged overtime can cause worker fatigue and declining precision. Recommend shift rotations."
        )
    elif overtime_per_worker < 10 and predicted_score < 0.70:
        recommendations.append(
            "Low overtime utilization detected alongside sub-optimal performance. Consider temporary planned overtime during peak production runs."
        )

    # 3. Incentive Structure Analysis
    incentive = float(input_data.get('incentive', 0))
    incentive_per_worker = incentive / no_workers

    if incentive_per_worker < 5.0 and predicted_score < 0.75:
        recommendations.append(
            f"Incentive rate ({incentive_per_worker:.2f} BDT/worker) is low. Align performance bonuses with team milestones to enhance motivation."
        )
    elif incentive_per_worker >= 25.0:
        recommendations.append(
            f"Competitive incentive package ({incentive_per_worker:.2f} BDT/worker) is actively encouraging strong team output."
        )

    # 4. Work In Progress (WIP) & Idle Time Analysis
    wip = float(input_data.get('wip', 0))
    idle_time = float(input_data.get('idle_time', 0))
    idle_men = float(input_data.get('idle_men', 0))

    if wip > 1500:
        recommendations.append(
            f"Large Work-In-Progress inventory ({wip:.0f} units) creating bottleneck. Clear upstream inventory backlog to maintain steady throughput."
        )
    
    if idle_time > 0 or idle_men > 0:
        recommendations.append(
            f"Production stoppage reported ({idle_time:.0f} idle minutes, {idle_men:.0f} idle workers). Inspect equipment maintenance and raw material supply chain."
        )

    # 5. Style Change Analysis
    style_changes = int(input_data.get('no_of_style_change', 0))
    if style_changes > 1:
        recommendations.append(
            f"Multiple style changes ({style_changes}) in progress. Frequent re-tooling disrupts rhythm; allocate additional warm-up buffer time."
        )

    # 6. SHAP Attribution Insights
    if shap_contributions:
        # Get top negative contributor
        neg_contribs = [c for c in shap_contributions if c.get('impact', 0) < 0]
        if neg_contribs:
            top_neg = sorted(neg_contribs, key=lambda x: x['impact'])[0]
            feature_label = top_neg['feature'].replace('_', ' ').title()
            recommendations.append(
                f"Primary performance drag factor: **{feature_label}** (impact: {top_neg['impact']:.4f}). Priority focus for operational improvement."
            )

    # Fallback default recommendation
    if len(recommendations) == 0:
        recommendations.append(
            "Operations are running within standard baseline thresholds. Maintain current team structure and monitoring protocols."
        )

    return recommendations
