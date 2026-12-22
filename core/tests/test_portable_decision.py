#!/usr/bin/env python3
"""Cross-language parity tests for portable DSLLM compiler & decision interface (DSL-001, DSL-002)."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "core"))

from dsllm.decision_interface import DecisionEngineAdapter, make_decision_request  # noqa: E402
from dsllm.portable_compiler import compile_plan  # noqa: E402


def main() -> None:
    reg = {
        "capabilities": [
            {"uri": "hid://device/mouse-1", "ops": ["enable", "disable"], "bounds": {"dpi": {"min": 400, "max": 8000}}},
            {"uri": "hid://device/kb-1", "ops": ["enable", "disable"], "bounds": {}},
        ]
    }
    actions = [{"uri": "hid://device/mouse-1", "op": "enable", "params": {"dpi": 1600}}]
    plan = compile_plan(actions, reg)
    assert plan["count"] == 1 and len(plan["plan_sha256"]) == 64

    # Negative: unknown URI & out-of-bounds parameter rejected
    for bad in (
        [{"uri": "hid://device/evil", "op": "enable", "params": {}}],
        [{"uri": "hid://device/mouse-1", "op": "enable", "params": {"dpi": 99999}}],
        [{"uri": "hid://device/mouse-1", "op": "format_disk", "params": {}}],
    ):
        try:
            compile_plan(bad, reg)
            raise AssertionError(f"Expected ValueError for {bad}")
        except ValueError:
            pass

    # Cross-language JS ESM parity check: identical plan_sha256!
    js_script = (
        f"import {{ compilePlan, decideWithAllowlist }} from 'file://{ROOT}/js/portable-compiler.mjs';"
        f"const p = await compilePlan({json.dumps(actions)}, {json.dumps(reg)});"
        f"console.log(JSON.stringify({{plan_sha256: p.plan_sha256, registry_sha256: p.registry_sha256}}));"
    )
    js_out = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js_script], text=True))
    assert js_out["registry_sha256"] == plan["registry_sha256"], "JS/Python registry_sha256 mismatch"
    assert js_out["plan_sha256"] == plan["plan_sha256"], "JS/Python plan_sha256 mismatch"

    # Shared decision engine interface tests
    req = make_decision_request("enable mouse", ["c_enable", "c_disable"], plan["registry_sha256"], min_confidence=0.6)
    ok_adapter = DecisionEngineAdapter(lambda _r: {"choice_id": "c_enable", "score": 0.91})
    res_ok = ok_adapter.decide(req)
    assert res_ok["kind"] == "choice" and res_ok["choice_id"] == "c_enable"

    bad_adapter = DecisionEngineAdapter(lambda _r: {"choice_id": "c_hallucinated", "score": 0.99})
    res_bad = bad_adapter.decide(req)
    assert res_bad["kind"] == "noul" and res_bad["reason"] == "choice_not_in_allowlist"

    low_adapter = DecisionEngineAdapter(lambda _r: {"choice_id": "c_enable", "score": 0.3})
    res_low = low_adapter.decide(req)
    assert res_low["kind"] == "noul" and res_low["reason"] == "below_min_confidence"

    print("PASS oqlos/dsllm portable compiler (Python+JS SHA-256 parity) & decision interface verified")


if __name__ == "__main__":
    main()
