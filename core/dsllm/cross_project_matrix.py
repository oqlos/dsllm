"""What DSLLM, SVGDoc Studio and heyasa/ecosystem-hi share (DS-02).

Only recorded facts live here. `core/tests/test_cross_project_matrix.py` opens the same documents with the reader of
DSLLM and the reader of SVGDoc Studio and fails when this record is no longer true.
"""

from __future__ import annotations

from typing import Any

MATRIX_SCHEMA = "oqlos.dsllm.cross-project-matrix/v2"
SHARED_FORMAT = "svgdoc.collection/1"
STUDIO_CORE = "interaction/svgdoc18/core.js"

PROJECTS: dict[str, dict[str, Any]] = {
    "oqlos/dsllm": {
        "revision": "5565d609689f37a2148e35eb3028aa3ef34c2421",
        "license": "Apache-2.0",
        "reads": [SHARED_FORMAT],
        "reader": "core/dsllm/svgstore29.py",
    },
    "svgdoc/studio": {
        # There is no public repository. The archive is pinned by its digest.
        "revision": "SVGDoc-Workspace-0.25.0.zip sha256:86c17fe6645242721b8935c063b92523b27b1742a2bde7acaa5faa8f94c1e9c3",
        "license": None,  # the archive names licences of its vendored parts only
        "reads": [SHARED_FORMAT],
        # Byte-identical to svgdoc/studio/src/core.js in the archive.
        "reader": STUDIO_CORE,
        "reader_sha256": "f6d82fec94731ab926a74c151e6182087c50ab7e2d3036b98a55e16a7d16aa41",
    },
    "heyasa/ecosystem-hi": {
        "revision": "1baa9fb3da1e1e72f8339ff27879209a1f9c8440",
        "license": None,
        "reads": [],  # the repository has no schema and no code yet
        "reader": None,
    },
}

# Case -> does each reader accept it. HI has no reader, so it has no column.
CASES: dict[str, dict[str, bool]] = {
    "valid": {"dsllm": True, "svgdoc": True},
    "valid-with-attachment": {"dsllm": True, "svgdoc": True},
    "wrong-file-digest": {"dsllm": False, "svgdoc": False},
    "unknown-schema": {"dsllm": False, "svgdoc": False},
    "signed-collection": {"dsllm": False, "svgdoc": False},
    "two-versions": {"dsllm": False, "svgdoc": False},
    "title-mismatch": {"dsllm": False, "svgdoc": False},
    "missing-state": {"dsllm": False, "svgdoc": False},
    "two-collections": {"dsllm": False, "svgdoc": False},
    # DSLLM is stricter than SVGDoc Studio in the cases below.
    "extra-model-field": {"dsllm": False, "svgdoc": True},
    "short-id": {"dsllm": False, "svgdoc": True},
    "repeated-id": {"dsllm": False, "svgdoc": True},
    "broken-xml": {"dsllm": False, "svgdoc": True},
    "doctype": {"dsllm": False, "svgdoc": True},
}


def differences() -> list[str]:
    return [name for name, answers in CASES.items() if answers["dsllm"] != answers["svgdoc"]]


def build_matrix() -> dict[str, Any]:
    return {
        "schema": MATRIX_SCHEMA,
        "projects": PROJECTS,
        "shared_format": {"name": SHARED_FORMAT, "projects": ["oqlos/dsllm", "svgdoc/studio"]},
        "cases": CASES,
        "differences": differences(),
        "blind_branch_merge_allowed": False,
    }
