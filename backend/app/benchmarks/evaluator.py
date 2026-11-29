from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from app.nlp.hybrid_semantic import evaluate_hybrid_semantic_context
from app.nlp.resume_auditor import audit_resume_consistency_and_writing
from app.nlp.skill_matcher import extract_skills_from_sections
from app.parsers.entities import extract_structured_resume_entities
from app.parsers.sectioner import segment_resume_sections

_CORPUS_PATH = Path(__file__).with_name("corpus_18.json")


@dataclass(frozen=True, slots=True)
class CaseAuditResult:
    case_id: str
    track: str
    expected_tier: str
    skill_tp: int
    skill_fp: int
    skill_fn: int
    false_positive_skills: tuple[str, ...]
    false_negative_skills: tuple[str, ...]
    section_hits: int
    section_total: int
    missing_sections: tuple[str, ...]
    error_tp: int
    error_fp: int
    error_fn: int
    false_positive_errors: tuple[str, ...]
    false_negative_errors: tuple[str, ...]
    technical_skills_score: int
    experience_relevance_score: int
    education_relevance_score: int
    semantic_similarity_pct: float | None
    calibration_passed: bool


@dataclass(slots=True)
class BenchmarkSummary:
    total_cases: int
    skill_precision: float
    skill_recall: float
    skill_f1: float
    section_accuracy: float
    error_precision: float
    error_recall: float
    error_f1: float
    calibration_pass_count: int
    cases: list[CaseAuditResult] = field(default_factory=list)


def load_benchmark_corpus(corpus_path: Path | None = None) -> list[dict[str, Any]]:
    path = corpus_path or _CORPUS_PATH
    with open(path, "r", encoding="utf-8") as fh:
        data = json.load(fh)
    if not isinstance(data, list):
        raise ValueError("Benchmark corpus JSON must be a list of resume test cases.")
    return data


def run_benchmark_evaluation(
    *,
    corpus_path: Path | None = None,
    enable_hf_embeddings: bool = False,
) -> BenchmarkSummary:
    """
    Evaluate ResumeIQ's parsing, skill extraction, deterministic error audit,
    and track-calibrated scoring across the anonymized 18-resume ground-truth
    corpus. Strictly computes empirical evaluation and calibration metrics
    without claiming training of a predictive ML model on 18 samples.
    """
    cases_data = load_benchmark_corpus(corpus_path)

    skill_tp_total = 0
    skill_fp_total = 0
    skill_fn_total = 0
    sec_hits_total = 0
    sec_total = 0
    err_tp_total = 0
    err_fp_total = 0
    err_fn_total = 0
    calibration_pass_count = 0
    case_results: list[CaseAuditResult] = []

    for item in cases_data:
        case_id = str(item["case_id"])
        track = str(item["track"])
        expected_tier = str(item["expected_tier"])
        raw_text = str(item["raw_text"])
        target_text = str(item.get("target_text") or "")

        expected_skills = set(item.get("expected_skills") or [])
        forbidden_skills = set(item.get("forbidden_skills") or [])
        expected_sections = set(item.get("expected_sections") or [])
        expected_errors = set(item.get("expected_error_ids") or [])
        forbidden_errors = set(item.get("forbidden_error_ids") or [])

        sections = segment_resume_sections(raw_text)
        bundle = extract_structured_resume_entities(
            raw_text=raw_text,
            sections=sections,
            base_warnings=[],
        )
        sec_tuples = [(s.section_type, s.content_text) for s in sections]
        ev = extract_skills_from_sections(sec_tuples)
        predicted_skills = {det.display_name for det in ev.values()}

        s_tp = len(predicted_skills & expected_skills)
        s_fp_set = sorted(predicted_skills & forbidden_skills)
        s_fn_set = sorted(expected_skills - predicted_skills)

        predicted_sections = {s.section_type for s in sections}
        sec_hits = len(predicted_sections & expected_sections)
        missing_secs = sorted(expected_sections - predicted_sections)

        audit = audit_resume_consistency_and_writing(
            raw_text=raw_text,
            sections=sections,
            structured_payload=dict(bundle.structured_payload),
            parse_warnings=[],
            contact_flags=bundle.contact_flags,
            experience_track=track,
        )
        finding_ids = {f.issue_id for f in audit.findings}

        e_tp = len(finding_ids & expected_errors)
        e_fp_set = sorted(finding_ids & forbidden_errors)
        e_fn_set = sorted(expected_errors - finding_ids)

        hybrid = evaluate_hybrid_semantic_context(
            raw_text=raw_text,
            sections=sections,
            experience_track=track,
            target_text=target_text or None,
            enable_hf_embeddings=enable_hf_embeddings,
            has_gpa_conflict=("CONFLICTING_GPA_VALUES" in finding_ids),
        )

        # Tier calibration sanity check
        avg_dim = (
            hybrid.technical_skills_score
            + hybrid.experience_relevance_score
            + hybrid.education_relevance_score
        ) / 3.0
        if expected_tier == "strong":
            cal_ok = avg_dim >= 65.0 and len(e_fn_set) == 0 and len(e_fp_set) == 0
        elif expected_tier == "moderate":
            cal_ok = 40.0 <= avg_dim <= 92.0 and len(e_fn_set) == 0 and len(e_fp_set) == 0
        else:
            cal_ok = len(e_fn_set) == 0 and len(e_fp_set) == 0

        if cal_ok:
            calibration_pass_count += 1

        skill_tp_total += s_tp
        skill_fp_total += len(s_fp_set)
        skill_fn_total += len(s_fn_set)
        sec_hits_total += sec_hits
        sec_total += len(expected_sections)
        err_tp_total += e_tp
        err_fp_total += len(e_fp_set)
        err_fn_total += len(e_fn_set)

        case_results.append(
            CaseAuditResult(
                case_id=case_id,
                track=track,
                expected_tier=expected_tier,
                skill_tp=s_tp,
                skill_fp=len(s_fp_set),
                skill_fn=len(s_fn_set),
                false_positive_skills=tuple(s_fp_set),
                false_negative_skills=tuple(s_fn_set),
                section_hits=sec_hits,
                section_total=len(expected_sections),
                missing_sections=tuple(missing_secs),
                error_tp=e_tp,
                error_fp=len(e_fp_set),
                error_fn=len(e_fn_set),
                false_positive_errors=tuple(e_fp_set),
                false_negative_errors=tuple(e_fn_set),
                technical_skills_score=hybrid.technical_skills_score,
                experience_relevance_score=hybrid.experience_relevance_score,
                education_relevance_score=hybrid.education_relevance_score,
                semantic_similarity_pct=hybrid.semantic_similarity_pct,
                calibration_passed=cal_ok,
            )
        )

    sk_p = skill_tp_total / max(1, skill_tp_total + skill_fp_total)
    sk_r = skill_tp_total / max(1, skill_tp_total + skill_fn_total)
    sk_f1 = (2 * sk_p * sk_r) / max(1e-9, sk_p + sk_r)
    sec_acc = sec_hits_total / max(1, sec_total)

    er_p = err_tp_total / max(1, err_tp_total + err_fp_total) if (err_tp_total + err_fp_total) > 0 else 1.0
    er_r = err_tp_total / max(1, err_tp_total + err_fn_total) if (err_tp_total + err_fn_total) > 0 else 1.0
    er_f1 = (2 * er_p * er_r) / max(1e-9, er_p + er_r) if (er_p + er_r) > 0 else 0.0

    return BenchmarkSummary(
        total_cases=len(cases_data),
        skill_precision=round(sk_p, 4),
        skill_recall=round(sk_r, 4),
        skill_f1=round(sk_f1, 4),
        section_accuracy=round(sec_acc, 4),
        error_precision=round(er_p, 4),
        error_recall=round(er_r, 4),
        error_f1=round(er_f1, 4),
        calibration_pass_count=calibration_pass_count,
        cases=case_results,
    )
