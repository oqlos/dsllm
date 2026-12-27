"""Rules of the decision benchmark that need no model."""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "performance"))
import decision_benchmark as bench  # noqa: E402


def phrases(split):
    data = bench.DATA
    rows = [o[split][lang] for o in data["operations"] for lang in bench.LANGS]
    rows += [r["text"][lang] for r in data["negatives"] if r["split"] == split for lang in bench.LANGS]
    return {bench.plain(text) for text in rows}


def check(route_answer, prompt, operations, **options):
    return bench.decide(lambda _p, _o: route_answer, prompt, operations, *options.pop("limits", (0.5, 0.0)), **options)[0]


def main():
    operations = [o for o in bench.DATA["operations"] if not o["added_later"]]
    ids = [o["id"] for o in bench.DATA["operations"]]
    assert len(ids) == len(set(ids)) and len(operations) == 16
    aliases = {bench.plain(a) for o in bench.DATA["operations"] for a in o["alias"].values()}
    assert not phrases("dev") & phrases("test"), "the test repeats a calibration phrase"
    assert not aliases & (phrases("dev") | phrases("test")), "a paraphrase repeats an alias"

    for kind, _lang, _text, allowed, expected in bench.cases(bench.DATA, "test"):
        assert expected is None or expected in {o["id"] for o in allowed}, kind
    added = [o["id"] for o in bench.DATA["operations"] if o["added_later"]]
    assert not set(added) & {o["id"] for o in operations}

    first = operations[0]
    assert bench.exact(first["alias"]["de"].upper(), operations) == (first["id"], 1.0)
    assert bench.exact("coś innego", operations) == (None, 0.0)
    assert check((first["id"], 0.9, 1.0), "x", operations)["kind"] == "choice"
    assert check((first["id"], 0.4, 1.0), "x", operations)["kind"] == "noul"
    assert check((first["id"], 0.9, 0.1), "x", operations, limits=(0.5, 0.2))["kind"] == "noul"
    assert check((added[0], 0.9, 1.0), "x", operations)["kind"] == "noul"
    assert check((first["id"], 0.9, 1.0), "x", operations, digest="0" * 64)["reason"] == "stale_registry"

    rows = [{"choice": "a", "score": 0.9, "margin": 1.0, "expected": "a"},
            {"choice": "b", "score": 0.3, "margin": 1.0, "expected": None}]
    threshold, _margin = bench.calibrate(rows)
    assert 0.3 < threshold <= 0.9
    low, high = bench.wilson(48, 48)
    assert low < 0.95 and high == 1.0
    print("PASS decision benchmark: disjoint phrases, allowlist, thresholds and stale registry")


if __name__ == "__main__":
    main()
