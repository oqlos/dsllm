"""The cascade stops early, loads late and never accepts what was not offered."""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / "core"), str(ROOT / "performance")]
import decision_benchmark as bench  # noqa: E402
import decision_routes as routes  # noqa: E402
import decision_tune as tune  # noqa: E402
from dsllm.decision_cascade import DecisionCascade, Stage  # noqa: E402

IDS = ["quote.show", "order.track"]


def stage(name, answer, log, low=0.5):
    def load():
        log.append("load " + name)
        return lambda _request: answer
    return Stage(name, load, low)


class NoRanking:
    @staticmethod
    def rank(_text, _operations):
        return []


def main():
    log = []
    unsure = {"choice_id": "order.track", "score": 0.2}
    sure = {"choice_id": "quote.show", "score": 0.9}
    cascade = DecisionCascade([stage("a", unsure, log), stage("b", sure, log), stage("c", sure, log)])
    assert log == [], "a stage was loaded before it was needed"
    for _ in range(2):
        decision, trace = cascade.decide("pokaż wycenę", IDS, "a" * 64)
        assert decision["choice_id"] == "quote.show" and [t["stage"] for t in trace] == ["a", "b"]
    assert log == ["load a", "load b"] and cascade.loaded == ("a", "b")

    outside = {"choice_id": "payment.release", "score": 1.0}
    decision, _trace = DecisionCascade([stage("m", outside, [])]).decide("zapłać", IDS, "a" * 64)
    assert decision["kind"] != "choice", "an operation outside the request was accepted"
    decision, _trace = DecisionCascade([stage("m", unsure, [])]).decide("?", IDS, "a" * 64)
    assert decision["kind"] != "choice"

    # Training, calibration and final phrases stay apart.
    phrase = "hidden words"
    real = [{"id": "x://a", "description": "A", "phrases": ["one", "two", phrase]}]
    hidden = routes.hidden_phrase(real[0]["phrases"])
    trained = {bench.plain(s[0]) for s in tune.samples(real, NoRanking)}
    assert bench.plain(hidden) not in trained and len(trained) > 100
    asked = {part: {bench.plain(c[2]) for c in routes.all_cases([], part)} for part in ("calibration", "final")}
    assert not trained & asked["calibration"] and not trained & asked["final"]
    assert not asked["calibration"] & asked["final"]

    # A threshold that only loses on the calibration rows switches the stage off.
    wrong = [{"ranked": [(0.9, "x")], "expected": "y"}] * 3
    assert routes.fit(wrong) == (2.0, 2.0) and routes.take(wrong[0], (2.0, 2.0)) is None
    print("PASS decision cascade: order, late loading, allowlist, abstention and separate data")


if __name__ == "__main__":
    main()
