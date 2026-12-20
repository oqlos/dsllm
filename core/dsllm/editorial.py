"""Editorial mapping is release-controlled. Tenant prose cannot change a clause reference."""

from __future__ import annotations

import hashlib
import json
import os
import re
from difflib import SequenceMatcher
from pathlib import Path

from .catalog import STEPS

INDEX_SHA256 = "8f1438e199de4e5f535e0c7c9d302f769eb5fe00655e55990533bdd680fb6c25"

# The review covers the deployment and partner templates, plus a separate demo for buyers.
LINKS = {
    "wdrozenia": {
        "referral": ("partner", (1, 2)),
        "quote": ("deployment", (1, 2)),
        "contract": ("deployment", (1, 3)),
        "invoice": ("deployment", (2,)),
        "payment": ("deployment", (2,)),
        "settlement": ("partner", (3, 4, 5)),
    },
    "application": {
        "scope": ("deployment", (1,)),
        "profile": ("deployment", (1, 3)),
        "integration": ("deployment", (3,)),
        "build": ("deployment", (1,)),
        "release": ("deployment", (3,)),
    },
    "szybkawycena": {
        "idea": ("pilot", (1,)),
        "project": ("pilot", (2,)),
        "quote": ("pilot", (3,)),
        "order": ("pilot", (4,)),
        "receipt": ("pilot", (5,)),
    },
}
NOTES = {
    (
        "wdrozenia",
        "invoice",
    ): "Wzór określa termin płatności. Stan KSeF odczytaj z potwierdzenia systemu fakturowego.",
    (
        "wdrozenia",
        "contract",
    ): "Sprawdź odrębnie umocowanie osoby podpisującej i sposób podpisu.",
    (
        "application",
        "build",
    ): "Formaty plików i sposób dystrybucji uzgodnij w załączniku.",
}


def templates():
    raw = Path(__file__).with_name("risks28.json").read_bytes()
    if hashlib.sha256(raw).hexdigest() != INDEX_SHA256:
        raise ValueError("Niezatwierdzony indeks ryzyka.")
    return json.loads(raw)


INDEX = templates()


def verify_source(kind, spec):
    if "source" not in spec:
        return "demonstration"
    override = os.getenv(
        "P0_SALES_POLICY" if kind == "partner" else "W26_CONTRACT_POLICY"
    )
    source = (
        Path(override)
        if override
        else Path(__file__).resolve().parents[3] / spec["source"]
    )
    try:
        if not override and not source.exists():
            return "packaged"
        if (
            source.stat().st_size <= 262144
            and hashlib.sha256(source.read_bytes()).hexdigest()
            == spec["template_sha256"]
        ):
            return "verified"
    except OSError:
        pass
    return "stale"


def edits(before, after):
    a = before.split()
    b = after.split()
    return [
        {"old": " ".join(a[i:j]), "new": " ".join(b[k:l])}
        for tag, i, j, k, l in SequenceMatcher(None, a, b, autojunk=False).get_opcodes()
        if tag != "equal"
    ]


def select(platform, question, rows, matched):
    """Resolve unambiguous numbered questions without inventing sections."""
    number = re.search(r"(?:§|paragraf\w*|punkt\w*|pkt\.?)\s*(\d{1,4})\b", question)
    partner = bool(re.search("partner|prowiz|zwrot|korekt|polecen", question))
    if number:
        n = int(number.group(1))
        kind = (
            "pilot"
            if platform == "szybkawycena"
            else "partner"
            if platform == "wdrozenia" and partner
            else "deployment"
        )
        # No implicit cross-contract fallback.
        linked = [
            s
            for s in rows
            if s["id"] in LINKS[platform]
            and LINKS[platform][s["id"]][0] == kind
            and n in LINKS[platform][s["id"]][1]
        ]
        return linked, (kind, n)
    if platform == "wdrozenia" and partner:
        if re.search("zwrot|korekt", question):
            return [s for s in rows if s["id"] == "settlement"], ("partner", 4)
        if "prowiz" in question:
            return [s for s in rows if s["id"] == "settlement"], None
        if not matched or re.search(r"umow\w* partner", question):
            return [s for s in rows if s["id"] in ("referral", "settlement")], None
    return matched or rows, None


def compare(profile, step, selection=None):
    platform = profile["platform"]
    identifier = step["id"]
    source = LINKS[platform].get(identifier)
    revision = profile.get("revision") or "szkic"
    item = {"step": identifier, "risk": step["risk"], "revision": revision}
    if not source:
        return [
            {
                **item,
                "status": "unmapped",
                "point": "steps." + identifier,
                "version": str(revision),
                "citation": f"DSL · steps.{identifier} · wersja {revision}",
                "note": "Brak przypisanego punktu wzoru. Wymagana weryfikacja redakcyjna.",
            }
        ]
    kind, numbers = source
    spec = INDEX[kind]
    state = verify_source(kind, spec)
    baseline = next(s[-1] for s in STEPS[platform] if s[0] == identifier)
    result = []
    for number in numbers:
        if selection and selection != (kind, number):
            continue
        clause = spec["clauses"][number - 1]
        point = "§ " + str(number)
        citation = (
            f"{spec['name']} · {point} {clause['title']} · wersja {spec['version']}"
        )
        result.append(
            {
                **item,
                "template": kind,
                "version": spec["version"],
                "point": point,
                "template_sha256": spec["template_sha256"],
                "source_status": state,
                "citation": citation,
                "template_risk": clause["risk"],
                "clause": clause["text"],
                "status": "stale"
                if state == "stale"
                else "changed"
                if baseline != step["risk"]
                else "baseline",
                "baseline": baseline,
                "profile_edits": edits(baseline, step["risk"]),
                "template_edits": edits(clause["risk"], step["risk"]),
                "note": NOTES.get((platform, identifier), ""),
            }
        )
    return result


def describe(item, details):
    status = item["status"]
    if status == "unmapped":
        return item["citation"] + ". " + item["note"]
    if status == "stale":
        return (
            item["citation"]
            + ". Wersja archiwalna. Zmiana wzoru wymaga ponownego porównania."
        )
    line = item["citation"] + "."
    if details:
        line += " Ryzyko we wzorze. " + item["template_risk"]
    if status == "changed":
        line += " Opis DSL zmieniono po przeglądzie. Porównaj go z treścią wzoru."
    return line
