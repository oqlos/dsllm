"""Portable deterministic DSL compiler (DSL-001 / PLF-001)."""

from __future__ import annotations

import hashlib
import json
from typing import Any

COMPILER_SCHEMA = "oqlos.dsllm.portable-plan/v1"


def canonical_sha256(obj: Any) -> str:
    raw = json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def compile_plan(actions: list[dict[str, Any]], registry_snapshot: dict[str, Any]) -> dict[str, Any]:
    """Deterministically compile requested actions against a closed capability registry snapshot."""
    if not isinstance(actions, list) or not (1 <= len(actions) <= 32):
        raise ValueError("actions must contain 1..32 entries")
    caps = registry_snapshot.get("capabilities")
    if not isinstance(caps, list) or not caps:
        raise ValueError("registry_snapshot.capabilities must be non-empty")

    by_uri = {str(c["uri"]): c for c in caps if isinstance(c, dict) and c.get("uri")}
    registry_sha256 = canonical_sha256(sorted(by_uri.values(), key=lambda c: str(c["uri"])))

    compiled: list[dict[str, Any]] = []
    for item in actions:
        if not isinstance(item, dict):
            raise ValueError("action entry must be an object")
        uri = str(item.get("uri") or "").strip()
        if uri not in by_uri:
            raise ValueError(f"URI not in capability registry allowlist: {uri!r}")
        cap = by_uri[uri]
        op = str(item.get("op") or "").strip()
        allowed_ops = [str(x) for x in (cap.get("ops") or [])]
        if op not in allowed_ops:
            raise ValueError(f"Operation {op!r} not allowed for {uri}")
        raw_params = item.get("params") or {}
        if not isinstance(raw_params, dict):
            raise ValueError("params must be an object")
        bounds = cap.get("bounds") or {}
        clean_params: dict[str, Any] = {}
        for k, v in sorted(raw_params.items()):
            if k not in bounds:
                raise ValueError(f"Undeclared parameter {k!r} for {uri}")
            rule = bounds[k]
            if isinstance(rule, dict) and "min" in rule and "max" in rule:
                if not isinstance(v, (int, float)) or isinstance(v, bool) or not (rule["min"] <= v <= rule["max"]):
                    raise ValueError(f"Parameter {k!r}={v!r} out of bounds [{rule['min']}, {rule['max']}]")
            clean_params[k] = v
        compiled.append({"uri": uri, "op": op, "params": clean_params})

    body = {
        "schema": COMPILER_SCHEMA,
        "registry_sha256": registry_sha256,
        "count": len(compiled),
        "steps": compiled,
    }
    return {**body, "plan_sha256": canonical_sha256(body)}
