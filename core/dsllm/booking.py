"""Read the service, visit mode and area from a Polish booking request (Booking Bridge FBB-05).

The reader knows a closed vocabulary. What it does not find, finds twice or finds next to
a negation stays empty and becomes a question. It never fills in a price or a time: the
intake contract of Fabless (FBB-01) reads the time from the same message, and prices come
only from a provider. `fields` has the names that contract takes.

The result quotes only words from the vocabulary, so a street, a name or a symptom in the
message does not travel further. A message about a danger to life gets the category
`emergency` and one answer with the number 112. The words for it are a closed list too, so
some such messages will be missed. Nothing here authorises a search, a message or a booking.
"""

from __future__ import annotations

import re
from collections.abc import Iterable, Mapping
from typing import Any

SCHEMA = "oqlos.dsllm.booking-fields/v1"
UNSUPPORTED = "unsupported"
EMERGENCY = "emergency"
MODES = ("HOME", "PROVIDER")

# (category, service, pattern). `None` as service: the trade is known, the service is not.
SERVICES: tuple[tuple[str, str | None, str], ...] = (
    ("hairdressing", "beard_trim", r"(?:strzyzeni\w+|trymowani\w+|przycieci\w+|przyciac|ostrzyc|ogolic)\s+brod\w+|barber\w*"),
    ("hairdressing", "haircut", r"strzyzeni\w+|ostrzyc|(?:sciac|obciac|podciac|sciecie|obciecie|podciecie)\s+(?:wlos\w+|grzywk\w+|koncowk\w+)"),
    ("hairdressing", "hair_coloring", r"farbowani\w+(?:\s+wlosow)?|koloryzacj\w+|balejaz\w*|(?:ufarbowac|farbowac)\s+wlosy"),
    ("hairdressing", "hair_styling", r"modelowani\w+(?:\s+wlosow)?|upieci\w+(?:\s+wlosow)?"),
    ("hairdressing", None, r"fryzjer\w*"),
    ("crafts", "furniture_repair", r"(?:napraw\w+|naprawic)\s+(?:szaf\w+|mebl\w+|krzes\w+|stol\w*|lozk\w+|komod\w+)"),
    ("crafts", "furniture_assembly", r"(?:skreceni\w+|skrecic|zlozeni\w+|zlozyc|montaz\w*)\s+(?:szaf\w+|mebl\w+|krzes\w+|stol\w*|lozk\w+|komod\w+)"),
    ("crafts", "plumbing", r"hydraulik\w*|(?:napraw\w+|naprawic|wymian\w+|wymienic)\s+(?:kran\w*|bateri\w+|syfon\w*)|cieknie\s+kran|kran\s+cieknie"),
    ("crafts", "electrical", r"elektryk\w*|(?:napraw\w+|naprawic|wymian\w+|wymienic|montaz\w*)\s+(?:gniazd\w+|lamp\w*|kontakt\w*)"),
    ("crafts", "painting", r"(?:malowani\w+|pomalowac|pomalowani\w+)\s+(?:scian\w*|pokoj\w*|mieszkan\w*|sufit\w*)"),
    ("crafts", None, r"zlot\w+\s+racz\w+|fachow\w+|rzemiesln\w+"),
)
# The same verb for another trade, and health services until FBB-17..24 are qualified.
_OTHER = re.compile(
    r"\b(?:(?:strzyzeni\w+|ostrzyc)\s+(?:\w+\s+)?(?:ps[aiu]\w*|kot\w*|trawnik\w*|zywoplot\w*|owc\w+|owiec)"
    r"|malowani\w+\s+paznokc\w+|manicure|pedicure|masaz\w*"
    r"|stomatolog\w*|dentyst\w*|psycholog\w*|psychiatr\w*|\w*terapeut\w*|\w*terapi\w*|seksuolog\w*"
    r"|lekar\w+|ginekolog\w*|dermatolog\w*|recept[aeyę]\b|e-recept\w+"
    # Every other "-log" and "-lożka" is a specialist too, and none of them is a hairdresser or a craftsman.
    r"|\w{2,}olo(?:g|ga|gu|gowi|giem|dzy|gow|gom|gami|gach|zka|zki|zke|zko|zce|zek)"
    r"|pediatr\w*|geriatr\w*|ortoped\w*|okulist\w*|optometryst\w*|internist\w*|chirurg\w*"
    r"|dietety\w+|rehabilita\w+|logoped\w*|polozn(?:a|ej|e|ych)|pielegniar\w+|doktor\w*|plomb\w+\s+w\s+zeb\w+|przeswietleni\w+|usg|ekg|rtg|tomografi\w+"
    r"|szczepi\w+|(?:badani\w+|pobrani\w+)\s+(?:krwi|moczu|wzroku|sluchu|piersi|lekarsk\w+))\b"
)
# Words of illness. They decide only when no supported service was named: a person with
# psoriasis may still book a haircut, and "ściany w szpitalu" are still a painting job.
_HEALTH = re.compile(
    r"\b(?:lek(?:u|i|ow|ami)?|tablet\w+|antybiotyk\w*|zastrzyk\w*|kroplowk\w+|bol(?:i|a|u|e|em)?|objaw\w*|goraczk\w+"
    r"|chor(?:y|a|ego|ej|oba|obe|oby|uje)|leczeni\w+|depresj\w+|nerwic\w+|nadcisnieni\w+|cukrzyc\w+|astm\w+|alergi\w+"
    r"|luszczyc\w+|wysypk\w+|zlam(?:ani\w+|al\w*)\s+(?:nog\w+|rek\w+|palec|palca|zebr\w+|kosc\w*)|skrecon\w+\s+kostk\w+|zatruci\w+|atak\w*\s+paniki|ciaz\w+|kasz(?:el|le|lu|lem)|zdrowotn\w+|medyczn\w+"
    r"|szpital\w*|przychodni\w*|klinik\w*|gabine\w+)\b"
)
# A life may be at risk. A missed one is worse than a false one, so a negation is not read here.
_EMERGENCY = re.compile(
    r"\b(?:samoboj\w+|(?:zabi\w+|skrzywdz\w+|okalecz\w+)\s+(?:sie|siebie)|(?:sie|siebie)\s+(?:zabi\w+|skrzywdz\w+|okalecz\w+)"
    r"|(?:odebrac|odbiore|odbieram)\s+sobie\s+zycie|skonczyc\s+ze\s+soba|nie\s+chce\s+(?:mi\s+sie\s+)?(?:juz\s+)?zyc|chce\s+umrzec"
    r"|zawal(?:u|em|owi)?(?!\s+(?:prac\w*|robot\w*|zlecen\w*))|udar(?:u|em|owi)?|krwotok\w*|przedawkowa\w+"
    r"|nie\s+(?:moge\s+|moze\s+)?oddych\w+|zlapac\s+(?:oddech\w*|tchu)|(?:dusze|dusi)\s+sie|(?:traci|stracil)\w*\s+przytomnosc|nieprzytomn\w+|zemdl\w+|(?:dlawi|zadlawi|zakrztusi|krztusi)\w*\s+sie|sie\s+(?:dlawi|zadlawi|zakrztusi|krztusi)\w*|pocie\w+\s+sie"
    r"|klat\w+\s+piersiow\w+|bol\w*\s+(?:\w+\s+)?w\s+klatce|za\s+duzo\s+(?:lekow|tablet\w+)|(?:za|przed)wczesny\s+porod|rodze|porazi\w+\s+(?:\w+\s+)?prad(?:em)?|prad\s+(?:\w+\s+)?porazi\w+|(?:duzo|utrat\w+)\s+krwi|karetk\w+|pogotowi\w+(?!\s+(?:hydraul|elektr|gaz|slus|zamk|techn|dekar|komput)\w*)|umiera(?:m|ja)?(?!\s+z\s+(?:nudow|ciekawosci)))\b"
)
_AUDIENCE = {"women": r"damsk\w+", "men": r"mesk\w+", "children": r"dzieciec\w+"}
_MODE = {
    "HOME": (
        r"u\s+mnie(?!\s+(?:pasuje|dobrze|ok|moze|jest\s+ok|w\s+(?:salonie|lokalu|pracy)))|u\s+klient(?:a|ki)|z\s+dojazdem"
        r"|(?:dojazd\w*|przyjazd\w*|przyjecha\w+|przyjedz\w+|przyjsc|przyjdzie\w*)\s+do\s+mnie"
        r"|(?<!jestem\s)(?<!bede\s)w\s+(?:moim\s+)?(?:domu|mieszkaniu)|wizyt\w+\s+domow\w+|mobiln\w+"
    ),
    "PROVIDER": (
        r"w\s+salonie|w\s+lokalu|w\s+zakladzie|u\s+fryzjera|u\s+was|u\s+panstwa|w\s+warsztacie"
        r"|(?:przyjade|przyjde|dojade|podjade)|moge\s+(?:sam\w?\s+)?(?:przyjechac|przyjsc|dojechac|podjechac)"
    ),
}
# city -> (name, pattern) of the city and its districts. Callers may pass places from a registry.
PLACES: Mapping[str, tuple[str, Mapping[str, str]]] = {
    "Gdańsk": (r"gdansk(?:a|u|iem)?", {
        "Wrzeszcz": r"wrzeszcz(?:a|u|em)?", "Oliwa": r"oliw(?:a|ie|y|e)", "Przymorze": r"przymorz(?:e|a|u)",
        "Zaspa": r"zasp(?:a|ie|y|e)", "Orunia": r"oruni(?:a|i|e)?", "Brzeźno": r"brzezn(?:o|a|ie)",
        "Jelitkowo": r"jelitkow(?:o|a|ie)", "Osowa": r"osow(?:a|ie|ej|y|e)", "Śródmieście": r"srodmiesci(?:e|a|u)",
    }),
    "Gdynia": (r"gdyni(?:a|e)?", {
        "Orłowo": r"orlow(?:o|a|ie)", "Redłowo": r"redlow(?:o|a|ie)", "Chylonia": r"chyloni(?:a|i|e)?",
        "Witomino": r"witomin(?:o|a|ie)", "Śródmieście": r"srodmiesci(?:e|a|u)",
    }),
    "Sopot": (r"sopo(?:t|tu|cie|tem)", {}),
}
QUESTIONS = {
    # Also the net under the word lists: a message they miss gets this answer.
    "SERVICE_MISSING": "Jakiej usługi potrzebujesz? Umawiamy fryzjera i drobne naprawy. Nie pisz tu o zdrowiu. "
                       "W nagłym zagrożeniu dzwoń pod 112.",
    "SERVICE_AMBIGUOUS": "Podaj jedną usługę, którą mam umówić.",
    "EMERGENCY": "Tutaj nie wezwiesz pomocy. Jeśli zagrożone jest życie lub zdrowie, zadzwoń teraz pod numer 112.",
    "CATEGORY_UNSUPPORTED": "Tej usługi jeszcze nie obsługujemy. Jakiej innej usługi szukasz?",
    "LOCATION_MODE_MISSING": "Wizyta u Ciebie czy w lokalu usługodawcy?",
    "LOCATION_MODE_AMBIGUOUS": "Wizyta u Ciebie czy w lokalu usługodawcy? Podaj jedno.",
    "AREA_MISSING": "W jakim mieście i dzielnicy?",
    "AREA_AMBIGUOUS": "Podaj jedno miasto i jedną dzielnicę.",
}
# Just before a hit: "nie w salonie", "bez farbowania", "nie wiem jeszcze, czy Oliwa".
_NEGATED = re.compile(r"\b(?:(?:nie|bez|zamiast|oprocz|poza)\s+(?:\w+\s+)?|(?:nie\s+wiem|nie\s+jestem\s+pew\w+|chyba|byc\s+moze)\b[^.;]*)$")
_ANIMAL = re.compile(r"\b(?:pies|ps[au]|psem|pies(?:ek|ka)|kot|kota|kotem)\b")
_PRICE = re.compile(r"\d\s*(?:zl|pln|zlot\w+)\b|\b(?:cen[aeyę]|koszt\w*|budzet\w*|ile\s+(?:to\s+)?kosztuje)\b")
_FOLD = str.maketrans("ąćęłńóśźżĄĆĘŁŃÓŚŹŻ", "acelnoszzacelnoszz")


def fold(text: str) -> str:
    """Lower case without Polish diacritics. Every character keeps its position."""
    return "".join(c.lower() if len(c.lower()) == 1 else c for c in text.translate(_FOLD))


def _find(pattern: str, text: str) -> list[re.Match[str]]:
    return list(re.finditer(rf"\b(?:{pattern})(?!\w)", text))


def _negated(text: str, hit: re.Match[str]) -> bool:
    return bool(_NEGATED.search(text[: hit.start()]))


def _service(text: str, services: Iterable[tuple[str, str | None, str]]) -> tuple[str | None, str | None, str | None, list]:
    """category, service, question code and the hits that support the answer."""
    if _EMERGENCY.search(text):
        return EMERGENCY, None, "EMERGENCY", []
    if _OTHER.search(text):
        return UNSUPPORTED, None, "CATEGORY_UNSUPPORTED", []
    hits: list[tuple[str, str | None, re.Match[str]]] = []
    for category, service, pattern in services:
        for hit in _find(pattern, text):
            # "strzyżenie brody" is one service, so a hit inside an earlier one does not count.
            if not any(hit.start() < old.end() and old.start() < hit.end() for _, _, old in hits):
                hits.append((category, service, hit))
    if not hits and _HEALTH.search(text):
        return UNSUPPORTED, None, "CATEGORY_UNSUPPORTED", []
    categories = {category for category, _, _ in hits}
    named = {service for _, service, _ in hits if service}
    category = categories.pop() if len(categories) == 1 else None
    if "haircut" in named and _ANIMAL.search(text):
        return category, None, "SERVICE_AMBIGUOUS", []  # "pies potrzebuje strzyżenia"
    if any(_negated(text, hit) for _, _, hit in hits) or len(named) > 1 or (hits and category is None):
        return category, None, "SERVICE_AMBIGUOUS", []
    if not named:
        return category, None, "SERVICE_MISSING", [("category", hit) for _, _, hit in hits]
    return category, named.pop(), None, [("service", hit) for _, service, hit in hits if service]


def _mode(text: str) -> tuple[str | None, str | None, list]:
    hits = {mode: _find(pattern, text) for mode, pattern in _MODE.items()}
    found = [mode for mode in MODES if hits[mode]]
    if not found:
        return None, "LOCATION_MODE_MISSING", []
    if len(found) > 1 or any(_negated(text, hit) for hit in hits[found[0]]):
        return None, "LOCATION_MODE_AMBIGUOUS", []
    return found[0], None, [("location_mode", hit) for hit in hits[found[0]]]


def _area(text: str, places: Mapping[str, tuple[str, Mapping[str, str]]]) -> tuple[dict | None, bool, str | None, list]:
    """area, whether the city follows from the district, question code and hits."""
    cities = {city: _find(pattern, text) for city, (pattern, _) in places.items()}
    districts = {(city, name): _find(pattern, text) for city, (_, names) in places.items() for name, pattern in names.items()}
    named = [city for city, hits in cities.items() if hits]
    inside = [key for key, hits in districts.items() if hits]
    hits = [hit for group in (*cities.values(), *districts.values()) for hit in group]
    if not hits:
        return None, False, "AREA_MISSING", []
    if len(named) == 1:
        # Two cities may have a district of this name; the city that was said decides.
        same_name = {name for city, name in inside if city == named[0]}
        inside = [key for key in inside if key[0] == named[0] or key[1] not in same_name]
    if len(named) > 1 or len(inside) > 1 or (named and inside and inside[0][0] != named[0]):
        return None, False, "AREA_AMBIGUOUS", []
    if any(_negated(text, hit) for hit in hits):
        return None, False, "AREA_AMBIGUOUS", []
    city = named[0] if named else inside[0][0]
    support = [("city", hit) for hit in cities[city]]
    support += [("district", hit) for key in inside for hit in districts[key]]
    return {"city": city, "district": inside[0][1] if inside else None}, not named, None, support


def read_booking(text: str, services: Iterable[tuple[str, str | None, str]] = SERVICES,
                 places: Mapping[str, tuple[str, Mapping[str, str]]] = PLACES) -> dict[str, Any]:
    """Typed fields and the questions for everything that was not clear."""
    plain = fold(text)
    category, service, service_question, evidence = _service(plain, services)
    mode, mode_question, mode_hits = _mode(plain)
    area, inferred, area_question, area_hits = _area(plain, places)
    if mode == "HOME" and area and not area["district"]:
        area_question = "AREA_MISSING"
    codes = [service_question, mode_question, area_question]
    if category in (UNSUPPORTED, EMERGENCY):
        codes = [service_question]  # no point in asking where
    if category == EMERGENCY:
        mode, area, inferred, mode_hits, area_hits = None, None, False, [], []
    audience = [name for name, pattern in _AUDIENCE.items() if _find(pattern, plain)]
    return {
        "schema": SCHEMA,
        "fields": {"category": category, "service": service, "location_mode": mode, "area": area},
        "details": {"audience": audience[0] if service and len(audience) == 1 else None},
        "city_inferred_from_district": inferred,
        "price_mentioned": bool(_PRICE.search(plain)),
        "evidence": [{"field": field, "text": text[hit.start():hit.end()], "start": hit.start()}
                     for field, hit in (*evidence, *mode_hits, *area_hits)],
        "questions": [{"code": code, "text": QUESTIONS[code]} for code in codes if code],
        "authorises_execution": False,
    }


def to_dsl(result: Mapping[str, Any]) -> str:
    """One line for a complete result, for example
    `BOOKING hairdressing/haircut HOME "Gdańsk/Wrzeszcz"`."""
    fields = result["fields"]
    if result["questions"] or not all(fields.values()):
        raise ValueError("an incomplete request has questions, not a DSL line")
    area = fields["area"]
    place = "/".join(filter(None, (area["city"], area["district"])))
    return f'BOOKING {fields["category"]}/{fields["service"]} {fields["location_mode"]} "{place}"'


def from_dsl(line: str, services: Iterable[tuple[str, str | None, str]] = SERVICES,
             places: Mapping[str, tuple[str, Mapping[str, str]]] = PLACES) -> dict[str, Any]:
    """Fields of a DSL line. Every name must be in the vocabulary."""
    found = re.fullmatch(r'BOOKING ([a-z_]+)/([a-z_]+) (HOME|PROVIDER) "([^"/]+)(?:/([^"/]+))?"', line)
    if not found:
        raise ValueError("not a BOOKING line")
    category, service, mode, city, district = found.groups()
    if (category, service) not in {(c, s) for c, s, _ in services}:
        raise ValueError("unknown service")
    if city not in places or (district is not None and district not in places[city][1]):
        raise ValueError("unknown area")
    if mode == "HOME" and district is None:
        raise ValueError("a home visit needs a district")
    return {"category": category, "service": service, "location_mode": mode, "area": {"city": city, "district": district}}
