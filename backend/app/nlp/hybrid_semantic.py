from __future__ import annotations

import math
import re
from collections import Counter
from dataclasses import dataclass
from typing import Any, Iterable

from app.nlp.skill_matcher import summarize_skill_evidence

_TOKEN_RE = re.compile(r"[a-z0-9][a-z0-9+#._-]{1,}")
_STOPWORDS = frozenset(
    {
        "and",
        "the",
        "for",
        "with",
        "from",
        "that",
        "this",
        "into",
        "over",
        "using",
        "used",
        "will",
        "your",
        "have",
        "has",
        "are",
        "was",
        "were",
        "been",
        "our",
        "you",
        "can",
        "all",
        "not",
        "but",
        "per",
        "via",
        "across",
        "within",
        "such",
        "more",
        "strong",
        "experience",
        "knowledge",
        "skills",
        "ability",
        "work",
        "working",
        "including",
        "related",
    }
)

_HF_MODEL_CACHE: dict[str, Any] = {}


@dataclass(frozen=True, slots=True)
class HybridSemanticReport:
    semantic_mode: str
    hf_requested: bool
    hf_available: bool
    model_name: str
    semantic_similarity_pct: float | None
    technical_skills_score: int
    experience_relevance_score: int
    education_relevance_score: int
    skill_evidence_ratio: float
    contextual_notes: tuple[str, ...]

    def to_dict(self) -> dict[str, Any]:
        return {
            "semantic_mode": self.semantic_mode,
            "hf_requested": self.hf_requested,
            "hf_available": self.hf_available,
            "model_name": self.model_name,
            "semantic_similarity_pct": self.semantic_similarity_pct,
            "technical_skills_score": self.technical_skills_score,
            "experience_relevance_score": self.experience_relevance_score,
            "education_relevance_score": self.education_relevance_score,
            "skill_evidence_ratio": self.skill_evidence_ratio,
            "contextual_notes": list(self.contextual_notes),
        }


def _tokenize_weighted(text: str) -> Counter[str]:
    tokens = [t for t in _TOKEN_RE.findall((text or "").lower()) if len(t) >= 2 and t not in _STOPWORDS]
    counts: Counter[str] = Counter(tokens)
    # Include bigrams for multi-word engineering terms (e.g., "machine learning", "rest api")
    for idx in range(len(tokens) - 1):
        bigram = f"{tokens[idx]}_{tokens[idx + 1]}"
        counts[bigram] += 1
    return counts


def compute_lexical_semantic_similarity(text_a: str, text_b: str) -> float:
    """
    Deterministic TF-sublinear + unigram/bigram cosine similarity fallback (0.0 - 1.0).
    Always available without PyTorch, GPU, or external API calls.
    """
    vec_a = _tokenize_weighted(text_a)
    vec_b = _tokenize_weighted(text_b)
    if not vec_a or not vec_b:
        return 0.0

    # Sublinear TF weighting prevents long bullet repetition from skewing similarity
    weights_a = {k: 1.0 + math.log(v) for k, v in vec_a.items()}
    weights_b = {k: 1.0 + math.log(v) for k, v in vec_b.items()}

    dot = sum(weights_a[k] * weights_b[k] for k in weights_a.keys() & weights_b.keys())
    if dot <= 0.0:
        return 0.0
    norm_a = math.sqrt(sum(val * val for val in weights_a.values()))
    norm_b = math.sqrt(sum(val * val for val in weights_b.values()))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return max(0.0, min(1.0, dot / (norm_a * norm_b)))


def _try_hf_cosine_similarity(text_a: str, text_b: str, model_name: str = "BAAI/bge-small-en-v1.5") -> float | None:
    """
    Optional local Hugging Face SentenceTransformer similarity hook.
    Returns None gracefully if sentence-transformers or local weights are unavailable.
    """
    try:
        from sentence_transformers import SentenceTransformer, util  # type: ignore
    except ImportError:
        return None

    try:
        embedder = _HF_MODEL_CACHE.get(model_name)
        if embedder is None:
            embedder = SentenceTransformer(model_name, local_files_only=True)
            _HF_MODEL_CACHE[model_name] = embedder
        emb = embedder.encode([text_a[:4000], text_b[:4000]], normalize_embeddings=True)
        sim = float(util.cos_sim(emb[0], emb[1]).item())
        return max(0.0, min(1.0, sim))
    except Exception:
        return None


def compute_independent_skill_score(skill_evidence: dict[str, Any]) -> tuple[int, float]:
    """
    Score 0-100 Technical Skills independent dimension based on unique canonical skills
    AND demonstrated project/experience backing vs. listed-only skills.
    """
    total = int(skill_evidence.get("total_unique_skills") or 0)
    demonstrated = list(skill_evidence.get("demonstrated_skills") or [])
    listed_only = list(skill_evidence.get("listed_only_skills") or [])
    has_skills_sec = bool(skill_evidence.get("has_skills_section"))

    if total == 0:
        return 0, 0.0

    demo_ratio = len(demonstrated) / max(1, total)
    # Coverage (0-55 pts): reaches full 55 around 12 unique verified skills
    coverage_pts = min(55.0, (total / 12.0) * 55.0)
    # Contextual Proof (0-35 pts): rewards skills backed by projects/experience/research
    proof_pts = min(35.0, (len(demonstrated) / 7.0) * 25.0 + demo_ratio * 10.0)
    # Explicit Skills section formatting bonus (0-10 pts)
    section_pts = 10.0 if has_skills_sec else 3.0
    if len(listed_only) > 10 and len(demonstrated) <= 2:
        proof_pts = max(4.0, proof_pts - 8.0)

    score = int(round(max(0.0, min(100.0, coverage_pts + proof_pts + section_pts))))
    return score, round(demo_ratio, 3)


def compute_experience_relevance_score(
    sections: Iterable[Any],
    *,
    experience_track: str,
    target_text: str | None = None,
) -> int:
    """
    Track-aware 0-100 score evaluating practical execution (experience, internships,
    projects, research, achievements) calibrated fairly for students vs. experienced tracks.
    """
    sec_list = list(sections)
    by_type: dict[str, list[str]] = {}
    for s in sec_list:
        st = str(getattr(s, "section_type", "other")).lower()
        txt = str(getattr(s, "content_text", "") or "").strip()
        if txt:
            by_type.setdefault(st, []).append(txt)

    exp_text = " ".join(by_type.get("experience", []) + by_type.get("internships", []))
    proj_text = " ".join(by_type.get("projects", []))
    res_text = " ".join(by_type.get("research", []))
    ach_text = " ".join(by_type.get("achievements", []) + by_type.get("certifications", []))

    all_work_text = " ".join([exp_text, proj_text, res_text]).strip()
    if not all_work_text and not ach_text:
        return 10 if by_type.get("education") else 0

    word_len = len(all_work_text.split())
    quantified_hits = len(re.findall(r"\b\d+(?:\.\d+)?%|\b\d{2,}\b", all_work_text))

    if experience_track in {"student_fresher", "internship"}:
        if exp_text and not proj_text:
            exp_pts = min(64.0, (len(exp_text.split()) / 24.0) * 64.0)
            proj_pts = 0.0
        elif proj_text and not exp_text:
            proj_pts = min(64.0, (len(proj_text.split()) / 26.0) * 64.0)
            exp_pts = 0.0
        else:
            proj_pts = min(44.0, (len(proj_text.split()) / 38.0) * 44.0) if proj_text else 0.0
            exp_pts = min(34.0, (len(exp_text.split()) / 32.0) * 34.0) if exp_text else 0.0
        res_ach_pts = min(14.0, ((len(res_text.split()) + len(ach_text.split())) / 24.0) * 14.0)
        impact_pts = min(14.0, quantified_hits * 4.0)
        base = proj_pts + exp_pts + res_ach_pts + impact_pts
    elif experience_track == "research":
        res_pts = min(50.0, (len(res_text.split()) / 24.0) * 50.0) if res_text else 0.0
        proj_pts = min(35.0, (len(proj_text.split()) / 32.0) * 35.0) if proj_text else 0.0
        exp_pts = min(15.0, (len(exp_text.split()) / 30.0) * 15.0) if exp_text else 10.0
        impact_pts = min(14.0, quantified_hits * 4.0)
        base = res_pts + proj_pts + exp_pts + impact_pts
    elif experience_track == "career_change":
        proj_pts = min(35.0, (len(proj_text.split()) / 45.0) * 35.0) if proj_text else 0.0
        exp_pts = min(35.0, (len(exp_text.split()) / 55.0) * 35.0) if exp_text else 0.0
        cert_pts = min(18.0, (len(ach_text.split()) / 20.0) * 18.0) if ach_text else 0.0
        impact_pts = min(12.0, quantified_hits * 3.0)
        base = proj_pts + exp_pts + cert_pts + impact_pts
    else:  # junior / mid
        if exp_text and not proj_text:
            exp_pts = min(74.0, (len(exp_text.split()) / 24.0) * 74.0)
            proj_pts = 0.0
        else:
            exp_pts = min(60.0, (len(exp_text.split()) / 32.0) * 60.0) if exp_text else 0.0
            proj_pts = min(22.0, (len(proj_text.split()) / 30.0) * 22.0) if proj_text else 0.0
        res_ach_pts = min(12.0, ((len(res_text.split()) + len(ach_text.split())) / 20.0) * 12.0)
        impact_pts = min(16.0, quantified_hits * 4.0)
        base = exp_pts + proj_pts + res_ach_pts + impact_pts

    if target_text and all_work_text:
        sim = compute_lexical_semantic_similarity(all_work_text, target_text)
        # Small bounded semantic relevance calibration
        base = base * 0.92 + min(100.0, sim * 200.0) * 0.08
    elif word_len < 20:
        base = min(base, 30.0)

    return int(round(max(0.0, min(100.0, base))))


def compute_education_relevance_score(
    raw_text: str,
    sections: Iterable[Any],
    *,
    has_gpa_conflict: bool = False,
) -> int:
    """Independent 0-100 education verification score."""
    sec_list = list(sections)
    edu_sections = [s for s in sec_list if str(getattr(s, "section_type", "")).lower() == "education"]
    edu_text = " ".join(str(getattr(s, "content_text", "") or "") for s in edu_sections).lower()
    if not edu_text:
        edu_text = (raw_text or "").lower()

    has_degree = any(
        term in edu_text
        for term in {
            "bachelor",
            "master",
            "b.tech",
            "b.e.",
            "b.e ",
            "m.tech",
            "bsc",
            "b.sc",
            "msc",
            "m.sc",
            "bca",
            "mca",
            "phd",
            "degree",
            "diploma",
            "b.s.",
            "m.s.",
        }
    )
    has_institution = any(
        term in edu_text
        for term in {
            "university",
            "college",
            "institute",
            "school",
            "academy",
            "polytechnic",
            "iiit",
            "iit",
            "nit",
            "bits",
            "cusat",
            "vit",
            "srm",
            "coep",
        }
    ) or bool(re.search(r",\s*[A-Z][A-Za-z&.\s]{2,24}\s*(?:\(|$)", " ".join(str(getattr(s, "content_text", "") or "") for s in edu_sections)))
    has_year = bool(re.search(r"\b(?:19|20)\d{2}\b|\bexpected\b|\bpresent\b", edu_text))
    has_gpa_or_coursework = bool(
        re.search(r"\b(?:cgpa|gpa|coursework|relevant\s+courses?|honors?|dean'?s\s+list)\b", edu_text)
    )

    if not edu_sections and not (has_degree or has_institution):
        return 0

    score = 20 if edu_sections else 10
    if has_degree:
        score += 30
    if has_institution:
        score += 25
    if has_year:
        score += 15
    if has_gpa_or_coursework:
        score += 10
    if has_gpa_conflict:
        score -= 18

    return max(0, min(100, score))


def evaluate_hybrid_semantic_context(
    *,
    raw_text: str,
    sections: Iterable[Any],
    experience_track: str,
    target_text: str | None = None,
    enable_hf_embeddings: bool = False,
    has_gpa_conflict: bool = False,
) -> HybridSemanticReport:
    """
    Combine deterministic taxonomy/evidence signals with optional open-weight Hugging Face
    semantic similarity and an always-available lexical-semantic TF-IDF cosine fallback.
    """
    sec_list = list(sections)
    sec_tuples = [(str(getattr(s, "section_type", "other")), str(getattr(s, "content_text", "") or "")) for s in sec_list]
    skill_evidence = summarize_skill_evidence(sec_tuples)

    tech_score, demo_ratio = compute_independent_skill_score(skill_evidence)
    exp_score = compute_experience_relevance_score(
        sec_list,
        experience_track=experience_track,
        target_text=target_text,
    )
    edu_score = compute_education_relevance_score(
        raw_text,
        sec_list,
        has_gpa_conflict=has_gpa_conflict,
    )

    hf_available = False
    model_name = "deterministic-tfidf-cosine-v1"
    semantic_mode = "deterministic_tfidf_cosine_fallback"
    semantic_sim_pct: float | None = None

    if target_text and target_text.strip():
        sim_score: float | None = None
        if enable_hf_embeddings:
            sim_score = _try_hf_cosine_similarity(raw_text, target_text)
            if sim_score is not None:
                hf_available = True
                model_name = "BAAI/bge-small-en-v1.5"
                semantic_mode = "hf_bge_small_en_v1_5"

        if sim_score is None:
            sim_score = compute_lexical_semantic_similarity(raw_text, target_text)
        semantic_sim_pct = round(sim_score * 100.0, 1)

    notes: list[str] = [
        f"Hybrid intelligence engine active ({semantic_mode}; deterministic rules remain authoritative for scores and findings).",
        f"Skill proof coverage: {int(round(demo_ratio * 100))}% of detected canonical skills are demonstrated in Projects/Experience/Research.",
    ]
    if enable_hf_embeddings and not hf_available:
        notes.append(
            "Hugging Face local weights not present; deterministic lexical-semantic TF-IDF cosine fallback ran automatically."
        )
    if semantic_sim_pct is not None:
        notes.append(f"Document-to-target contextual semantic similarity: {semantic_sim_pct}%.")

    return HybridSemanticReport(
        semantic_mode=semantic_mode,
        hf_requested=enable_hf_embeddings,
        hf_available=hf_available,
        model_name=model_name,
        semantic_similarity_pct=semantic_sim_pct,
        technical_skills_score=tech_score,
        experience_relevance_score=exp_score,
        education_relevance_score=edu_score,
        skill_evidence_ratio=demo_ratio,
        contextual_notes=tuple(notes),
    )
