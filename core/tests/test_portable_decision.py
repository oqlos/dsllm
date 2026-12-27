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

    # Unusable results abstain, also when the threshold is 0; Python and JS agree
    digest = plan["registry_sha256"]
    cases = [
        ("NaN", float("nan")), ("Infinity", float("inf")), ("-Infinity", float("-inf")),
        ("5", 5), ("-1", -1), ("true", True), ("'0.9'", "0.9"), ("null", None),
        ("Number(10n ** 1000n)", 10**1000), ("-Number(10n ** 1000n)", -(10**1000)), ("[]", []), ("{}", {}),
    ]
    for threshold in (0.0, 0.6):
        request = make_decision_request("enable mouse", ["c_enable"], digest, min_confidence=threshold)
        for _js, score in cases:
            got = DecisionEngineAdapter(lambda _r, s=score: {"choice_id": "c_enable", "score": s}).decide(request)
            assert (got["kind"], got["choice_id"], got["score"]) == ("noul", None, 0.0), (threshold, score, got)
            assert got["reason"] == "invalid_score", (threshold, score, got)
        for score in (0, 1, 0.75):
            got = DecisionEngineAdapter(lambda _r, s=score: {"choice_id": "c_enable", "score": s}).decide(request)
            assert got["kind"] == ("choice" if score >= threshold else "noul"), (threshold, score, got)

    def offline(_request):
        raise RuntimeError("offline")

    failed = DecisionEngineAdapter(offline).decide(req)
    assert failed["kind"] == "noul" and failed["reason"] == "backend_failed"
    for junk in (None, [], "c_enable", 1):
        got = DecisionEngineAdapter(lambda _r, j=junk: j).decide(req)
        assert got["kind"] == "noul" and got["reason"] == "choice_not_in_allowlist", (junk, got)

    for bad_digest in ("z" * 64, "0" * 63, "0" * 64 + "\n", None):
        try:
            make_decision_request("enable mouse", ["c_enable"], bad_digest)
        except ValueError:
            continue
        raise AssertionError(f"Expected ValueError for digest {bad_digest!r}")
    for bad_threshold in (float("nan"), float("inf"), -0.1, 1.1, True, "0.5", 10**1000):
        try:
            make_decision_request("enable mouse", ["c_enable"], digest, min_confidence=bad_threshold)
        except ValueError:
            continue
        raise AssertionError(f"Expected ValueError for threshold {bad_threshold!r}")

    for bad_ids in ([], ["a", "a"], [str(i) for i in range(65)], "c_enable", [""], [1]):
        try:
            make_decision_request("enable mouse", bad_ids, digest)
        except ValueError:
            continue
        raise AssertionError(f"Expected ValueError for catalog {bad_ids!r}")

    # A backend that answers for another registry has stale context
    for echoed, kind in ((digest, "choice"), ("0" * 64, "noul"), (None, "noul")):
        got = DecisionEngineAdapter(
            lambda _r, e=echoed: {"choice_id": "c_enable", "score": 0.9, "registry_sha256": e}
        ).decide(req)
        assert got["kind"] == kind and got.get("reason") == (None if kind == "choice" else "stale_registry"), got

    js_script = (
        f"import {{ decideWithAllowlist as d }} from 'file://{ROOT}/js/portable-compiler.mjs';"
        f"const scores = [{', '.join(js for js, _ in cases)}];"
        f"const base = {{prompt: 'x', choice_ids: ['c_enable'], registry_sha256: '{digest}'}};"
        "const ask = (score, min, more = {}) =>"
        " d({...base, min_confidence: min}, {choice_id: 'c_enable', score, ...more});"
        "const throws = (req) => { try { d(req, {choice_id: 'c_enable', score: 0.9}); return false; } catch { return true; } };"
        "const thrown = ["
        " ...[NaN, Infinity, -0.1, 1.1, true, '0.5'].map(m => ({min_confidence: m})),"
        " ...['z'.repeat(64), '0'.repeat(63), '0'.repeat(64) + '\\n', null, undefined].map(h => ({registry_sha256: h})),"
        " ...[[], ['a', 'a'], Array.from({length: 65}, (_, i) => String(i)), 'c_enable', [''], [1], undefined]"
        ".map(c => ({choice_ids: c})),"
        " {prompt: ' '}, {prompt: undefined},"
        "].map(change => throws({...base, ...change}));"
        "console.log(JSON.stringify({bad: [0, 0.6].flatMap(m => scores.map(s => ask(s, m).reason)),"
        " good: [ask(0.9, 0.6).kind, ask(0, 0).kind, ask(0.3, 0.6).reason, ask(0.9).kind],"
        " stale: [ask(0.9, 0.6, {registry_sha256: base.registry_sha256}).kind,"
        " ask(0.9, 0.6, {registry_sha256: '0'.repeat(64)}).reason, ask(0.9, 0.6, {registry_sha256: null}).reason],"
        " junk: [null, [], 'c_enable', 1].map(j => d(base, j).reason), thrown}));"
    )
    js_out = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js_script], text=True))
    assert js_out["bad"] == ["invalid_score"] * (2 * len(cases)), js_out
    assert js_out["good"] == ["choice", "choice", "below_min_confidence", "choice"], js_out
    assert js_out["stale"] == ["choice", "stale_registry", "stale_registry"], js_out
    assert js_out["junk"] == ["choice_not_in_allowlist"] * 4, js_out
    assert all(js_out["thrown"]), js_out

    print("PASS oqlos/dsllm portable compiler (Python+JS SHA-256 parity) & decision interface verified")


if __name__ == "__main__":
    main()
