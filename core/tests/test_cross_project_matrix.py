#!/usr/bin/env python3
"""Tests for DSLLM <-> SVGDoc <-> HI compatibility matrix (DS-02)."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "core"))

from dsllm.cross_project_matrix import MATRIX_SCHEMA, build_svgdoc_hi_matrix  # noqa: E402


def main() -> None:
    matrix = build_svgdoc_hi_matrix(svgdoc_archive_available=False, hi_repo_cloned=False)
    assert matrix["schema"] == MATRIX_SCHEMA
    assert matrix["shared_contract_only"] == ["svgdoc.collection/1"]
    assert matrix["projects"]["oqlos/dsllm"]["license"] == "Apache-2.0"
    assert matrix["projects"]["svgdoc"]["fixture_status"] == "EXTERNAL_ARCHIVE_UNVERIFIED"
    assert matrix["projects"]["heyasa/ecosystem-hi"]["fixture_status"] == "UNAVAILABLE_NOT_CLONED"
    assert matrix["projects"]["heyasa/ecosystem-hi"]["license"] == "UNKNOWN"
    assert matrix["blind_branch_merge_allowed"] is False
    assert matrix["parity_pass"] is False

    print("PASS oqlos/dsllm DS-02 SVGDoc/HI compatibility matrix verified")


if __name__ == "__main__":
    main()