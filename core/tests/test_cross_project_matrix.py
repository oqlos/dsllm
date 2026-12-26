#!/usr/bin/env python3
"""Open the same documents with the readers of DSLLM and SVGDoc Studio (DS-02).

Set SVGDOC_ZIP to SVGDoc-Workspace-0.25.0.zip to compare its examples too.
"""

from __future__ import annotations

import base64
import gzip
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "core"))

from dsllm import svgstore29 as store  # noqa: E402
from dsllm.cross_project_matrix import CASES, PROJECTS, STUDIO_CORE, build_matrix  # noqa: E402

PROFILE = {
    "title": "Neutralny przykład", "category": "Test", "tags": ["test"], "modules": ["files", "notes", "form"],
    "fields": ["Materiał"], "columns": [], "tasks": [], "protection": "public",
}
STATE = {**store.initial(), "fields": ["aluminium"], "notes": "Zażółć gęślą jaźń"}


def document(change=None, files=None) -> bytes:
    raw = store.assemble(PROFILE, STATE, files or {}, uid="ds-02", date="2026-12-26T00:00:00.000Z", active=False)
    if change is None:
        return raw
    start = raw.index(store.OPEN) + len(store.OPEN)
    end = raw.index(store.CLOSE, start)
    model = json.loads(gzip.decompress(base64.b64decode(raw[start:end].removeprefix(b"SDPUBLIC1."))))
    change(model)
    return raw[:start] + b"SDPUBLIC1." + base64.b64encode(gzip.compress(json.dumps(model).encode(), mtime=0)) + raw[end:]


def documents() -> dict[str, bytes]:
    valid = document()
    metadata = re.search(rb'<metadata id="svgdoc-collection">.*?</metadata>', valid, re.S).group()
    return {
        "valid": valid,
        "valid-with-attachment": document(files={"wymiary.txt": b"80 mm", "zdjęcie.bin": bytes(range(256))}),
        "wrong-file-digest": document(lambda m: m["files"][1]["versions"][0].update(sha256="0" * 64)),
        "unknown-schema": document(lambda m: m.update(schema="svgdoc.collection/2")),
        "signed-collection": document(lambda m: m.update(signatures=[{}])),
        "two-versions": document(lambda m: m["files"][0]["versions"].append(m["files"][0]["versions"][0])),
        "title-mismatch": document(lambda m: m.update(title="Inny")),
        "missing-state": document(lambda m: m["files"].pop(1)),
        "two-collections": valid.replace(metadata, metadata * 2),
        "extra-model-field": document(lambda m: m.update(note="x")),
        "short-id": document(lambda m: m.update(id="abc")),
        "repeated-id": document(lambda m: m["files"][1].update(id=m["files"][0]["id"])),
        "broken-xml": valid.replace(b"</title>", b"</title><g>"),
        "doctype": valid.replace(b"<title>", b"<!DOCTYPE svg><title>", 1),
    }


def read_dsllm(raw: bytes) -> dict | None:
    try:
        policy, state, files = store.unpack(raw)
    except ValueError:
        return None
    return {"policy": policy, "state": state, "files": {name: store.sha(data) for name, data in files.items()}}


def read_svgdoc(raws: list[bytes]) -> list[dict | None]:
    with tempfile.TemporaryDirectory() as directory:
        paths = [Path(directory) / f"{index}.svg" for index in range(len(raws))]
        for path, raw in zip(paths, raws):
            path.write_bytes(raw)
        command = ["node", str(ROOT / "core/tests/svgdoc_reader.cjs"), str(ROOT / STUDIO_CORE), *map(str, paths)]
        done = subprocess.run(command, check=True, capture_output=True, text=True, timeout=120)
    answers = [json.loads(line) for line in done.stdout.splitlines()]
    assert len(answers) == len(raws)
    return [answer.get("document") for answer in answers]


def compare(raws: dict[str, bytes]) -> dict[str, dict[str, bool]]:
    result = {}
    for (name, raw), theirs in zip(raws.items(), read_svgdoc(list(raws.values()))):
        ours = read_dsllm(raw)
        assert None in (ours, theirs) or ours == theirs, f"{name}: the readers see different content"
        result[name] = {"dsllm": ours is not None, "svgdoc": theirs is not None}
    return result


def compare_archive(path: Path) -> int:
    with zipfile.ZipFile(path) as archive:
        core = archive.read("svgdoc/studio/src/core.js")
        assert hashlib.sha256(core).hexdigest() == PROJECTS["svgdoc/studio"]["reader_sha256"], "another SVGDoc reader"
        names = [name for name in archive.namelist() if name.startswith("svgdoc/studio/examples/") and name.endswith(".svgdoc.svg")]
        answers = compare({name: archive.read(name) for name in names})
    assert names and all(answer == {"dsllm": True, "svgdoc": True} for answer in answers.values())
    return len(names)


def main() -> None:
    assert hashlib.sha256((ROOT / STUDIO_CORE).read_bytes()).hexdigest() == PROJECTS["svgdoc/studio"]["reader_sha256"]
    observed = compare(documents())
    assert observed == CASES, {name: answer for name, answer in observed.items() if CASES.get(name) != answer}
    matrix = build_matrix()
    assert matrix["blind_branch_merge_allowed"] is False
    assert "heyasa/ecosystem-hi" not in matrix["shared_format"]["projects"]
    archive = os.environ.get("SVGDOC_ZIP")
    examples = f"{compare_archive(Path(archive))} SVGDoc examples equal" if archive else "SVGDoc examples not compared (SVGDOC_ZIP is not set)"
    print(f"PASS DS-02: {len(observed)} documents, {len(matrix['differences'])} known differences; {examples}")


if __name__ == "__main__":
    main()
