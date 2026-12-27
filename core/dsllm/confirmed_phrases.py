"""Phrases that people confirmed, kept as candidates for reviewed examples.

A phrase enters only with an answer in which a person chose an operation. A decision
of a model has no such answer. Nothing here changes a manifest or the ranking: a
person reviews `candidates` and puts the good ones into the manifest of the project.
"""

from __future__ import annotations

import json
import unicodedata
from collections import Counter
from collections.abc import Iterable, Mapping
from pathlib import Path
from typing import Any

SCHEMA = "oqlos.dsllm.confirmed-phrase/v1"
PERSON = {"id", "number", "text"}
MAX_LENGTH = 200


def plain(text: str) -> str:
    return " ".join(unicodedata.normalize("NFC", text).casefold().split())


def confirmed(question: Mapping[str, Any], answer: Mapping[str, Any], request: str, person: str,
              context: Mapping[str, str] | None = None) -> dict[str, Any]:
    """One record. `person` is a pseudonym that lets the review count different people."""
    offered = {option["id"] for option in question["options"]}
    if answer.get("kind") != "choice" or answer.get("way") not in PERSON or answer.get("choice_id") not in offered:
        raise ValueError("only an offered operation that a person chose can be remembered")
    if answer["registry_sha256"] != question["registry_sha256"]:
        raise ValueError("the answer belongs to another registry revision")
    if not plain(request) or len(request) > MAX_LENGTH or not person:
        raise ValueError(f"a record needs a person and a request of 1 to {MAX_LENGTH} characters")
    return {"schema": SCHEMA, "operation": answer["choice_id"], "phrase": plain(request), "language": question["language"],
            "registry_sha256": question["registry_sha256"], "context": dict(sorted((context or {}).items())), "person": person}


def append(path: Path, record: Mapping[str, Any]) -> None:
    with open(path, "a", encoding="utf-8") as stream:
        stream.write(json.dumps(record, ensure_ascii=False, sort_keys=True) + "\n")


def read(path: Path) -> list[dict[str, Any]]:
    with open(path, encoding="utf-8") as stream:
        return [json.loads(line) for line in stream if line.strip()]


def candidates(records: Iterable[Mapping[str, Any]], registry_sha256: str, operations: Iterable[str],
               people: int = 2) -> dict[str, list[dict[str, Any]]]:
    """Sort phrases for the review: `ready`, `waiting` for more people, or in `conflict`.

    Records of another registry revision or of a removed operation are `stale`. The same words
    in another context are another phrase.
    """
    known, groups, stale = set(operations), {}, []
    for r in records:
        if r["registry_sha256"] != registry_sha256 or r["operation"] not in known:
            stale.append(dict(r))
            continue
        key = (r["phrase"], r["language"], json.dumps(r["context"], sort_keys=True))
        groups.setdefault(key, {}).setdefault(r["operation"], set()).add(r["person"])
    result: dict[str, list[dict[str, Any]]] = {"ready": [], "waiting": [], "conflict": [], "stale": stale}
    for (phrase, language, context), chosen in sorted(groups.items()):
        votes = Counter({operation: len(who) for operation, who in chosen.items()})
        item = {"phrase": phrase, "language": language, "context": json.loads(context), "people": dict(sorted(votes.items()))}
        state = "conflict" if len(votes) > 1 else "ready" if max(votes.values()) >= people else "waiting"
        result[state].append(item)
    return result
