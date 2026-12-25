"""Interaction Form adapter targeting the existing Queue36 frame queue contract (D-03).

Does NOT introduce a second queue. Maps 2..6 frames and Geometry DSL fields directly
onto Queue36's bounded payload rules (max_frames <= 6, max_inputs_bytes <= 4_194_304,
consent == True, reference_mm > 0, explicit missing dimensions, idempotent billing).
"""

from __future__ import annotations

import base64
import math
from typing import Any, Mapping, Sequence

from .portable_compiler import canonical_sha256

ADAPTER_SCHEMA = "oqlos.dsllm.queue36-interaction-adapter/v1"
TARGET_QUEUE_CONTRACT = "plesk/src/Queue36.php"
MIN_FRAMES = 2
MAX_FRAMES = 6
MAX_INPUTS_BYTES = 4_194_304
GEOMETRY_FIELDS: tuple[str, ...] = ("width_mm", "height_mm", "thickness_mm", "depth_mm")
VALID_MODES: tuple[str, ...] = ("mock", "live")


def adapt_interaction_form_to_queue36(
    *,
    pinned_revision: str,
    customer_id: str,
    frames: Sequence[Mapping[str, Any]],
    geometry: Mapping[str, Any],
    mode: str = "mock",
    reserved_usd_micros: int = 0,
    ttl_seconds: int = 3600,
) -> dict[str, Any]:
    """Build a Queue36-compatible submission payload without creating a second queue."""
    if not isinstance(pinned_revision, str) or not pinned_revision.strip():
        raise ValueError("pinned_revision must be non-empty")
    if not isinstance(customer_id, str) or not customer_id.strip():
        raise ValueError("customer_id must be non-empty")
    if mode not in VALID_MODES:
        raise ValueError(f"mode must be one of {VALID_MODES}, got {mode!r}")
    if isinstance(reserved_usd_micros, bool) or not isinstance(reserved_usd_micros, int) or reserved_usd_micros < 0:
        raise ValueError("reserved_usd_micros must be a non-negative integer")
    if isinstance(ttl_seconds, bool) or not isinstance(ttl_seconds, int) or ttl_seconds <= 0:
        raise ValueError("ttl_seconds must be a positive integer")
    if not isinstance(frames, Sequence) or not (MIN_FRAMES <= len(frames) <= MAX_FRAMES):
        raise ValueError(f"frames count must be in [{MIN_FRAMES}, {MAX_FRAMES}]")

    normalized_frames: list[dict[str, Any]] = []
    total_bytes = 0
    for idx, frame in enumerate(frames):
        if not isinstance(frame, Mapping):
            raise ValueError(f"frame[{idx}] must be a mapping")
        image = frame.get("image")
        ref_mm = frame.get("reference_mm")
        consent = frame.get("consent")
        size_bytes = frame.get("size_bytes")
        if not isinstance(image, str) or not image.strip():
            raise ValueError(f"frame[{idx}].image must be non-empty")
        if consent is not True:
            raise ValueError(f"frame[{idx}].consent must be True")
        if isinstance(ref_mm, bool) or not isinstance(ref_mm, (int, float)) or not math.isfinite(float(ref_mm)) or float(ref_mm) <= 0:
            raise ValueError(f"frame[{idx}].reference_mm must be > 0")
        if isinstance(size_bytes, bool) or not isinstance(size_bytes, int) or size_bytes <= 0:
            raise ValueError(f"frame[{idx}].size_bytes must be a positive integer")
        total_bytes += size_bytes
        normalized_frames.append(
            {
                "image": image.strip(),
                "reference_mm": float(ref_mm),
                "consent": True,
                "size_bytes": size_bytes,
            }
        )
    if total_bytes > MAX_INPUTS_BYTES:
        raise ValueError(f"total frame size {total_bytes} exceeds Queue36 limit {MAX_INPUTS_BYTES}")

    if not isinstance(geometry, Mapping):
        raise ValueError("geometry must be a mapping")
    normalized_geo: dict[str, float | None] = {}
    missing_dimensions: list[str] = []
    for key in GEOMETRY_FIELDS:
        val = geometry.get(key)
        if val is None:
            normalized_geo[key] = None
            missing_dimensions.append(key)
            continue
        if isinstance(val, bool) or not isinstance(val, (int, float)) or not math.isfinite(float(val)) or float(val) <= 0:
            raise ValueError(f"geometry.{key} must be positive finite number or None")
        normalized_geo[key] = float(val)

    core_payload = {
        "target_queue": TARGET_QUEUE_CONTRACT,
        "pinned_revision": pinned_revision.strip(),
        "customer_id": customer_id.strip(),
        "kind": "frames",
        "mode": mode,
        "ttl_seconds": ttl_seconds,
        "reserved_usd_micros": reserved_usd_micros,
        "frames": normalized_frames,
        "total_bytes": total_bytes,
        "geometry": normalized_geo,
        "missing_dimensions": missing_dimensions,
    }
    idempotency_key = canonical_sha256(core_payload)
    return {
        "schema": ADAPTER_SCHEMA,
        **core_payload,
        "idempotency_key": idempotency_key,
        "creates_second_queue": False,
        "geometry_complete": len(missing_dimensions) == 0,
    }


def queue36_request(submission: Mapping[str, Any], images: Sequence[bytes], duration_s: float) -> dict[str, Any]:
    """Return the body for ``POST /api/p2/{slug}/jobs`` from a submission and its JPEG files.

    Queue36 analyses one part, so all frames must share one reference width. Dimensions stay in the submission:
    the queue proposes them from the images and does not accept them as input. ``request_key`` makes a repeated
    request return the same job, so the frames are not charged twice.
    """
    frames = submission["frames"]
    if len(images) != len(frames):
        raise ValueError("one image is required for each frame")
    for idx, (frame, image) in enumerate(zip(frames, images)):
        if not isinstance(image, bytes) or not image.startswith(b"\xff\xd8\xff"):
            raise ValueError(f"image[{idx}] must be a JPEG file")
        if len(image) != frame["size_bytes"]:
            raise ValueError(f"image[{idx}] does not have the declared size")
    references = {frame["reference_mm"] for frame in frames}
    if len(references) != 1:
        raise ValueError("Queue36 accepts one reference_mm for all frames")
    if isinstance(duration_s, bool) or not isinstance(duration_s, (int, float)) or not math.isfinite(duration_s) or duration_s <= 0:
        raise ValueError("duration_s must be positive")
    return {
        "kind": "video",
        "frames": ["data:image/jpeg;base64," + base64.b64encode(image).decode("ascii") for image in images],
        "duration": duration_s,
        "reference_mm": references.pop(),
        "consent": True,
        "request_key": submission["idempotency_key"],
    }


def reconcile_queue36_charge(
    ledger: dict[str, dict[str, Any]],
    submission: Mapping[str, Any],
) -> dict[str, Any]:
    """Record a Queue36 submission charge once; replay never double-charges."""
    key = submission.get("idempotency_key")
    if not isinstance(key, str) or len(key) != 64:
        raise ValueError("submission.idempotency_key must be a 64-hex SHA-256 digest")
    amount = submission.get("reserved_usd_micros")
    if isinstance(amount, bool) or not isinstance(amount, int) or amount < 0:
        raise ValueError("submission.reserved_usd_micros must be a non-negative integer")

    existing = ledger.get(key)
    if existing is not None:
        if existing["reserved_usd_micros"] != amount:
            raise ValueError(f"conflicting reconciliation charge for key {key}")
        return {
            "status": "already_reconciled",
            "idempotency_key": key,
            "charged_delta_usd_micros": 0,
            "total_charged_usd_micros": existing["reserved_usd_micros"],
        }
    ledger[key] = {
        "target_queue": TARGET_QUEUE_CONTRACT,
        "reserved_usd_micros": amount,
        "pinned_revision": submission.get("pinned_revision"),
    }
    return {
        "status": "charged",
        "idempotency_key": key,
        "charged_delta_usd_micros": amount,
        "total_charged_usd_micros": amount,
    }
