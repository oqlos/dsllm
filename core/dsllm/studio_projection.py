"""Role-scoped Studio tab projection for wdrozenia and application (D-01).

Reuses Engine.get_config and schema_for over an isolated configuration database
and verifies fail-closed that contractor cost/margin fields never leak into any
client-facing contract or OpenAPI specification.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from .api import schema_for
from .catalog import ROLES
from .engine import Engine

STUDIO_PLATFORMS: tuple[str, ...] = ("wdrozenia", "application")
CLIENT_ROLES: tuple[str, ...] = ("guest", "customer", "business", "partner")
FORBIDDEN_CLIENT_KEYS: frozenset[str] = frozenset(
    {
        "cost",
        "costs",
        "koszt",
        "koszty",
        "margin",
        "marza",
        "markup",
        "unit_cost",
        "contractor_cost",
        "contractor_margin",
        "internal_cost",
    }
)


def _find_forbidden_keys(node: Any, prefix: str = "") -> list[str]:
    found: list[str] = []
    if isinstance(node, dict):
        for key, value in node.items():
            path = f"{prefix}.{key}" if prefix else str(key)
            if str(key).lower() in FORBIDDEN_CLIENT_KEYS:
                found.append(path)
            found.extend(_find_forbidden_keys(value, path))
    elif isinstance(node, list):
        for idx, item in enumerate(node):
            found.extend(_find_forbidden_keys(item, f"{prefix}[{idx}]"))
    return found


def assert_no_contractor_pricing_leak(payload: Any, *, label: str) -> None:
    """Fail closed if any contractor cost or margin field appears in a client payload."""
    leaked = _find_forbidden_keys(payload)
    if leaked:
        raise ValueError(f"contractor pricing leak in {label}: {leaked}")


def project_studio_roles(
    db_path: str | Path,
    *,
    platform: str,
    tenant: str = "demo",
    roles: tuple[str, ...] = ROLES,
) -> dict[str, Any]:
    """Compile allowed Studio tabs and OpenAPI specs per role on an isolated Engine DB."""
    if platform not in STUDIO_PLATFORMS:
        raise ValueError(f"unsupported Studio platform: {platform!r}; expected {STUDIO_PLATFORMS}")
    engine = Engine(db_path, platform=platform)
    role_views: dict[str, dict[str, Any]] = {}
    for role in roles:
        cfg = engine.get_config(platform, tenant, role)
        openapi = schema_for(cfg)
        if role in CLIENT_ROLES:
            assert_no_contractor_pricing_leak(cfg, label=f"{platform}:{role}:config")
            assert_no_contractor_pricing_leak(openapi, label=f"{platform}:{role}:openapi")
        role_views[role] = {
            "tab_ids": [tab["id"] for tab in cfg["tabs"]],
            "capabilities": list(cfg["capabilities"]),
            "api_ids": [item["id"] for item in cfg["api"]],
            "openapi_paths": sorted(openapi["paths"].keys()),
            "client_facing": role in CLIENT_ROLES,
            "contractor_pricing_absent": True,
        }
    return {
        "schema": "oqlos.dsllm.studio-projection/v1",
        "platform": platform,
        "tenant": tenant,
        "isolated_db": True,
        "roles": role_views,
        "production_deployed": False,
    }
