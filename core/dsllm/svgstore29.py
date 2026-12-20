"""SVGDoc Studio v2 codec with the shared DSLLM 33 offline reader.
No browser code from an input file is ever served. The server never extracts paths.
"""

from __future__ import annotations

import base64, binascii, gzip, hashlib, json, os, re, secrets, tempfile, unicodedata, zlib
from datetime import datetime, timezone
from functools import lru_cache
from html import escape
from pathlib import Path
from xml.parsers import expat

MIB = 1024**2
PUBLIC = 12 * MIB
OFFLINE_FILES = 64 * MIB
OFFLINE_INFLATED = 96 * MIB
OFFLINE_ENVELOPE = 98_000_000
RAW = 160 * MIB
OPEN = b'<metadata id="svgdoc-collection">'
CLOSE = b"</metadata>"
SCHEMA = "svgdoc.collection/1"
HEAD = [
    "DOCUMENT SVGDOC",
    "VERSION 2",
    "LANGUAGE PL",
    "MODE STRICT",
    'PURPOSE "Przenośny dokument SVGDoc"',
    'POLICY "svgdoc.studio/v1"',
    "PROFILE ARTIFACT",
]
TAIL = [
    "END",
    "RULE BUILD TYPE REQUIRED",
    "WHEN INPUT.VALID = 1",
    'DO ALLOW "assemble"',
]
KEYS = "title category tags modules fields columns tasks protection".split()
CONTROL = re.compile(r"[\x00-\x1f\x7f-\x9f\u2028-\u202e\u2066-\u2069\ud800-\udfff]")
BAD = re.compile(r'[\\/:*?"<>|]')
DEVICE = re.compile(r"(?i)^(con|nul|prn|aux|com\d|lpt\d)(\.|$)")
MANIFEST = "dsllm.project.json"


def require(ok, msg="Nieprawidłowy dokument SVGDoc."):
    if not ok:
        raise ValueError(msg)


def stamp():
    return (
        datetime.now(timezone.utc)
        .isoformat(timespec="milliseconds")
        .replace("+00:00", "Z")
    )


def sha(data):
    return hashlib.sha256(data).hexdigest()


def b64(data):
    return base64.b64encode(data).decode("ascii")


def un64(value):
    require(type(value) is str)
    try:
        return base64.b64decode(value, validate=True)
    except (ValueError, binascii.Error):
        raise ValueError("Uszkodzony zapis Base64.") from None


def js(data):
    return json.dumps(
        data, ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ).encode()


def parse_json(raw):
    def pairs(items):
        result = dict(items)
        require(len(items) == len(result), "Powtórzony klucz w pliku.")
        return result

    try:
        return json.loads(
            raw, object_pairs_hook=pairs, parse_constant=lambda _: require(False)
        )
    except (UnicodeError, RecursionError, ValueError, TypeError):
        raise ValueError("Nieprawidłowy JSON w SVGDoc.") from None


def validtext(s, n):
    return (
        type(s) is str
        and 0 < len(s) <= n
        and s == s.strip()
        and not CONTROL.search(s)
        and len(s.encode("utf-16-le")) <= 2 * n
    )


def name_ok(s):
    return (
        validtext(s, 128)
        and not BAD.search(s)
        and not DEVICE.match(s)
        and not s.endswith(".")
    )


def clean(s, fallback="Projekt"):
    value = BAD.sub("-", CONTROL.sub(" ", str(s))).strip()[:100].rstrip(" .")
    return value if name_ok(value) else fallback


def initial():
    return dict(fields=[], rows=[], notes="", tasks=[], timeline=[], chat=[])


def policy(p):
    require(type(p) is dict and set(p) == set(KEYS))
    return (
        "\n".join(
            HEAD + ["  " + k.upper() + " = " + js(p[k]).decode() for k in KEYS] + TAIL
        )
        + "\n"
    ).encode()


def read_policy(raw):
    require(len(raw) < 16384)
    lines = [x.strip() for x in raw.decode().strip().replace("\r\n", "\n").split("\n")]
    require(
        len(lines) == len(HEAD) + len(KEYS) + len(TAIL)
        and lines[: len(HEAD)] == HEAD
        and lines[-len(TAIL) :] == TAIL,
        "Otwórz dokument w profilu SVGDoc Studio wersji 2.",
    )
    result = {}
    for k, line in zip(KEYS, lines[len(HEAD) :]):
        prefix = k.upper() + " = "
        require(line.startswith(prefix))
        result[k] = parse_json(line[len(prefix) :])
    return result


def validate(p, s, files, public=True, *, distribution=False):
    require(not distribution or public is True)
    require(
        type(p) is dict
        and set(p) == set(KEYS)
        and name_ok(p["title"])
        and validtext(p["category"], 36)
        and p["protection"] == "public",
        "Sprawdź tytuł i profil dokumentu.",
    )
    for key, limit, width in [
        ("tags", 8, 28),
        ("modules", 7, 20),
        ("fields", 16, 64),
        ("columns", 10, 44),
        ("tasks", 24, 128),
    ]:
        a = p[key]
        require(
            type(a) is list
            and len(a) <= limit
            and all(validtext(v, width) for v in a)
            and len({v.lower() for v in a}) == len(a)
        )
    mods = set(p["modules"])
    require(
        mods
        and p["tags"]
        and mods <= {"form", "checklist", "table", "files", "notes", "timeline", "chat"}
    )
    require(type(s) is dict and set(s) == set(initial()) and len(js(s)) <= 524288)
    for k, mod in [("fields", "form"), ("columns", "table"), ("tasks", "checklist")]:
        require(bool(p[k]) == (mod in mods))

    def txt(x):
        return type(x) is str and len(x.encode("utf-16-le")) <= 24000

    require(
        type(s["fields"]) is list
        and len(s["fields"]) == len(p["fields"])
        and all(txt(v) for v in s["fields"])
    )
    require(
        type(s["tasks"]) is list
        and len(s["tasks"]) == len(p["tasks"])
        and all(type(t) is bool for t in s["tasks"])
    )
    require(txt(s["notes"]) and (not s["notes"] or "notes" in mods))
    for k, mod, n in [
        ("rows", "table", len(p["columns"])),
        ("timeline", "timeline", 3),
        ("chat", "chat", 3),
    ]:
        a = s[k]
        require(
            type(a) is list
            and (not a or mod in mods)
            and len(a) <= 300
            and all(
                type(r) is list and len(r) == n and all(txt(v) for v in r) for r in a
            )
        )
    require(type(files) is dict and (not files or "files" in mods))
    names = {"svgdoc.policy", "svgdoc-state.json"}
    for key, value in files.items():
        require(
            name_ok(key) and type(value) is bytes,
            "Nieprawidłowa nazwa lub zawartość pliku.",
        )
        name = unicodedata.normalize("NFC", key).lower()
        require(name not in names, "Nazwy załączników muszą być różne.")
        names.add(name)
    require(
        len(files) <= (32 if public else 514)
        and sum(map(len, files.values())) <= (
            OFFLINE_FILES if distribution else PUBLIC if public else RAW
        ),
        "Przekroczono limit rozmiaru lub liczby załączników SVGDoc.",
    )


def token_from_svg(raw, public, stored=False, *, distribution=False):
    require(not distribution or (public is True and not stored))
    require(
        isinstance(raw, bytes)
        and 0 < len(raw) < (OFFLINE_ENVELOPE if distribution else 28000000 if public else 240 * MIB)
        and raw.startswith(b"<svg")
        and raw.count(OPEN) == 1
    )
    if public:
        # Validate structure, including namespace, without retaining XML or resolving entities.
        parser = expat.ParserCreate("UTF-8", " ")
        seen = depth = nodes = 0

        def start(name, attrs):
            nonlocal depth, seen, nodes
            if depth == 0:
                require(name == "http://www.w3.org/2000/svg svg")
            if attrs.get("id") == "svgdoc-collection":
                require(depth == 1 and name == "http://www.w3.org/2000/svg metadata")
                seen += 1
            nodes += 1
            depth += 1
            require(depth <= 128 and nodes < 120000)

        def end(_):
            nonlocal depth
            depth -= 1

        parser.StartElementHandler = start
        parser.EndElementHandler = end
        parser.StartDoctypeDeclHandler = lambda *_: require(False)
        parser.EntityDeclHandler = lambda *_: require(False)
        parser.ExternalEntityRefHandler = lambda *_: 0
        try:
            parser.Parse(raw, True)
        except expat.ExpatError:
            raise ValueError("Uszkodzony XML dokumentu.") from None
        require(seen == 1)
    start = raw.index(OPEN) + len(OPEN)
    j = raw.find(CLOSE, start)
    require(j > start and raw.rstrip().endswith(b"</svg>"))
    tok = raw[start:j]
    if stored:
        require(tok.startswith(b"SDC1."))
        return tok
    require(
        not tok.startswith(b"SDC1."),
        "Plik jest chroniony hasłem. Użyj lokalnego SVGDoc Studio.",
    )
    require(tok.startswith(b"SDPUBLIC1."))
    return tok


def unpack(raw, *, public=True, stored=None, distribution=False):
    """Read inputs as data only. Ignore and discard any untrusted outer script or reader."""
    try:
        tok = token_from_svg(raw, public, stored is not None, distribution=distribution)
        if stored:
            from .secure30 import unlock

            compressed = unlock(tok, stored)
        else:
            compressed = un64(tok[10:].decode("ascii"))
        obj = zlib.decompressobj(wbits=31)
        limit = OFFLINE_INFLATED if distribution else (20 if public else 220) * MIB
        expanded = obj.decompress(compressed, limit + 1)
        require(
            obj.eof
            and not obj.unused_data
            and not obj.unconsumed_tail
            and len(expanded) <= limit,
            "Uszkodzona lub zbyt duża kolekcja.",
        )
        col = parse_json(expanded)
        require(
            type(col) is dict
            and set(col) == {"schema", "id", "title", "signatures", "files"}
            and col["schema"] == SCHEMA
            and col["signatures"] == []
            and re.fullmatch("[a-f0-9]{32}", col["id"])
        )
        entries = col["files"]
        require(type(entries) is list and 2 <= len(entries) <= (34 if public else 516))
        names = {}
        ids = set()
        for item in entries:
            require(
                set(item) == {"name", "id", "versions"}
                and re.fullmatch("[a-f0-9]{32}", item["id"])
                and item["id"] not in ids
                and item["name"] not in names
                and len(item["versions"]) == 1
            )
            ids.add(item["id"])
            v = item["versions"][0]
            require(
                set(v) == {"data", "date", "sha256"}
                and type(v["date"]) is str
                and len(v["date"]) <= 40
            )
            data = un64(v["data"])
            require(sha(data) == v["sha256"], "Niezgodna suma pliku SVGDoc.")
            names[item["name"]] = data
        require(list(names)[:2] == ["svgdoc.policy", "svgdoc-state.json"])
        p = read_policy(names.pop("svgdoc.policy"))
        s = parse_json(names.pop("svgdoc-state.json"))
        require(p["title"] == col["title"])
        if stored:
            require(p["protection"] == "sealed")
            p["protection"] = "public"
        validate(p, s, names, public, distribution=distribution)
        return p, s, names
    except (
        KeyError,
        TypeError,
        IndexError,
        RecursionError,
        UnicodeError,
        zlib.error,
        OverflowError,
        AttributeError,
    ):
        raise ValueError("Nie można odczytać danych SVGDoc.") from None


@lru_cache(maxsize=2)
def reader(*, distribution=False):
    root = Path(__file__).resolve().parents[2] / "interaction" / "svgdoc33"
    name = "distribution.b64" if distribution else "reader.b64"
    return (root / name).read_bytes(), (root / "bootstrap.svgpart").read_bytes()


def cover_jpeg(title, category, summary, image):
    """Public, publisher-selected screenshot. Never guess artwork from a private file."""
    require(
        type(image) is bytes and 4 < len(image) <= MIB
        and image.startswith(b"\xff\xd8\xff") and image.endswith(b"\xff\xd9"),
        "Okładka wymaga obrazu JPEG do 1 MiB.",
    )
    return f"""<svg width="100%" height="100%" viewBox="0 0 960 510">
<rect width="960" height="510" rx="28" fill="#103f35"/>
<g font-family="system-ui,sans-serif" fill="#def5ea">
<text x="44" y="80" font-size="17">SVGDoc   /   {escape(category[:26])}</text>
<text x="44" y="183" font-size="27" font-weight="700" fill="#fff">{escape(title[:25])}</text>
<text x="44" y="244" font-size="18">{escape(summary[:37])}</text>
<path d="M44 382H430" stroke="#688d82"/>
<text x="44" y="427" font-size="18" font-weight="600">Pobierz plik i otwórz go</text>
<text x="44" y="453" font-size="18" font-weight="600">w przeglądarce.</text>
</g>
<image x="466" y="45" width="452" height="420" href="data:image/jpeg;base64,{b64(image)}"/>
</svg>""".encode()


def thumbnail(title, category, summary):
    return f"""<svg width="100%" height="100%" viewBox="0 0 640 360">
<rect width="640" height="360" rx="28" fill="#103f35"/>
<path fill="#8fe8bd" d="M42 54l28-16 28 16-28 16zM42 59l26 15v31L42 90zM73 74l25-15v31l-25 15z"/>
<g font-family="system-ui,sans-serif"><text x="118" y="80" fill="#b9f4d0" font-weight="600" font-size="21">SVGDoc   /   {escape(category[:25])}</text>
<text x="42" y="182" font-size="30" fill="#fff" font-weight="700">{escape(title[:29])}</text>
<text x="42" y="232" font-size="19" fill="#cfeae2">{escape(summary[:49])}</text>
<path d="M42 274h553" stroke="#548678"/><text x="42" y="319" fill="#b9f4d0" font-size="16">Otwórz w przeglądarce lub w SVGDoc Studio</text></g></svg>""".encode()


def assemble(
    p, s, files, *, uid="", active=True, public=True, summary="", date=None, stored=None,
    distribution=False, preview_jpeg=None
):
    require(not distribution or (public is True and active is True and stored is None))
    require(preview_jpeg is None or (public is True and stored is None))
    validate(p, s, files, public, distribution=distribution)
    docid = sha(str(uid).encode())[:32] if uid else secrets.token_hex(16)
    now = date or stamp()
    protected = dict(p, protection="sealed") if stored else p
    items = {"svgdoc.policy": policy(protected), "svgdoc-state.json": js(s), **files}
    entries = [
        dict(
            id=sha((docid + ":" + name).encode())[:32],
            name=name,
            versions=[dict(date=now, sha256=sha(value), data=b64(value))],
        )
        for name, value in items.items()
    ]
    raw = js(
        dict(schema=SCHEMA, id=docid, title=p["title"], files=entries, signatures=[])
    )
    require(len(raw) <= (OFFLINE_INFLATED if distribution else (20 if public else 220) * MIB))
    del entries
    compressed = gzip.compress(raw, compresslevel=2, mtime=0)
    del raw
    if stored:
        from .secure30 import lock

        require(not active)
        tok = lock(compressed, stored)
        title = "Dokument chroniony"
    else:
        tok = b"SDPUBLIC1." + base64.b64encode(compressed)
        title = p["title"]
    prefix = (
        b'<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" role="application"><title>'
        + escape(title).encode()
        + b"</title>"
        + OPEN
        + tok
        + CLOSE
    )
    if stored:
        return (
            prefix
            + thumbnail(title, "SVGDoc", "Zaszyfrowany dokument serwera")
            + b"</svg>"
        )
    summary = clean(summary, f"{len(files)} plików w dokumencie")
    art = (
        cover_jpeg(title, p["category"], summary, preview_jpeg)
        if preview_jpeg is not None else thumbnail(title, p["category"], summary)
    )
    if not active:
        return prefix + art + b"</svg>"
    require(public)
    r, tail = reader(distribution=True) if distribution else reader()
    checks = dict(
        schema="svgdoc.test/v1",
        rev=1,
        parent=None,
        hash=sha(tok),
        use=p["tags"],
        checks=["integrity", "manifest", "render", "overflow"],
    )
    result = (
        prefix
        + b'<metadata id="svgdoc-test">'
        + base64.b64encode(js(checks))
        + b'</metadata><metadata id="reader">'
        + r
        + CLOSE
        + art
        + tail
    )
    require(len(result) < (OFFLINE_ENVELOPE - 1024 if distribution else 28000000))
    return result


def encode(
    data,
    files=None,
    *,
    title="Projekt",
    kind="project",
    revision=1,
    uid="",
    preview="",
    active=None,
    form=None,
    stored=None,
):
    require(
        type(data) is dict
        and isinstance(kind, str)
        and type(revision) is int
        and revision >= 0
    )
    files = {} if files is None else files
    require(type(files) is dict and len(files) <= 512)
    names = {}
    bindings = {}
    for i, (name, content) in enumerate(files.items(), 1):
        require(
            type(name) is str
            and 0 < len(name) <= 1024
            and all(s not in ("", ".", "..") for s in name.split("/"))
            and "\\" not in name
            and not CONTROL.search(name)
        )
        dest = (
            name
            if name_ok(name)
            and name.lower() not in ("svgdoc.policy", "svgdoc-state.json", MANIFEST)
            else f"plik-{i:03d}-{clean(name.split('/')[-1])}"
        )
        if dest.lower() in {v.lower() for v in names}:
            dest = f"{sha(name.encode())[:18]}-{clean(name)}"
        names[dest] = content
        bindings[dest] = name
    manifest = dict(
        schema="dsllm.project/29",
        kind=kind,
        revision=revision,
        uid=uid,
        files=bindings,
        data=data,
    )
    names = {MANIFEST: js(manifest), **names}
    p = dict(
        title=clean(title),
        category="DSLLM",
        tags=["projekt", "dsllm"],
        modules=["files", "notes", "timeline"],
        fields=[],
        columns=[],
        tasks=[],
        protection="public",
    )
    s = initial()
    if form:
        p["modules"].insert(0, "form")
        p["fields"] = list(form)
        s["fields"] = list(form.values())
    s["notes"] = clean(preview, "") if preview else ""
    public = len(names) <= 32 and sum(map(len, names.values())) <= PUBLIC
    if active is None:
        active = public and kind in ("studio-release", "download", "project-export")
    return assemble(
        p,
        s,
        names,
        uid=uid,
        public=public,
        active=active,
        summary=f"Wersja {revision} · Pliki {len(files)}",
        stored=stored,
    )


def decode(raw, *, kind=None):
    locked = None
    if (
        kind in ("studio-private", "studio-native", "project-history")
        and OPEN + b"SDC1." in raw
    ):
        locked = kind
    _, _, files = unpack(raw, public=False, stored=locked)
    m = parse_json(files.pop(MANIFEST, b""))
    require(
        type(m) is dict
        and m.get("schema") == "dsllm.project/29"
        and (kind is None or m.get("kind") == kind)
        and type(m.get("data")) is dict
    )
    mapping = m.get("files")
    require(
        type(mapping) is dict
        and set(mapping) == set(files)
        and all(
            type(k) is str
            and 0 < len(k) <= 1024
            and "\\" not in k
            and all(n not in ("", ".", "..") for n in k.split("/"))
            and not CONTROL.search(k)
            for k in mapping.values()
        )
        and len(set(mapping.values())) == len(mapping)
    )
    return m["data"], {mapping[k]: v for k, v in files.items()}


def atomic(path, raw):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    require(not path.is_symlink() and not path.parent.is_symlink())
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".pending-", suffix=".svg")
    try:
        with os.fdopen(fd, "wb") as stream:
            stream.write(raw)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(tmp, path)
        if os.name == "posix":
            d = os.open(path.parent, os.O_RDONLY)
            try:
                os.fsync(d)
            finally:
                os.close(d)
    finally:
        Path(tmp).unlink(missing_ok=True)


def save(path, data, files=None, **kw):
    if kw.get("kind") in ("studio-private", "studio-native", "project-history"):
        from .secure30 import enabled

        if enabled():
            kw["stored"] = kw["kind"]
    atomic(path, encode(data, files, **kw))


def load(path, *, kind=None):
    p = Path(path)
    require(not p.is_symlink() and p.stat().st_size <= 240 * MIB)
    raw = p.read_bytes()
    if kind in ("studio-private", "studio-native", "project-history"):
        from .secure30 import enabled

        if enabled():
            require(OPEN + b"SDC1." in raw, "Wymagana migracja prywatnego projektu.")
    return decode(raw, kind=kind)
