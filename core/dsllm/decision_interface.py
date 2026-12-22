"""Shared model-agnostic Decision Engine interface (DSL-002 / PLF-002)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Callable, Sequence

DECISION_SCHEMA = "oqlos.dsllm.decision/v1"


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
        if not isinstance(self.registry_sha256, str) or len(self.registry_sha256) != 64:
            raise ValueError("registry_sha256 must be a 64-hex SHA-256 digest")
        if not (0.0 <= self.min_confidence <= 1.0):
            raise ValueError("min_confidence must be in [0, 1]")


class DecisionEngineAdapter:
    """Fail-closed adapter enforcing opaque choice allowlist and abstention."""

    def __init__(self, backend: Callable[[DecisionRequest], dict[str, Any]]) -> None:
        self._backend = backend

    def decide(self, request: DecisionRequest) -> dict[str, Any]:
        request.validate()
        raw = self._backend(request) or {}
        choice_id = raw.get("choice_id")
        try:
            score = float(raw.get("score", 0.0))
        except (TypeError, ValueError):
            score = 0.0
        score = max(0.0, min(1.0, score))

        if not isinstance(choice_id, str) or choice_id not in request.choice_ids:
            return {
                "schema": DECISION_SCHEMA,
                "kind": "noul",
                "choice_id": None,
                "score": score,
                "registry_sha256": request.registry_sha256,
                "reason": "choice_not_in_allowlist",
            }
        if score < request.min_confidence:
            return {
                "schema": DECISION_SCHEMA,
                "kind": "noul",
                "choice_id": None,
                "score": score,
                "registry_sha256": request.registry_sha256,
                "reason": "below_min_confidence",
            }
        return {
            "schema": DECISION_SCHEMA,
            "kind": "choice",
            "choice_id": choice_id,
            "score": score,
            "registry_sha256": request.registry_sha256,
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
