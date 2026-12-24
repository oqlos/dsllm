#!/usr/bin/env python3
"""Tests for unified release status and separated job/product retention (D-04)."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "core"))

from dsllm.retention_policy import (  # noqa: E402
    DEFAULT_PRODUCT_RETENTION_DAYS,
    SECONDS_PER_DAY,
    describe_release_status,
    prune_expired_records,
)


def main() -> None:
    status = describe_release_status()
    assert status["pyproject_version"] == "34.0.0"
    assert status["installer_series"] == "35"
    assert status["runtime_modules_series"] == "36"
    assert status["status_parity"] == "DIVERGENT_VERSIONS_DOCUMENTED"
    assert status["live_deployment_verified"] is False

    now = 1_800_000_000
    jobs = [
        {"id": "job-expired", "expires_at": now - 1},
        {"id": "job-boundary", "expires_at": now},
        {"id": "job-active", "expires_at": now + 60},
    ]
    res_jobs = prune_expired_records(jobs, now_epoch=now, policy_kind="job_queue_ttl", ttl_seconds=3600, mode="mock")
    assert res_jobs["removed_count"] == 2
    assert [r["id"] for r in res_jobs["kept"]] == ["job-active"]
    assert res_jobs["is_live_test"] is False
    assert res_jobs["mock_not_live"] is True

    cohort = [
        {"id": "old-visit", "recorded_at": now - (DEFAULT_PRODUCT_RETENTION_DAYS * SECONDS_PER_DAY)},
        {"id": "fresh-visit", "recorded_at": now - SECONDS_PER_DAY},
    ]
    res_cohort = prune_expired_records(
        cohort,
        now_epoch=now,
        policy_kind="product_cohort_retention",
        retention_days=DEFAULT_PRODUCT_RETENTION_DAYS,
        mode="mock",
    )
    assert res_cohort["removed_count"] == 1
    assert [r["id"] for r in res_cohort["removed"]] == ["old-visit"]
    assert [r["id"] for r in res_cohort["kept"]] == ["fresh-visit"]
    assert res_cohort["mock_not_live"] is True

    print("PASS oqlos/dsllm release status & separated retention cleaner (D-04) verified")


if __name__ == "__main__":
    main()