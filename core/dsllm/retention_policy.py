"""Unified release status, job retention, and product cohort retention policy (D-04).

Explicitly distinguishes repository version (pyproject 34.0.0), installer v35,
and runtime module series v36, and separates short-lived Queue36 job TTL from
SalesReports/Cohort36 30-day product retention. Mock runs never claim live status.
"""

from __future__ import annotations

from typing import Any, Mapping, Sequence

RETENTION_SCHEMA = "oqlos.dsllm.retention-policy/v1"
SECONDS_PER_DAY = 86_400
DEFAULT_PRODUCT_RETENTION_DAYS = 30  # matches plesk/src/SalesReports.php RETENTION_DAYS
VALID_POLICIES: tuple[str, ...] = ("job_queue_ttl", "product_cohort_retention")
VALID_MODES: tuple[str, ...] = ("mock", "live")


def describe_release_status() -> dict[str, Any]:
    """Return an honest cross-artifact release version summary matching the repo."""
    return {
        "schema": "oqlos.dsllm.release-status/v1",
        "pyproject_version": "34.0.0",
        "installer_series": "35",
        "runtime_modules_series": "36",
        "status_parity": "DIVERGENT_VERSIONS_DOCUMENTED",
        "job_retention_source": "plesk/src/Queue36.php (ttl_seconds)",
        "product_retention_source": "plesk/src/SalesReports.php (RETENTION_DAYS=30) & plesk/src/Cohort36.php::prune",
        "live_deployment_verified": False,
    }


def prune_expired_records(
    records: Sequence[Mapping[str, Any]],
    *,
    now_epoch: int,
    policy_kind: str,
    ttl_seconds: int | None = None,
    retention_days: int = DEFAULT_PRODUCT_RETENTION_DAYS,
    mode: str = "mock",
) -> dict[str, Any]:
    """Deterministically separate kept vs expired records under an injected clock."""
    if isinstance(now_epoch, bool) or not isinstance(now_epoch, int):
        raise ValueError("now_epoch must be an integer UNIX timestamp")
    if policy_kind not in VALID_POLICIES:
        raise ValueError(f"policy_kind must be one of {VALID_POLICIES}, got {policy_kind!r}")
    if mode not in VALID_MODES:
        raise ValueError(f"mode must be one of {VALID_MODES}, got {mode!r}")

    if policy_kind == "job_queue_ttl":
        if isinstance(ttl_seconds, bool) or not isinstance(ttl_seconds, int) or ttl_seconds <= 0:
            raise ValueError("ttl_seconds must be a positive integer for job_queue_ttl")
        cutoff = now_epoch - ttl_seconds
    else:
        if isinstance(retention_days, bool) or not isinstance(retention_days, int) or retention_days <= 0:
            raise ValueError("retention_days must be a positive integer for product_cohort_retention")
        cutoff = now_epoch - (retention_days * SECONDS_PER_DAY)

    kept: list[dict[str, Any]] = []
    removed: list[dict[str, Any]] = []
    for row in records:
        if not isinstance(row, Mapping):
            raise ValueError("each record must be a mapping")
        expires_at = row.get("expires_at")
        recorded_at = row.get("recorded_at")
        if policy_kind == "job_queue_ttl" and isinstance(expires_at, int) and not isinstance(expires_at, bool):
            expired = expires_at <= now_epoch
        elif isinstance(recorded_at, int) and not isinstance(recorded_at, bool):
            expired = recorded_at <= cutoff
        else:
            raise ValueError("record missing valid integer timestamp ('expires_at' or 'recorded_at')")
        (removed if expired else kept).append(dict(row))

    return {
        "schema": RETENTION_SCHEMA,
        "policy_kind": policy_kind,
        "mode": mode,
        "is_live_test": mode == "live",
        "mock_not_live": mode != "live",
        "now_epoch": now_epoch,
        "cutoff_epoch": cutoff,
        "kept_count": len(kept),
        "removed_count": len(removed),
        "kept": kept,
        "removed": removed,
    }
