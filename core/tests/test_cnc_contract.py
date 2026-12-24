#!/usr/bin/env python3
"""Tests for pinned CNC DSL contract validation (DS-01 / DS-01-AC1)."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "core"))

from dsllm.cnc_contract import (  # noqa: E402
    PINNED_CNC_CONFIG_SHA256,
    validate_cnc_quote_sample,
)
from dsllm.portable_compiler import COMPILER_SCHEMA  # noqa: E402


def main() -> None:
    # 1. Valid CNC response matching plesk/releases/cnc-lodz/app/config.json placeholder
    valid = {
        "text_pl": "frezowanie płyty 800 x 480 mm z czterema otworami Ø 8 mm",
        "process": "cnc",
        "op": "mill",
        "unit": "mm",
        "params": {"width_mm": 800, "height_mm": 480, "hole_count": 4, "quantity": 1},
    }
    res_ok = validate_cnc_quote_sample(valid, repo_root=ROOT)
    assert res_ok["accepted"] is True
    assert res_ok["schema"] == COMPILER_SCHEMA
    assert res_ok["source_config_sha256"] == PINNED_CNC_CONFIG_SHA256
    assert res_ok["source_version"] == "34.0.0"
    assert res_ok["unit"] == "mm"
    assert res_ok["partial_quote_saved"] is False
    # Deterministic SHA-256 on replay
    res_ok_2 = validate_cnc_quote_sample(valid, repo_root=ROOT)
    assert res_ok_2["plan_sha256"] == res_ok["plan_sha256"]

    # 2. Invalid response (unknown process / out-of-bounds) rejected with zero partial quote
    invalid = {
        "text_pl": "nieznany proces",
        "process": "plasma_evil",
        "op": "mill",
        "unit": "mm",
        "params": {"width_mm": 800, "height_mm": 480, "hole_count": 0, "quantity": 1},
    }
    res_bad = validate_cnc_quote_sample(invalid, repo_root=ROOT)
    assert res_bad["accepted"] is False
    assert res_bad["reason"] == "contract_rejected"
    assert res_bad["partial_quote_saved"] is False

    # 3. Missing required unit rejected fail-closed with zero partial quote
    missing_unit = {
        "text_pl": "frezowanie płyty 800 x 480",
        "process": "cnc",
        "op": "mill",
        "params": {"width_mm": 800, "height_mm": 480, "hole_count": 4, "quantity": 1},
    }
    res_unit = validate_cnc_quote_sample(missing_unit, repo_root=ROOT)
    assert res_unit["accepted"] is False
    assert res_unit["reason"] == "missing_or_invalid_unit"
    assert res_unit["partial_quote_saved"] is False

    print("PASS oqlos/dsllm CNC DSL contract fixture (DS-01-AC1: valid/invalid/missing-unit) verified")


if __name__ == "__main__":
    main()