"""Deterministic Polish commands and auditable DSL narration."""

from __future__ import annotations

import re
import unicodedata
from copy import deepcopy

from .editorial import INDEX, compare, describe, select
from .model import ordered


def plain(text):
    return "".join(
        c
        for c in unicodedata.normalize("NFD", text.casefold().replace("ł", "l"))
        if not unicodedata.combining(c)
    )


SYNONYMS = {
    "stats": "statyst",
    "contracts": "umow",
    "links": "link",
    "media": "medi",
    "offers": "ofert",
    "invoices": "faktur",
    "payments": "platn",
    "settlements": "rozlicz",
    "versions": "wersj",
    "deployments": "wdrozen",
    "integrations": "integrac",
    "projects": "projekt",
    "business": "firm",
    "orders": "zamow",
    "idea": "pomys",
    "project": "projekt",
    "quote": "wycen",
    "payment": "platn",
    "invoice": "faktur",
    "contract": "umow",
    "build": "budow",
    "integration": "integrac",
    "release": "wydani",
    "order": "zamow",
    "receipt": "odbior",
    "referral": "polecen",
    "settlement": "rozliczen",
    "scope": "zakres",
}


def matches(t, row):
    keys = [row["id"], plain(row["label"]), SYNONYMS.get(row["id"], "")]
    return any(k and re.search(r"\b" + re.escape(k), t) for k in keys)


def propose(text, profile):
    draft = deepcopy(profile)
    for line in re.split(
        r"[\n;]+|,\s*(?=(?:ukryj|włącz|wyłącz|nazwa|kolor|przenieś|pokaż|zmień|ustaw|priorytet|dodaj api|udostępnij api|usuń api|odbierz|przyznaj|krok |opis ))",
        text,
        flags=re.I,
    ):
        line = line.strip()
        t = plain(line)
        if found := re.match(
            r"(?:dodaj|udostepnij) api ([a-z0-9-]+) (?:jako|dla) ([a-z0-9-]+)$", t
        ):
            draft["api"].append({"id": found[1], "action": found[2]})
            continue
        if found := re.match(r"(?:usun|wylacz) api ([a-z0-9-]+)$", t):
            draft["api"] = [i for i in draft["api"] if i["id"] != found[1]]
            continue
        if re.search(r"\b(kolor|akcent)", t):
            if found := re.search(r"#[a-fA-F0-9]{6}\b", line):
                draft["color"] = found[0].upper()
        if found := re.match(
            r"(?i)(?:(?:ustaw|zmień)\s+)?(?:nazw[ęa]\s+)?(?:zakładki|menu)\s+(.+?)\s+na\s+(.+)",
            line,
        ):
            target_tab = plain(found[1])
            for row in draft["tabs"]:
                if matches(target_tab, row):
                    row["label"] = found[2].strip('„”"')
                    break
            continue
        if found := re.match(
            r"(?i)(?:(?:ustaw|zmień)\s+)?(nazw[ęa]|opis|hasło powitalne|podtytuł)(?:\s+na)?\s*[:=]?\s+(.+)",
            line,
        ):
            draft["name" if plain(found[1]).startswith("nazw") else "tagline"] = found[
                2
            ].strip('„”"')
            continue
        if found := re.search(r"priorytet(?:em)?\s*(?:na|=|:)?\s*([1-5])\b", t):
            for row in draft["steps"]:
                if matches(t, row):
                    row["priority"] = int(found[1])
            continue
        if found := re.match(r"krok ([a-z0-9-]+) (?:zalezy od|po) ([a-z0-9-]+)$", t):
            for row in draft["steps"]:
                if row["id"] == found[1] and found[2] not in row["requires"]:
                    row["requires"].append(found[2])
            continue
        for row in list(draft["tabs"]):
            if not matches(t, row):
                continue
            if re.search(r"\b(ukryj|wylacz|usun)\b", t):
                row["enabled"] = False
            if re.search(r"\b(pokaz|wlacz|przywroc)\b", t):
                row["enabled"] = True
            if "poczatek" in t or "pierwsz" in t:
                draft["tabs"].remove(row)
                draft["tabs"].insert(0, row)
        if found := re.match(
            r"(odbierz|przyznaj)\s+(?:roli\s+)?(partner|business|customer|guest)\s+([a-z0-9.]+)$",
            t,
        ):
            rights = draft["roles"][found[2]]
            if found[1] == "odbierz" and found[3] in rights:
                rights.remove(found[3])
            if found[1] == "przyznaj" and found[3] not in rights:
                rights.append(found[3])
    return draft


def changes(old, new):
    result = []
    for field, label in (("name", "Nazwa"), ("color", "Kolor"), ("tagline", "Opis")):
        if old[field] != new[field]:
            result.append(f"{label} → {new[field]}")
    for field, category in [
        ("tabs", "Zakładka"),
        ("steps", "Etap"),
        ("api", "Operacja"),
    ]:
        prev = {i["id"]: i for i in old[field]}
        cur = {i["id"]: i for i in new[field]}
        if set(prev) == set(cur) and list(prev) != list(cur):
            result.append(f"Zmieniona kolejność w {field}.")
        for k in sorted(set(prev) | set(cur)):
            if cur.get(k) == prev.get(k):
                continue
            item = cur.get(k) or prev[k]
            label = item.get("label", k)
            if k not in cur:
                summary = "usunięcie"
            elif k not in prev:
                summary = "dodano"
            elif field == "tabs":
                summary = "widoczna" if cur[k]["enabled"] else "ukryta"
            elif field == "steps":
                summary = f"priorytet {cur[k]['priority']}, wymaga {', '.join(cur[k]['requires']) or 'brak'}"
            else:
                summary = cur[k]["action"]
            result.append(f"{category} „{label}” → {summary}")
    for role, rights in old["roles"].items():
        diff = set(rights) ^ set(new["roles"][role])
        for cap in sorted(diff):
            result.append(f"{role} {'−' if cap in rights else '+'} {cap}")
    return result


def explain(profile, q=""):
    q = plain(q)
    rows = ordered(profile["steps"])
    labels = {s["id"]: s["label"] for s in rows}
    matched = [
        s for s in rows if matches(q, s) or ("podpis" in q and s["id"] == "contract")
    ]
    focus, selection = select(profile["platform"], q, rows, matched)
    details = bool(selection or matched or "ryzyk" in q or "dokumentac" in q)
    references = []
    if not focus and selection:
        kind, number = selection
        spec = INDEX[kind]
        return {
            "text": f"{spec['name']} · wersja {spec['version']}. Nie znaleziono § {number}.",
            "steps": [],
            "revision": profile.get("revision"),
            "references": [],
        }
    lines = [f"{profile['name']} · {profile['tagline']}"]
    if re.search(r"\b(api|interfejs|uprawnien)", q) and not matched:
        for i in profile.get("api", []):
            if "path" in i:
                lines.append(f"{i['method']} {i['path']} · {i['capability']}")
    if not matched and not selection:
        lines.append(
            "Najpierw wykonaj kroki wymagane. Wśród gotowych etapów pierwszeństwo ma niższa liczba."
        )
    for s in focus:
        deps = [labels[k] for k in s["requires"]]
        relation = (
            "Wymaga " + ", ".join(deps) + "." if deps else "Można zacząć od tego kroku."
        )
        lines.append(f"P{s['priority']} · {s['label']}. {relation} {s['description']}")
        if details:
            lines.append("Do sprawdzenia. " + s["risk"])
        current = compare(profile, s, selection)
        references.extend(current)
        lines.extend(describe(item, details) for item in current)
        if (
            details
            and current
            and current[0]["status"] not in ("stale", "unmapped")
            and current[0]["note"]
        ):
            lines.append(current[0]["note"])
    return {
        "text": "\n".join(lines),
        "steps": focus,
        "revision": profile.get("revision"),
        "references": references,
    }


def assess(steps, done):
    rows = ordered(steps)
    ids = {s["id"] for s in rows}
    if not set(done) <= ids:
        raise ValueError("Nieznany krok.")
    missing = {s["id"]: [r for r in s["requires"] if r not in done] for s in rows}
    if any(missing[k] for k in done):
        raise ValueError("Wykonany krok wymaga domknięcia poprzedników.")
    return {
        "ready": [
            s["id"] for s in rows if s["id"] not in done and not missing[s["id"]]
        ],
        "blocked": {k: v for k, v in missing.items() if v},
        "done": done,
        "simulation": True,
    }
