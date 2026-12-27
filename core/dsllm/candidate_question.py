"""Ask a person to choose between at most three operations or none of them.

The question does not know any project: the caller gives ids and labels from its
registry. A person can answer by click, by number, or with typed or spoken words.
An answer that is not clear is never guessed. A choice says what the person means.
Permissions, policies and approval stay with the executor.
"""

from __future__ import annotations

import re
import unicodedata
from collections.abc import Mapping, Sequence
from typing import Any

SCHEMA = "oqlos.dsllm.candidate-question/v1"
MAX_OPTIONS = 3
TEXT = {
    "pl": ("Co mam zrobić?", "Żadna z powyższych"),
    "en": ("What should I do?", "None of the above"),
    "de": ("Was soll ich tun?", "Keine davon"),
}
# Ordinals win over numerals, so "the second one" is 2.
ORDINALS = (
    r"pierwsz(a|y|e|ą|ej|ego)|first|erste[rns]?|1st",
    r"drug(a|i|ie|ą|iej|iego)|second|zweite[rns]?|2nd",
    r"trzeci(a|e|ą|ej|ego)?|third|dritte[rns]?|3rd",
)
NUMERALS = (r"1|jeden|jedynk[aęi]|one|eins", r"2|dwa|dwójk[aęi]|two|zwei", r"3|trzy|trójk[aęi]|three|drei")
LAST = r"ostatni(a|e|ą|ej)?|last|letzte[rns]?"
NONE = r"żadn(a|e|ą|ej|ego|y)|zadn(a|e|ej|ego|y)|none|neither|keine?[rsn]?|nic"
REFUSAL = {"nie", "no", "nein", "0", "zero", "null"}
FILLER = set(
    "opcja opcję opcje opcji numer nr wybieram wybierz poproszę proszę to ta ten tę tą z powyższych tych nich ze dwóch trzech"
    " option number choose pick take please the i a an of above these them that one"
    " nummer ich nehme wähle bitte die der das den davon von diesen".split())


def _words(text: str) -> list[str]:
    return re.findall(r"\w+", unicodedata.normalize("NFC", text).casefold())


def make_question(options: Sequence[Mapping[str, str]], registry_sha256: str, language: str = "pl") -> dict[str, Any]:
    """`options` are {"id", "label"} in the order of the ranking."""
    if language not in TEXT:
        raise ValueError(f"no question text for language {language!r}")
    if not re.fullmatch(r"[0-9a-f]{64}", registry_sha256):
        raise ValueError("registry_sha256 must be 64 lower-case hex digits")
    if not 1 <= len(options) <= MAX_OPTIONS:
        raise ValueError(f"a question has 1 to {MAX_OPTIONS} options")
    ids, labels = [o["id"] for o in options], [o["label"].strip() for o in options]
    if not all(ids) or not all(labels) or len(set(ids)) != len(ids) or len({x.casefold() for x in labels}) != len(labels):
        raise ValueError("options need different ids and different labels")
    title, none = TEXT[language]
    return {
        "schema": SCHEMA, "language": language, "registry_sha256": registry_sha256, "title": title,
        "options": [{"number": n, "id": i, "label": x} for n, (i, x) in enumerate(zip(ids, labels), 1)],
        "none": {"number": 0, "label": none},
        "authorises_execution": False,
    }


def spoken(question: Mapping[str, Any]) -> str:
    """The same question as text to show in a terminal or to read aloud."""
    lines = [f"{o['number']}. {o['label']}" for o in question["options"]]
    return "\n".join([question["title"], *lines, f"0. {question['none']['label']}"])


def _from_words(question: Mapping[str, Any], text: str) -> int | None:
    """Number of the chosen option, 0 for none, None when the words are not clear."""
    words = _words(text)
    if not words:
        return None
    options = question["options"]
    same = [o["number"] for o in options if _words(o["label"]) == words]
    if len(same) == 1:
        return same[0]
    if words == _words(question["none"]["label"]):
        return 0

    def find(patterns: Sequence[str]) -> set[int]:
        return {n for n, p in enumerate(patterns, 1) for w in words if re.fullmatch(p, w)}

    none = any(re.fullmatch(NONE, w) for w in words)
    chosen = find(ORDINALS) | ({len(options)} if any(re.fullmatch(LAST, w) for w in words) else set())
    known = "|".join((*ORDINALS, *NUMERALS, LAST, NONE))
    if all(w in FILLER or re.fullmatch(known, w) for w in words):
        chosen = chosen or find(NUMERALS)
        if none:
            # "none of these three" is clear, "none, the second" is not.
            return 0 if not find(ORDINALS) else None
        if len(chosen) == 1:
            number = next(iter(chosen))
            return number if number <= len(options) else None
        return None
    if set(words) <= REFUSAL:
        return 0
    asked = set(words) - FILLER
    named = [o["number"] for o in options if asked and asked <= set(_words(o["label"]))]
    return named[0] if len(named) == 1 else None


def read_answer(question: Mapping[str, Any], reply: Mapping[str, Any], registry_sha256: str) -> dict[str, Any]:
    """`reply` has exactly one of "id" (click), "number" or "text" (typed or from speech recognition).

    Returns kind "choice", "none" or "unclear". The text of an unclear reply can be a new
    request: the caller may rank it again instead of repeating the question.
    """
    base = {"schema": SCHEMA, "registry_sha256": question["registry_sha256"], "choice_id": None,
            "authorises_execution": False}
    if registry_sha256 != question["registry_sha256"]:
        return base | {"kind": "unclear", "reason": "stale_registry"}
    if len(reply) != 1 or not set(reply) <= {"id", "number", "text"}:
        raise ValueError('a reply has one of "id", "number", "text"')
    (way, value), = reply.items()
    by_number = {o["number"]: o["id"] for o in question["options"]}
    number: int | None
    if way == "id":
        number = 0 if value is None else next((n for n, i in by_number.items() if i == value), None)
    elif way == "number":
        number = value if type(value) is int else None
    else:
        number = _from_words(question, value)
    if number == 0:
        return base | {"kind": "none", "reason": "person_refused", "way": way}
    if number not in by_number:
        return base | {"kind": "unclear", "reason": "not_an_option", "way": way}
    return base | {"kind": "choice", "choice_id": by_number[number], "reason": "person_chose", "way": way}
