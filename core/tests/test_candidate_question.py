"""A clear answer is understood in three languages. An unclear one is never guessed."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dsllm.candidate_question import make_question, read_answer, spoken  # noqa: E402

SHA = "a" * 64
OPTIONS = [{"id": "quote.show", "label": "Pokaż wycenę"}, {"id": "order.track", "label": "Sprawdź status zamówienia"},
           {"id": "invoice.send", "label": "Wyślij fakturę"}]
CLEAR = {
    "druga opcja": 2, "Druga.": 2, "poproszę drugą": 2, "numer trzy": 3, "3": 3, "trójka": 3, "ostatnia": 3,
    "wybieram pierwszą": 1, "status zamówienia": 2, "wyślij fakturę": 3, "wyślij": 3, "Pokaż wycenę!": 1,
    "the second one": 2, "option one": 1, "third please": 3, "number two": 2,
    "die zweite bitte": 2, "ich nehme die erste": 1, "Nummer drei": 3,
    "żadna z powyższych": 0, "żadna z tych trzech": 0, "zadna": 0, "none of these": 0, "none of the three": 0,
    "keine davon": 0, "nie": 0, "nein": 0, "0": 0,
}
UNCLEAR = ["", "...", "nie druga", "pierwsza albo druga", "pierwszą i trzecią", "żadna, druga", "tak", "ok", "4", "czwarta",
           "pokaż druga fakturę z trzeciego maja", "zapłać fakturę", "usuń zamówienie", "zwei oder drei", "one two"]


def rejects(call, *args):
    try:
        call(*args)
    except ValueError:
        return True
    return False


def main():
    question = make_question(OPTIONS, SHA)
    ids = [None, *(o["id"] for o in OPTIONS)]
    for text, number in CLEAR.items():
        got = read_answer(question, {"text": text}, SHA)
        assert (got["kind"], got["choice_id"]) == ("choice" if number else "none", ids[number]), (text, got)
    for text in UNCLEAR:
        got = read_answer(question, {"text": text}, SHA)
        assert got["kind"] == "unclear" and got["choice_id"] is None, (text, got)
    assert read_answer(question, {"id": "order.track"}, SHA)["choice_id"] == "order.track"
    assert read_answer(question, {"id": None}, SHA)["kind"] == "none"
    assert read_answer(question, {"id": "payment.release"}, SHA)["kind"] == "unclear"
    assert read_answer(question, {"number": 1}, SHA)["choice_id"] == "quote.show"
    assert read_answer(question, {"number": True}, SHA)["kind"] == "unclear"
    assert read_answer(question, {"number": 1}, "b" * 64)["reason"] == "stale_registry"
    assert question["authorises_execution"] is False
    assert spoken(question).splitlines()[-1] == "0. Żadna z powyższych" and len(spoken(question).splitlines()) == 5
    two = make_question(OPTIONS[:2], SHA, "en")
    assert read_answer(two, {"text": "last"}, SHA)["choice_id"] == "order.track"
    assert read_answer(two, {"text": "third"}, SHA)["kind"] == "unclear"
    assert rejects(make_question, [], SHA) and rejects(make_question, [*OPTIONS, {"id": "x", "label": "X"}], SHA)
    assert rejects(make_question, OPTIONS, "short") and rejects(make_question, OPTIONS, SHA, "fr")
    assert rejects(make_question, [OPTIONS[0], OPTIONS[0]], SHA) and rejects(read_answer, question, {}, SHA)
    print("candidate question: ok")


if __name__ == "__main__":
    main()
