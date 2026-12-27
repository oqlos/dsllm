"""Cheap decision methods first, models only when they are needed.

Every stage goes through the shared DecisionEngineAdapter. A stage can choose an
operation from the request or pass. The last answer is an abstention. A choice is
a proposal: permissions, policies and approval stay with the executor.
"""

from __future__ import annotations

import time
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from typing import Any

from .decision_interface import DecisionEngineAdapter, make_decision_request

Backend = Callable[[Any], Mapping[str, Any]]


@dataclass(frozen=True)
class Stage:
    """`load` returns the backend. It runs only when a request reaches the stage."""

    name: str
    load: Callable[[], Backend]
    min_confidence: float


class DecisionCascade:
    def __init__(self, stages: Sequence[Stage]):
        names = [stage.name for stage in stages]
        if not names or len(set(names)) != len(names):
            raise ValueError("stages need different names")
        self.stages = tuple(stages)
        self._ready: dict[str, Backend] = {}

    @property
    def loaded(self) -> tuple[str, ...]:
        return tuple(self._ready)

    def _call(self, stage: Stage, request: Any) -> Mapping[str, Any]:
        if stage.name not in self._ready:
            self._ready[stage.name] = stage.load()
        return self._ready[stage.name](request)

    def decide(
        self, prompt: str, choice_ids: Sequence[str], registry_sha256: str
    ) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        """Return the decision/v1 result and what each stage answered."""
        trace: list[dict[str, Any]] = []
        decision: dict[str, Any] = {}
        for stage in self.stages:
            request = make_decision_request(
                prompt, choice_ids, registry_sha256, stage.min_confidence
            )
            start = time.perf_counter()
            decision = DecisionEngineAdapter(
                lambda asked, current=stage: self._call(current, asked)
            ).decide(request)
            trace.append({
                "stage": stage.name,
                "kind": decision["kind"],
                "reason": decision.get("reason"),
                "ms": round((time.perf_counter() - start) * 1000, 3),
            })
            # A changed registry makes the request itself old. No later stage can repair it.
            if decision["kind"] == "choice" or decision.get("reason") == "stale_registry":
                break
        return decision, trace
