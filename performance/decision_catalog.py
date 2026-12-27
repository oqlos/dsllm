#!/usr/bin/env python3
"""Collect declared operations and their phrases from local repositories.

Reads JSON manifests from the committed HEAD only. It keeps the source of every
phrase and never uses model answers or logs. The result can contain text of
private repositories: keep it out of Git and publish only its counts and digest.

  python performance/decision_catalog.py --root ~/github --repos repos.txt --out DIR
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PHRASES = ("triggers", "examples", "intents", "utterances", "aliases", "phrases")
SKIP = ("node_modules/", "/vendor/", "package-lock", ".meta.json")
SECRET = re.compile(r"(?i)(password|passwd|secret|token|api[_-]?key)\s*[=:]\s*\S+|-----BEGIN|\b[\w.+-]+@[\w-]+\.\w+")
LIMIT = 3_000_000


def git(repo, *arguments):
    return subprocess.run(["git", "-C", str(repo), *arguments], capture_output=True, timeout=60, check=False).stdout


def phrase(value):
    if isinstance(value, dict):
        value = next((value[k] for k in ("utterance", "query", "text", "nl") if k in value), None)
    if isinstance(value, str) and 3 < len(value) < 160 and "://" not in value and not SECRET.search(value):
        return " ".join(value.split())
    return None


def entries(value):
    if isinstance(value, dict):
        uri = value.get("uri") or value.get("process_uri")
        if isinstance(uri, str) and "://" in uri and "{" not in uri:
            lists = [value[k] for k in PHRASES if isinstance(value.get(k), list)]
            text = next((value[k] for k in ("description", "desc", "summary") if isinstance(value.get(k), str)), "")
            effects = value.get("effects") or value.get("effect") or []
            yield uri, text, effects, [p for p in map(phrase, sum(lists, [])) if p]
        for item in value.values():
            yield from entries(item)
    elif isinstance(value, list):
        for item in value:
            yield from entries(item)


def read(root, name):
    repo, found = root / name, []
    pattern = '"(' + "|".join(PHRASES) + ')"'
    files = git(repo, "grep", "-l", "-E", pattern, "HEAD", "--", "*.json").decode("utf-8", "replace").splitlines()
    revision = git(repo, "rev-parse", "HEAD").decode().strip() if files else ""
    for file in files:
        path = file.removeprefix("HEAD:")
        raw = b"" if any(part in path for part in SKIP) else git(repo, "show", file)
        if not 0 < len(raw) <= LIMIT:
            continue
        try:
            rows = list(entries(json.loads(raw)))
        except (ValueError, RecursionError):
            continue
        source = {"repository": name, "revision": revision, "path": path, "sha256": hashlib.sha256(raw).hexdigest()}
        found += [(*row, source) for row in rows]
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--repos", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    names = [line.strip() for line in args.repos.read_text().splitlines() if line.strip()]
    operations = {}
    with ThreadPoolExecutor(max_workers=6) as pool:
        for rows in pool.map(lambda name: read(args.root, name), names):
            for uri, text, effects, phrases, source in rows:
                item = operations.setdefault(uri, {"id": uri, "description": "", "effects": effects, "phrases": {}, "sources": []})
                item["description"] = max(item["description"], text[:400], key=len)
                item["sources"].append(source) if source not in item["sources"] else None
                for text_ in phrases:
                    item["phrases"].setdefault(text_, source["repository"])
    # The same phrase for two operations teaches nothing.
    owners = {}
    for item in operations.values():
        for text in item["phrases"]:
            owners.setdefault(text.casefold(), set()).add(item["id"])
    shared = {text for text, ids in owners.items() if len(ids) > 1}
    for item in operations.values():
        item["phrases"] = {t: s for t, s in item["phrases"].items() if t.casefold() not in shared}
    rows = sorted(operations.values(), key=lambda item: item["id"])
    raw = json.dumps(rows, ensure_ascii=False, sort_keys=True).encode()
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "operation-catalog.json").write_bytes(raw)
    print(json.dumps({
        "repositories_searched": len(names),
        "repositories_with_operations": len({s["repository"] for r in rows for s in r["sources"]}),
        "operations": len(rows), "operations_with_phrases": sum(bool(r["phrases"]) for r in rows),
        "phrases": sum(len(r["phrases"]) for r in rows), "ambiguous_phrases_dropped": len(shared),
        "phrases_with_polish_letters": sum(bool(re.search("[ąćęłńóśźż]", t.lower())) for r in rows for t in r["phrases"]),
        "phrases_with_german_letters": sum(bool(re.search("[äöüß]", t.lower())) for r in rows for t in r["phrases"]),
        "sha256": hashlib.sha256(raw).hexdigest()}, indent=1))


if __name__ == "__main__":
    main()
