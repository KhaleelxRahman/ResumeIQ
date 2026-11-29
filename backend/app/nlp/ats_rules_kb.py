from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any


_KB_PATHS = (
    Path(__file__).resolve().parent.parent / "data" / "resumeiq_ats_rules.json",
    Path(__file__).resolve().parents[3] / "markdown" / "docs" / "research" / "ats-resume-standards" / "resumeiq_ats_rules.json",
)


@dataclass(frozen=True, slots=True)
class AtsRuleRecord:
    rule_id: str
    rule_statement: str
    category: str
    source_title: str
    organization: str
    url: str
    validation_status: str
    evidence: str


@lru_cache(maxsize=1)
def load_ats_knowledge_base() -> dict[str, Any]:
    for path in _KB_PATHS:
        if path.exists():
            return json.loads(path.read_text(encoding="utf-8"))
    return {"rule_set_version": "ResumeIQ-ATS-KB-2026.1", "categories": [], "rules": []}


def get_rule_set_version() -> str:
    return str(load_ats_knowledge_base().get("rule_set_version", "ResumeIQ-ATS-KB-2026.1"))


def get_rule_by_id(rule_id: str) -> AtsRuleRecord | None:
    for item in load_ats_knowledge_base().get("rules", []):
        if item.get("rule_id") == rule_id:
            return AtsRuleRecord(
                rule_id=str(item["rule_id"]),
                rule_statement=str(item["rule_statement"]),
                category=str(item["category"]),
                source_title=str(item["source_title"]),
                organization=str(item["organization"]),
                url=str(item["url"]),
                validation_status=str(item["validation_status"]),
                evidence=str(item["evidence"]),
            )
    return None


def find_rules_by_category(category: str) -> list[AtsRuleRecord]:
    out: list[AtsRuleRecord] = []
    for item in load_ats_knowledge_base().get("rules", []):
        if item.get("category") == category:
            out.append(
                AtsRuleRecord(
                    rule_id=str(item["rule_id"]),
                    rule_statement=str(item["rule_statement"]),
                    category=str(item["category"]),
                    source_title=str(item["source_title"]),
                    organization=str(item["organization"]),
                    url=str(item["url"]),
                    validation_status=str(item["validation_status"]),
                    evidence=str(item["evidence"]),
                )
            )
    return out
