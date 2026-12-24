"""Cross-project contract compatibility matrix: DSLLM, SVGDoc, and HI (DS-02).

Captures verified revisions, view formats, fixture availability, and licenses
across DSLLM, SVGDoc Studio, and heyasa/ecosystem-hi without blind branch merges.
Only verified shared contracts are exported.
"""

from __future__ import annotations

from typing import Any

MATRIX_SCHEMA = "oqlos.dsllm.cross-project-matrix/v1"


def build_svgdoc_hi_matrix(
    *,
    svgdoc_archive_available: bool = False,
    hi_repo_cloned: bool = False,
) -> dict[str, Any]:
    """Compare DSLLM, SVGDoc, and HI honestly and expose only the verified shared subset."""
    projects = {
        "oqlos/dsllm": {
            "revision": "40f611d3a623101130f891c5e5c5fd75c97400b2",
            "version": "34.0.0",
            "license": "Apache-2.0",
            "view_formats": ["svgdoc.collection/1", "dsllm.app/1", "oqlos.dsllm.portable-plan/v1"],
            "fixture_status": "AVAILABLE_LOCAL",
            "fixture_notes": "plesk/releases/cnc-lodz/app/config.json pinned by SHA-256.",
        },
        "svgdoc": {
            "revision": "0.20.0 (per interaction/svgdoc33/README.md)",
            "version": "0.20.0",
            "license": "UNKNOWN_EXTERNAL_ARCHIVE",
            "view_formats": ["svgdoc.collection/1"],
            "fixture_status": "AVAILABLE_ARCHIVE" if svgdoc_archive_available else "EXTERNAL_ARCHIVE_UNVERIFIED",
            "fixture_notes": "interaction/svgdoc18/core.js documented byte-identical to svgdoc/studio/src/core.js.",
        },
        "heyasa/ecosystem-hi": {
            "revision": None,
            "version": None,
            "license": "UNKNOWN",
            "view_formats": [],
            "fixture_status": "AVAILABLE_LOCAL" if hi_repo_cloned else "UNAVAILABLE_NOT_CLONED",
            "fixture_notes": "Repository not cloned locally; cannot verify contract parity or license.",
        },
    }

    shared_subset = ["svgdoc.collection/1"]
    hi_parity_verified = bool(hi_repo_cloned)
    return {
        "schema": MATRIX_SCHEMA,
        "projects": projects,
        "shared_contract_only": shared_subset,
        "svgdoc_parity_status": "CORE_JS_DOCUMENTED_MATCH_ARCHIVE_UNVERIFIED"
        if not svgdoc_archive_available
        else "ARCHIVE_AVAILABLE_NEEDS_CHECK",
        "hi_parity_status": "NEEDS_LIVE_INSPECTION" if hi_parity_verified else "UNAVAILABLE_NOT_CLONED",
        "blind_branch_merge_allowed": False,
        "parity_pass": False,
    }
