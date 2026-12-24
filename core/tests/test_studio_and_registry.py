#!/usr/bin/env python3
"""Tests for Studio role projection (D-01) and trusted platform registry (D-02)."""

from __future__ import annotations

import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "core"))

from dsllm.catalog import ROLES  # noqa: E402
from dsllm.platform_registry import (  # noqa: E402
    BASELINE_PLATFORMS,
    build_baseline_registry,
    register_platform,
)
from dsllm.studio_projection import (  # noqa: E402
    assert_no_contractor_pricing_leak,
    project_studio_roles,
)


def _expect_value_error(fn, needle: str) -> None:
    try:
        fn()
    except ValueError as exc:
        assert needle in str(exc), f"Expected {needle!r} in {str(exc)!r}"
        return
    raise AssertionError(f"Expected ValueError containing {needle!r}")


def main() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        wd = project_studio_roles(Path(tmp) / "wdrozenia.sqlite3", platform="wdrozenia", tenant="demo")
        assert wd["isolated_db"] is True and wd["production_deployed"] is False
        assert set(wd["roles"].keys()) == set(ROLES)
        # Guest only sees public tabs, never admin settings or partner links
        assert "settings" not in wd["roles"]["guest"]["tab_ids"]
        assert "links" not in wd["roles"]["guest"]["tab_ids"]
        assert "home" in wd["roles"]["guest"]["tab_ids"]
        assert "offers" in wd["roles"]["guest"]["tab_ids"]
        # Partner sees links/settlements, never admin settings
        assert "links" in wd["roles"]["partner"]["tab_ids"]
        assert "settlements" in wd["roles"]["partner"]["tab_ids"]
        assert "settings" not in wd["roles"]["partner"]["tab_ids"]
        # Admin sees settings
        assert "settings" in wd["roles"]["admin"]["tab_ids"]

        app = project_studio_roles(Path(tmp) / "application.sqlite3", platform="application", tenant="demo")
        assert "deployments" not in app["roles"]["guest"]["tab_ids"]
        assert "deployments" not in app["roles"]["customer"]["tab_ids"]
        assert "deployments" in app["roles"]["business"]["tab_ids"]
        assert "settings" not in app["roles"]["business"]["tab_ids"]
        assert "settings" in app["roles"]["admin"]["tab_ids"]

    # Negative: contractor cost/margin leak must be rejected fail-closed
    _expect_value_error(
        lambda: assert_no_contractor_pricing_leak({"items": [{"marza": 0.2}]}, label="client"),
        "contractor pricing leak",
    )
    _expect_value_error(
        lambda: assert_no_contractor_pricing_leak({"contractor_cost": 120}, label="openapi"),
        "contractor pricing leak",
    )

    # D-02: baseline 3-platform parity & explicit 4th-platform registration
    base = build_baseline_registry()
    assert tuple(base["platforms"].keys()) == BASELINE_PLATFORMS
    assert base["baseline_count"] == 3

    # Reject unapproved 4th platform or guest write grant
    _expect_value_error(
        lambda: register_platform(
            base,
            platform="partnerlab",
            domain="lab.example",
            slug="partnerlab",
            kind="sandbox",
            name="Partner Lab",
            tab_ids=["home"],
            capabilities={"home.read": ["guest"]},
            approved_registration=False,
        ),
        "explicit registration approval",
    )
    _expect_value_error(
        lambda: register_platform(
            base,
            platform="partnerlab",
            domain="lab.example",
            slug="partnerlab",
            kind="sandbox",
            name="Partner Lab",
            tab_ids=["home"],
            capabilities={"lab.write": ["guest"]},
            approved_registration=True,
        ),
        "cannot be granted to guest",
    )

    extended = register_platform(
        base,
        platform="partnerlab",
        domain="lab.example",
        slug="partnerlab",
        kind="sandbox",
        name="Partner Lab",
        tab_ids=["home", "specs"],
        capabilities={"home.read": ["guest", "admin"], "specs.read": ["business", "admin"]},
        approved_registration=True,
    )
    assert len(extended["platforms"]) == 4
    assert extended["platforms"]["partnerlab"]["source"] == "explicit_registration"
    # Existing three platform grants must stay identical
    for name in BASELINE_PLATFORMS:
        assert extended["platforms"][name]["role_grants"] == base["platforms"][name]["role_grants"]

    print("PASS oqlos/dsllm Studio role projection (D-01) & trusted platform registry (D-02) verified")


if __name__ == "__main__":
    main()