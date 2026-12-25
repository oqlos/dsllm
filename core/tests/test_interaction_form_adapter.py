#!/usr/bin/env python3
"""Tests for Interaction Form -> Queue36 adapter (D-03)."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "core"))

from dsllm.interaction_form_adapter import (  # noqa: E402
    ADAPTER_SCHEMA,
    MAX_INPUTS_BYTES,
    TARGET_QUEUE_CONTRACT,
    adapt_interaction_form_to_queue36,
    queue36_request,
    reconcile_queue36_charge,
)


def _frames(n: int, size_bytes: int = 1024):
    return [
        {"image": f"svgdoc://frame/{i}.jpg", "reference_mm": 100.0, "consent": True, "size_bytes": size_bytes}
        for i in range(n)
    ]


def _expect_error(fn, needle: str) -> None:
    try:
        fn()
    except ValueError as exc:
        assert needle in str(exc), f"Expected {needle!r} in {str(exc)!r}"
        return
    raise AssertionError(f"Expected ValueError containing {needle!r}")


def main() -> None:
    # 2..6 frames accepted; missing Geometry DSL dimensions stay explicit (never defaulted to 0)
    sub_min = adapt_interaction_form_to_queue36(
        pinned_revision="40f611d",
        customer_id="cust-1",
        frames=_frames(2),
        geometry={"width_mm": 800, "height_mm": 480},
        reserved_usd_micros=250_000,
    )
    assert sub_min["schema"] == ADAPTER_SCHEMA
    assert sub_min["target_queue"] == TARGET_QUEUE_CONTRACT
    assert sub_min["creates_second_queue"] is False
    assert sub_min["missing_dimensions"] == ["thickness_mm", "depth_mm"]
    assert sub_min["geometry"]["thickness_mm"] is None
    assert sub_min["geometry_complete"] is False

    sub_max = adapt_interaction_form_to_queue36(
        pinned_revision="40f611d",
        customer_id="cust-1",
        frames=_frames(6),
        geometry={"width_mm": 800, "height_mm": 480, "thickness_mm": 12, "depth_mm": 12},
        reserved_usd_micros=500_000,
    )
    assert len(sub_max["frames"]) == 6 and sub_max["geometry_complete"] is True

    # Out-of-bounds frame count & byte budget rejected
    _expect_error(
        lambda: adapt_interaction_form_to_queue36(
            pinned_revision="40f611d", customer_id="c", frames=_frames(1), geometry={}
        ),
        "[2, 6]",
    )
    _expect_error(
        lambda: adapt_interaction_form_to_queue36(
            pinned_revision="40f611d", customer_id="c", frames=_frames(7), geometry={}
        ),
        "[2, 6]",
    )
    _expect_error(
        lambda: adapt_interaction_form_to_queue36(
            pinned_revision="40f611d",
            customer_id="c",
            frames=_frames(2, size_bytes=(MAX_INPUTS_BYTES // 2) + 1),
            geometry={},
        ),
        "exceeds Queue36 limit",
    )

    # Idempotent reconciliation: replay never double-charges
    ledger: dict[str, dict] = {}
    first = reconcile_queue36_charge(ledger, sub_min)
    replay = reconcile_queue36_charge(ledger, sub_min)
    assert first == {
        "status": "charged",
        "idempotency_key": sub_min["idempotency_key"],
        "charged_delta_usd_micros": 250_000,
        "total_charged_usd_micros": 250_000,
    }
    assert replay == {
        "status": "already_reconciled",
        "idempotency_key": sub_min["idempotency_key"],
        "charged_delta_usd_micros": 0,
        "total_charged_usd_micros": 250_000,
    }

    # The request body for the queue; jobs/frames.php sends it to the real PHP worker.
    jpeg = b"\xff\xd8\xff" + b"x" * 1021
    body = queue36_request(sub_min, [jpeg, jpeg], 4)
    assert set(body) == {"kind", "frames", "duration", "reference_mm", "consent", "request_key"}
    assert (body["kind"], body["reference_mm"], body["request_key"]) == ("video", 100.0, sub_min["idempotency_key"])
    _expect_error(lambda: queue36_request(sub_min, [jpeg], 4), "one image is required")
    _expect_error(lambda: queue36_request(sub_min, [jpeg, b"png" + jpeg], 4), "must be a JPEG")
    _expect_error(lambda: queue36_request(sub_min, [jpeg, jpeg + b"x"], 4), "declared size")
    _expect_error(lambda: queue36_request(sub_min, [jpeg, jpeg], 0), "duration_s")
    mixed = _frames(2)
    mixed[1]["reference_mm"] = 200.0
    other = adapt_interaction_form_to_queue36(pinned_revision="40f611d", customer_id="c", frames=mixed, geometry={})
    _expect_error(lambda: queue36_request(other, [jpeg, jpeg], 4), "one reference_mm")

    print("PASS oqlos/dsllm Interaction Form Queue36 adapter (D-03) verified")


if __name__ == "__main__":
    main()