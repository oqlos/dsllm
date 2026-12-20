"""Opaque E2EE SVGDoc. No plaintext/key recovery in the relay or the backup job."""

import hashlib, hmac, json, re
from cryptography.exceptions import InvalidSignature, UnsupportedAlgorithm
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa, ed25519
from . import svgstore29 as sv, secure30

ID = r"[a-f0-9]{32}"
DIGEST = r"[a-f0-9]{64}"
ZERO = "0" * 64
MAX_TOKEN = 24_000_000
MAX_DOC = MAX_TOKEN + 500_000
OPEN = b'<metadata id="dsllm-e2ee">'
PREFIX = b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><title>SVGDoc E2EE</title>'
END = (
    sv.thumbnail("Prywatny projekt", "SVGDoc E2EE", "Otworz w portalu swoim kluczem")
    + b"</svg>"
)


def need(ok):
    if not ok:
        raise ValueError("Odrzucono nieprawidłową kopertę E2EE.")


def exact(d, fields):
    need(type(d) is dict and set(d) == set(fields.split()))


def canonical(d):
    return json.dumps(d, sort_keys=True, allow_nan=False, separators=(",", ":")).encode(
        "ascii"
    )


def fingerprint(key):
    return sv.sha(canonical(key))


def binary(value, n):
    need(type(value) is str and len(value) == 4 * ((n + 2) // 3))
    raw = sv.un64(value)
    need(len(raw) == n and sv.b64(raw) == value)
    return raw


def public(key):
    exact(key, "rsa sign")
    binary(key["sign"], 32)
    raw = binary(key["rsa"], 422)
    try:
        pk = serialization.load_der_public_key(raw)
    except UnsupportedAlgorithm:
        raise ValueError() from None
    need(
        isinstance(pk, rsa.RSAPublicKey)
        and pk.key_size == 3072
        and pk.public_numbers().e == 65537
    )
    need(
        pk.public_bytes(
            serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo
        )
        == raw
    )
    return fingerprint(key)


def check_signature(key, signature, kind, message):
    verifier = ed25519.Ed25519PublicKey.from_public_bytes(binary(key["sign"], 32))
    try:
        verifier.verify(
            binary(signature, 64),
            ("dsllm." + kind + "/31\n").encode() + canonical(message),
        )
    except InvalidSignature:
        raise ValueError("Odrzucono podpis.") from None


def validate(frame):
    exact(frame, "acl seal revision previous author token boxes sig")
    acl = frame["acl"]
    exact(acl, "id epoch members")
    need(type(acl["id"]) is str and re.fullmatch(ID, acl["id"]))
    need(
        type(acl["epoch"]) is int
        and type(frame["revision"]) is int
        and 1 <= acl["epoch"] <= frame["revision"] < 2**32
    )
    need(type(frame["previous"]) is str and re.fullmatch(DIGEST, frame["previous"]))
    need(type(frame["author"]) is str and re.fullmatch(DIGEST, frame["author"]))
    members = acl["members"]
    need(type(members) is list and 1 <= len(members) <= 12)
    people = {}
    rsa_seen = set()
    signs = set()
    for i, member in enumerate(members):
        exact(member, "key role")
        k = member["key"]
        who = public(k)
        need(member["role"] in (("read", "edit") if i else ("owner",)))
        need(k["rsa"] not in rsa_seen and k["sign"] not in signs)
        people[who] = member
        rsa_seen.add(k["rsa"])
        signs.add(k["sign"])
    need(type(frame["boxes"]) is dict and frame["boxes"].keys() == people.keys())
    for box in frame["boxes"].values():
        binary(box, 384)
    check_signature(members[0]["key"], frame["seal"], "acl", acl)
    signer = people.get(frame["author"])
    need(signer and signer["role"] in ("edit", "owner"))
    token = frame["token"]
    need(
        type(token) is str
        and 65 < len(token) <= MAX_TOKEN
        and token.startswith("SDC1.")
    )
    raw = sv.un64(token[5:])
    need(len(raw) > 44 and sv.b64(raw) == token[5:])
    signed = {k: v for k, v in frame.items() if k not in ("sig", "token")}
    signed["hash"] = sv.sha(token.encode("ascii"))
    check_signature(signer["key"], frame["sig"], "frame", signed)
    return people


def record_tag(meta):
    # This additional MAC authenticates account bindings and pending invitations on disk.
    key = hmac.digest(
        secure30.key("project", "master"), b"dsllm.private.storage/31", "sha256"
    )
    return hmac.digest(key, canonical(meta), "sha256").hex()


def encode(doc):
    head = dict(doc, frame={k: v for k, v in doc["frame"].items() if k != "token"})
    meta = sv.b64(canonical(dict(head, tag=record_tag(head)))).encode()
    need(len(meta) < 490000)
    return (
        PREFIX
        + sv.OPEN
        + doc["frame"]["token"].encode("ascii")
        + sv.CLOSE
        + OPEN
        + meta
        + sv.CLOSE
        + END
    )


def decode(raw, project):
    need(
        0 < len(raw) < MAX_DOC
        and raw.startswith(PREFIX + sv.OPEN)
        and raw.endswith(sv.CLOSE + END)
    )
    token, sep, meta = raw[len(PREFIX + sv.OPEN) : -len(sv.CLOSE + END)].partition(
        sv.CLOSE + OPEN
    )
    need(sep and len(meta) < 490000)
    doc = sv.parse_json(sv.un64(meta.decode("ascii")))
    exact(doc, "tag frame accounts invites frozen")
    tag = doc.pop("tag")
    need(type(tag) is str and hmac.compare_digest(record_tag(doc), tag))
    doc["frame"]["token"] = token.decode("ascii")
    people = validate(doc["frame"])
    need(project == doc["frame"]["acl"]["id"] and set(doc["accounts"]) == set(people))
    need(len(set(doc["accounts"].values())) == len(people))
    need(all(re.fullmatch(DIGEST, a) for a in doc["accounts"].values()))
    need(type(doc["invites"]) is list and type(doc["frozen"]) is bool)
    return doc


def cold_restore(path):
    doc = decode(path.read_bytes(), path.name.split(".")[0])
    # A restore never re-enables earlier grants. Only the owner can rotate and clear old peers.
    if doc["invites"] or (len(doc["accounts"]) > 1 and not doc["frozen"]):
        doc["invites"] = []
        doc["frozen"] = len(doc["accounts"]) > 1
        sv.atomic(path, encode(doc))
