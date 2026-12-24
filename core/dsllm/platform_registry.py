"""Trusted platform and plugin registry derived from dsllm.catalog (D-02).

Derives the baseline three-platform registry directly from catalog.py (single source
of truth) and admits a fourth platform only through explicit registration with an
explicit capability ceiling that cannot expand existing tenant role permissions.
"""

from __future__ import annotations

from copy import deepcopy
from typing import Any, Mapping

from .catalog import CAPS, PROJECTS, ROLES, STEPS, TABS, THEMES, grants

REGISTRY_SCHEMA = "oqlos.dsllm.platform-registry/v1"
BASELINE_PLATFORMS: tuple[str, ...] = ("wdrozenia", "application", "szybkawycena")


def build_baseline_registry() -> dict[str, Any]:
    """Build the trusted registry snapshot directly from catalog.py."""
    entries: dict[str, dict[str, Any]] = {}
    for platform in BASELINE_PLATFORMS:
        domain, slug, kind = PROJECTS[platform]
        name, color, tagline = THEMES[platform]
        entries[platform] = {
            "platform": platform,
            "domain": domain,
            "slug": slug,
            "kind": kind,
            "name": name,
            "color": color,
            "tagline": tagline,
            "tab_ids": [row[0] for row in TABS[platform]],
            "step_ids": [row[0] for row in STEPS[platform]],
            "capabilities": {cap: sorted(roles) for cap, roles in CAPS[platform].items()},
            "role_grants": grants(platform),
            "source": "catalog_baseline",
        }
    return {
        "schema": REGISTRY_SCHEMA,
        "platforms": entries,
        "baseline_count": len(entries),
    }


def register_platform(
    registry: Mapping[str, Any],
    *,
    platform: str,
    domain: str,
    slug: str,
    kind: str,
    name: str,
    tab_ids: list[str],
    capabilities: Mapping[str, list[str]],
    approved_registration: bool = False,
) -> dict[str, Any]:
    """Explicitly register an additional platform without mutating existing tenant grants."""
    if not approved_registration:
        raise ValueError("fourth platform requires explicit registration approval")
    if not isinstance(platform, str) or not platform.strip() or platform in registry["platforms"]:
        raise ValueError(f"invalid or already registered platform: {platform!r}")
    if not tab_ids or not capabilities:
        raise ValueError("tab_ids and explicit capabilities mapping are required")

    for cap, roles in capabilities.items():
        if not isinstance(cap, str) or not cap.strip():
            raise ValueError(f"invalid capability name: {cap!r}")
        if not isinstance(roles, list) or not all(r in ROLES for r in roles):
            raise ValueError(f"capability {cap!r} specifies invalid roles: {roles!r}")
        if "guest" in roles and cap.endswith((".write", ".admin", ".settle", ".pay")):
            raise ValueError(f"privileged capability {cap!r} cannot be granted to guest")

    next_platforms = deepcopy(dict(registry["platforms"]))
    role_grants = {
        role: sorted(cap for cap, roles in capabilities.items() if role in roles)
        for role in ROLES
    }
    next_platforms[platform] = {
        "platform": platform,
        "domain": domain,
        "slug": slug,
        "kind": kind,
        "name": name,
        "color": None,
        "tagline": None,
        "tab_ids": list(tab_ids),
        "step_ids": [],
        "capabilities": {cap: sorted(roles) for cap, roles in capabilities.items()},
        "role_grants": role_grants,
        "source": "explicit_registration",
    }

    # Verify existing baseline tenant grants remain unchanged (no privilege expansion).
    for base_name in BASELINE_PLATFORMS:
        if next_platforms[base_name]["role_grants"] != registry["platforms"][base_name]["role_grants"]:
            raise ValueError(f"registration must not expand grants for {base_name!r}")

    return {
        "schema": REGISTRY_SCHEMA,
        "platforms": next_platforms,
        "baseline_count": registry["baseline_count"],
    }
