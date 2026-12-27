"""Only a choice of a person is remembered, and only for the registry it was made with."""

import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dsllm.candidate_question import make_question, read_answer  # noqa: E402
from dsllm.confirmed_phrases import append, candidates, confirmed, read  # noqa: E402

SHA = "a" * 64
QUESTION = make_question([{"id": "quote.show", "label": "Pokaż wycenę"}, {"id": "order.track", "label": "Status"}], SHA)


def rejects(call, *args):
    try:
        call(*args)
    except (ValueError, KeyError):
        return True
    return False


def say(request, reply, person, context=None):
    return confirmed(QUESTION, read_answer(QUESTION, reply, SHA), request, person, context)


def main():
    model = {"schema": "decision/v1", "kind": "choice", "choice_id": "quote.show", "registry_sha256": SHA, "confidence": 1.0}
    assert rejects(confirmed, QUESTION, model, "ile za to", "p1"), "a decision of a model was remembered"
    person = read_answer(QUESTION, {"number": 1}, SHA)
    assert rejects(confirmed, QUESTION, person | {"choice_id": "payment.release"}, "x", "p1")
    assert rejects(confirmed, QUESTION, person | {"registry_sha256": "b" * 64}, "x", "p1")
    assert rejects(say, "ile za to", {"text": "żadna"}, "p1") and rejects(say, "ile za to", {"text": "hmm"}, "p1")
    assert rejects(say, " ", {"number": 1}, "p1") and rejects(say, "x" * 201, {"number": 1}, "p1") and rejects(say, "x", {"number": 1}, "")

    records = [say("Ile  za to", {"number": 1}, "p1"), say("ile za to", {"text": "pierwsza"}, "p1"),
               say("co z tym", {"number": 1}, "p1"), say("co z tym", {"number": 2}, "p2"),
               say("co z tym", {"number": 2}, "p2", {"domain": "logistics"})]
    with tempfile.TemporaryDirectory() as folder:
        for record in records:
            append(Path(folder) / "phrases.jsonl", record)
        assert read(Path(folder) / "phrases.jsonl") == records
    operations = ["quote.show", "order.track"]
    first = candidates(records, SHA, operations)
    assert [len(first[k]) for k in ("ready", "waiting", "conflict", "stale")] == [0, 2, 1, 0], "one person twice is one person"
    ready = candidates([*records, say("ILE ZA TO", {"id": "quote.show"}, "p2")], SHA, operations)["ready"]
    assert [(r["phrase"], r["people"]) for r in ready] == [("ile za to", {"quote.show": 2})]
    assert len(candidates(records, "b" * 64, operations)["stale"]) == 5
    assert len(candidates(records, SHA, ["quote.show"])["stale"]) == 2
    print("confirmed phrases: ok")


if __name__ == "__main__":
    main()
