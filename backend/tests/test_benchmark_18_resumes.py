from __future__ import annotations

from app.benchmarks.evaluator import run_benchmark_evaluation


def test_18_resume_benchmark_accuracy_and_calibration():
    summary = run_benchmark_evaluation()

    assert summary.total_cases == 18
    assert summary.skill_precision >= 0.96, [
        (c.case_id, c.false_positive_skills) for c in summary.cases if c.skill_fp > 0
    ]
    assert summary.skill_recall >= 0.96, [
        (c.case_id, c.false_negative_skills) for c in summary.cases if c.skill_fn > 0
    ]
    assert summary.skill_f1 >= 0.96
    assert summary.section_accuracy >= 0.96, [
        (c.case_id, c.missing_sections) for c in summary.cases if c.missing_sections
    ]
    assert summary.error_precision >= 0.95, [
        (c.case_id, c.false_positive_errors) for c in summary.cases if c.error_fp > 0
    ]
    assert summary.error_recall >= 0.95, [
        (c.case_id, c.false_negative_errors) for c in summary.cases if c.error_fn > 0
    ]
    assert summary.calibration_pass_count == summary.total_cases, [
        c for c in summary.cases if not c.calibration_passed
    ]

    # Verify strong resumes score cleanly higher on average than weak resumes across the 18-resume corpus
    strong_scores = [
        (c.technical_skills_score + c.experience_relevance_score + c.education_relevance_score) / 3.0
        for c in summary.cases
        if c.expected_tier == "strong"
    ]
    weak_scores = [
        (c.technical_skills_score + c.experience_relevance_score + c.education_relevance_score) / 3.0
        for c in summary.cases
        if c.expected_tier == "weak"
    ]
    assert len(strong_scores) >= 6 and len(weak_scores) >= 4
    assert sum(strong_scores) / len(strong_scores) > sum(weak_scores) / len(weak_scores) + 12.0
