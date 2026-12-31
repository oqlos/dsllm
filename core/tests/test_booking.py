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
    assert len(CASES) == len({case["text"] for case in CASES}) == 42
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

    # Health services and symptoms get one neutral answer (gate G33 found 24 of 37 missed).
    for who in ("kardiologa", "pediatry", "urologa", "neurologa", "okulisty", "laryngologa", "ortopedy", "dietetyka",
                "fizjoterapeuty", "logopedy", "endokrynologa", "onkologa", "internisty", "gastrologa", "chirurga",
                "kardiolożki", "położnej", "lekarza rodzinnego", "psychologa"):
        assert codes(read_booking(f"szukam {who} w Gdańsku jutro po 15")) == ["CATEGORY_UNSUPPORTED"], who
    for text in ("mam depresję, potrzebuję pomocy jutro po 15, Wrzeszcz", "potrzebuję leku na nadciśnienie, Gdańsk",
                 "badanie krwi, Oliwa", "rehabilitacja kolana u mnie, Zaspa", "USG jutro rano Gdynia", "boli mnie ząb",
                 "złamałem nogę", "zatrucie grzybami", "psychoterapia online", "wizyta u doktora"):
        assert codes(read_booking(text)) == ["CATEGORY_UNSUPPORTED"], text

    # A danger to life ends the booking questions, also next to a supported service.
    for text in ("myślę o samobójstwie", "zawał, proszę o pomoc", "chcę się zabić", "nie chcę już żyć, Oliwa",
                 "tata nie oddycha", "boli mnie w klatce piersiowej", "mąż stracił przytomność", "potrzebna karetka",
                 "fryzjer u mnie, Wrzeszcz, chyba mam udar", "naprawa gniazdka, poraził mnie prąd",
                 "naprawa lampy, prąd mnie poraził", "kobieta zemdlała", "chcę umrzeć", "nie mogę złapać oddechu",
                 "zadzwońcie po pogotowie", "dziecko się dławi", "ból w klatce", "wzięłam za dużo tabletek", "pocięłam się"):
        alarm = read_booking(text)
        assert codes(alarm) == ["EMERGENCY"] and "112" in alarm["questions"][0]["text"], text
        assert alarm["fields"] == dict.fromkeys(FIELDS) | {"category": "emergency"} and alarm["evidence"] == [], text

    # A word the lists miss still gets the number and a request not to write about health.
    missed = read_booking("coś mi jest, pomóżcie")
    assert codes(missed)[0] == "SERVICE_MISSING"
    assert "112" in missed["questions"][0]["text"] and "Nie pisz tu o zdrowiu" in missed["questions"][0]["text"]

    # Ordinary orders that only look like illness or danger.
    for text, service in (("strzyżenie u mnie, Wrzeszcz, mam łuszczycę", "haircut"),
                          ("malowanie ścian w szpitalu, Oliwa", "painting"),
                          ("hydraulik, mam zawał pracy, Zaspa", "plumbing"),
                          ("montaż szafy, stara się zawaliła, Oliwa", "furniture_assembly"),
                          ("malowanie ścian farbą ekologiczną, Oliwa", "painting"),
                          ("strzyżenie u mnie, Wrzeszcz, umieram z ciekawości", "haircut"),
                          ("złamała się szafa, naprawa szafy, Oliwa", "furniture_repair"),
                          ("strzyżenie dla chorej babci u mnie, Oliwa", "haircut"),
                          ("pogotowie hydrauliczne, cieknie kran, Oliwa", "plumbing")):
        assert read_booking(text)["fields"]["service"] == service, text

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
