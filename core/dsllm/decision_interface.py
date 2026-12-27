"""Shared model-agnostic Decision Engine interface (DSL-002 / PLF-002)."""

from __future__ import annotations

import math
import re
from dataclasses import dataclass
from typing import Any, Callable, Sequence

DECISION_SCHEMA = "oqlos.dsllm.decision/v1"
_SHA256 = re.compile(r"[0-9a-fA-F]{64}")


def _is_unit(value: Any) -> bool:
    """True for a real number in [0, 1]; NaN, infinity, bool and text are not."""
    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
        and 0.0 <= value <= 1.0
    )


@dataclass(frozen=True)
class DecisionRequest:
    prompt: str
    choice_ids: tuple[str, ...]
    registry_sha256: str
    min_confidence: float = 0.5

    def validate(self) -> None:
        if not self.prompt or not self.prompt.strip():
            raise ValueError("prompt must be non-empty")
        if not (1 <= len(self.choice_ids) <= 64) or len(set(self.choice_ids)) != len(self.choice_ids):
            raise ValueError("choice_ids must contain 1..64 unique opaque IDs")
        if not isinstance(self.registry_sha256, str) or not _SHA256.fullmatch(self.registry_sha256):
            raise ValueError("registry_sha256 must be a 64-hex SHA-256 digest")
        if not _is_unit(self.min_confidence):
            raise ValueError("min_confidence must be in [0, 1]")


class DecisionEngineAdapter:
    """Fail-closed adapter enforcing opaque choice allowlist and abstention."""

    def __init__(self, backend: Callable[[DecisionRequest], dict[str, Any]]) -> None:
        self._backend = backend

    def decide(self, request: DecisionRequest) -> dict[str, Any]:
        request.validate()
        try:
            raw = self._backend(request)
        except Exception:
            return self._abstain(request, "backend_failed")
        if not isinstance(raw, dict):
            raw = {}
        valid = _is_unit(raw.get("score"))
        score = float(raw["score"]) if valid else 0.0
        choice_id = raw.get("choice_id")
        if not isinstance(choice_id, str) or choice_id not in request.choice_ids:
            return self._abstain(request, "choice_not_in_allowlist", score)
        if not valid:
            return self._abstain(request, "invalid_score")
        if score < request.min_confidence:
            return self._abstain(request, "below_min_confidence", score)
        return {
            "schema": DECISION_SCHEMA,
            "kind": "choice",
            "choice_id": choice_id,
            "score": score,
            "registry_sha256": request.registry_sha256,
        }

    @staticmethod
    def _abstain(request: DecisionRequest, reason: str, score: float = 0.0) -> dict[str, Any]:
        return {
            "schema": DECISION_SCHEMA,
            "kind": "noul",
            "choice_id": None,
            "score": score,
            "registry_sha256": request.registry_sha256,
            "reason": reason,
        }


def make_decision_request(
    prompt: str,
    choice_ids: Sequence[str],
    registry_sha256: str,
    min_confidence: float = 0.5,
) -> DecisionRequest:
    req = DecisionRequest(
        prompt=prompt,
        choice_ids=tuple(str(c) for c in choice_ids),
        registry_sha256=registry_sha256,
        min_confidence=min_confidence,
    )
    req.validate()
    return req
