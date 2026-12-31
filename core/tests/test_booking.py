"""A booking request gives known fields or questions, never an invented value (FBB-05)."""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dsllm.booking import QUESTIONS, from_dsl, read_booking, to_dsl  # noqa: E402

CASES = json.loads(Path(__file__).with_name("booking_cases.json").read_text(encoding="utf-8"))
FIELDS = ("category", "service", "location_mode", "area")


def rejects(call, *args):
    try:
        call(*args)
    except ValueError:
        return True
    return False


def codes(result):
    return [question["code"] for question in result["questions"]]


def main():
    assert len(CASES) == len({case["text"] for case in CASES}) == 40
    wrong = []
    for case in CASES:
        result = read_booking(case["text"])
        expected = ({name: case[name] for name in FIELDS}, case["questions"])
        if (result["fields"], codes(result)) != expected:
            wrong.append((case["id"], case["text"], result["fields"], codes(result)))
        assert result["authorises_execution"] is False
        for item in result["evidence"]:
            assert case["text"][item["start"]:].startswith(item["text"]), case["id"]
        if codes(result):
            assert rejects(to_dsl, result), case["id"]
        else:
            assert from_dsl(to_dsl(result)) == result["fields"], case["id"]
    assert not wrong, "\n".join(map(str, wrong))

    # A price or a time is noticed at most; there is no field that could hold one.
    price = read_booking("strzyżenie u mnie, Wrzeszcz, do 100 zł, jutro 15-19")
    assert price["price_mentioned"] is True
    assert not any(digit in json.dumps(price["fields"], ensure_ascii=False) + to_dsl(price) for digit in "0123456789")
    assert set(price["fields"]) == set(FIELDS)

    # Words outside the vocabulary do not travel further.
    private = read_booking("Strzyżenie u mnie, Wrzeszcz, ul. Testowa 5 m. 3, Anna Przykładowa, tel. 000 000 000")
    assert not any(word in json.dumps(private, ensure_ascii=False) for word in ("Testowa", "Anna", "000"))
    health = read_booking("psychiatra, mam objawy lęku, Wrzeszcz")
    assert "psychiatr" not in json.dumps(health, ensure_ascii=False) and "lęk" not in json.dumps(health, ensure_ascii=False)

    men = read_booking("strzyżenie męskie w salonie, Oliwa")
    assert men["details"] == {"audience": "men"} and men["city_inferred_from_district"] is True
    assert to_dsl(men) == 'BOOKING hairdressing/haircut PROVIDER "Gdańsk/Oliwa"'

    # Found by trying new sentences on the finished reader.
    assert codes(read_booking("pies potrzebuje strzyżenia u mnie, Oliwa")) == ["SERVICE_AMBIGUOUS"]
    assert codes(read_booking("strzyżenie w salonie, nie wiem jeszcze, czy Oliwa")) == ["AREA_AMBIGUOUS"]

    # A caller can bring the places of its own registry.
    other = {"Łódź": (r"lodz(?:i|ia)?", {"Bałuty": r"balut(?:y|ach)"})}
    assert read_booking("strzyżenie u mnie, Bałuty", places=other)["fields"]["area"] == {"city": "Łódź", "district": "Bałuty"}
    assert codes(read_booking("strzyżenie u mnie, Wrzeszcz", places=other)) == ["AREA_MISSING"]

    for line in ('BOOKING hairdressing/surgery HOME "Gdańsk/Oliwa"', 'BOOKING hairdressing/haircut HOME "Gdańsk"',
                 'BOOKING hairdressing/haircut PROVIDER "Kraków"', 'BOOKING hairdressing/haircut PROVIDER "Gdańsk/Oliwa" PRICE 0',
                 'BOOKING hairdressing/haircut PROVIDER "Gdańsk/Oliwa"\n'):
        assert rejects(from_dsl, line), line
    assert {code for case in CASES for code in case["questions"]} == set(QUESTIONS), "a question without a case"
    print("booking fields: ok")


def test_booking():
    main()


if __name__ == "__main__":
    main()
