"""Pinned CNC DSL contract validator reusing dsllm.portable_compiler (DS-01).

Pins the existing release fixture plesk/releases/cnc-lodz/app/config.json by SHA-256
and validates CNC manufacturing specifications through the existing portable-plan/v1
schema without introducing a second format or storing partial quotes on rejection.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any, Mapping

from .portable_compiler import canonical_sha256, compile_plan

PINNED_CNC_CONFIG_REL = "plesk/releases/cnc-lodz/app/config.json"
PINNED_CNC_CONFIG_SHA256 = "9d3d6f6f0aa85b36cfb753581e7662027b966ee3d0ff63d36ed2519d5faae605"
REQUIRED_DIMENSION_UNIT = "mm"


def load_pinned_cnc_config(repo_root: str | Path) -> dict[str, Any]:
    """Load the pinned cnc-lodz release configuration and verify its exact SHA-256."""
    path = Path(repo_root) / PINNED_CNC_CONFIG_REL
    raw = path.read_bytes()
    actual = hashlib.sha256(raw).hexdigest()
    if actual != PINNED_CNC_CONFIG_SHA256:
        raise ValueError(f"pinned CNC config digest mismatch: {actual} != {PINNED_CNC_CONFIG_SHA256}")
    return json.loads(raw.decode("utf-8"))


def build_cnc_registry_snapshot(cnc_config: Mapping[str, Any]) -> dict[str, Any]:
    """Build the capability allowlist directly from the pinned CNC release config."""
    visible_ids = list(cnc_config.get("visible_ids") or [])
    if "cnc" not in visible_ids:
        raise ValueError("pinned CNC config missing 'cnc' in visible_ids")
    return {
        "capabilities": [
            {
                "uri": "dsllm://process/cnc",
                "ops": ["mill"],
                "bounds": {
                    "width_mm": {"min": 1, "max": 5000},
                    "height_mm": {"min": 1, "max": 5000},
                    "hole_count": {"min": 0, "max": 500},
                    "quantity": {"min": 1, "max": 10000},
                },
            }
        ]
    }


def validate_cnc_quote_sample(
    sample: Mapping[str, Any],
    *,
    repo_root: str | Path,
) -> dict[str, Any]:
    """Validate one CNC specification sample fail-closed with zero partial quote persistence."""
    cnc_config = load_pinned_cnc_config(repo_root)
    if not isinstance(sample, Mapping):
        return {"accepted": False, "reason": "invalid_structure", "partial_quote_saved": False}

    unit = sample.get("unit")
    if not isinstance(unit, str) or unit.strip() != REQUIRED_DIMENSION_UNIT:
        return {
            "accepted": False,
            "reason": "missing_or_invalid_unit",
            "expected_unit": REQUIRED_DIMENSION_UNIT,
            "partial_quote_saved": False,
        }

    process = sample.get("process")
    op = sample.get("op")
    dims = sample.get("params")
    if not isinstance(process, str) or not isinstance(op, str) or not isinstance(dims, Mapping):
        return {"accepted": False, "reason": "missing_required_fields", "partial_quote_saved": False}

    registry = build_cnc_registry_snapshot(cnc_config)
    action = {"uri": f"dsllm://process/{process}", "op": op, "params": dict(dims)}
    try:
        compiled = compile_plan([action], registry)
    except ValueError as exc:
        return {
            "accepted": False,
            "reason": "contract_rejected",
            "detail": str(exc),
            "partial_quote_saved": False,
        }

    return {
        "accepted": True,
        "schema": compiled["schema"],
        "source_config": PINNED_CNC_CONFIG_REL,
        "source_config_sha256": PINNED_CNC_CONFIG_SHA256,
        "source_version": cnc_config["version"],
        "unit": REQUIRED_DIMENSION_UNIT,
        "plan_sha256": compiled["plan_sha256"],
        "sample_sha256": canonical_sha256(dict(sample)),
        "partial_quote_saved": False,
    }
