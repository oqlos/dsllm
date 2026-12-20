"""SVGDoc Studio 0.18: SDC1 storage, Ed25519 signatures for portable files."""

import hashlib, os, re, secrets
from functools import lru_cache
from pathlib import Path
from cryptography.exceptions import InvalidSignature, InvalidTag
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey,
)
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from . import svgstore29 as sv

TAGS = {
    "project-history": "project",
    "studio-private": "studio",
    "studio-native": "studio",
}
AAD = b"SVGDoc/collection/v1"
MARK = b'<metadata id="dsllm-signature">'
END = b"</metadata></svg>"
SCHEMA = "dsllm.signature/1"


def enabled():
    return os.environ.get("DSLLM_SVGDOC_SECURE") == "1"


def key(service, purpose):
    sv.require(service in ("project", "studio") and purpose in ("master", "sign"))
    file = Path(os.environ.get("DSLLM_SECRETS_DIR", "/run/secrets")) / (
        service + "_" + purpose
    )
    sv.require(
        not file.is_symlink() and file.is_file() and file.stat().st_size <= 66,
        "Brak klucza SVGDoc.",
    )
    raw = file.read_bytes().strip()
    sv.require(re.fullmatch(rb"[0-9a-f]{64}", raw), "Nieprawidłowy klucz SVGDoc.")
    return raw


def signer(service):
    return Ed25519PrivateKey.from_private_bytes(
        bytes.fromhex(key(service, "sign").decode())
    )


def public_bytes(private):
    return private.public_key().public_bytes(
        serialization.Encoding.Raw, serialization.PublicFormat.Raw
    )


def issuer(service):
    raw = public_bytes(signer(service))
    return dict(publicKey=sv.b64(raw), fingerprint=sv.sha(raw))


def sign(raw, service):
    if not enabled():
        return raw
    sv.require(raw.endswith(b"</svg>") and MARK not in raw)
    private = signer(service)
    meta = dict(
        schema=SCHEMA,
        publicKey=sv.b64(public_bytes(private)),
        signature=sv.b64(private.sign(raw)),
    )
    return raw[:-6] + MARK + sv.b64(sv.js(meta)).encode() + END


def verify(raw, expected=None, required=False):
    """Check integrity; caller chooses the external trust anchor. Never trust a role from a file."""
    if MARK not in raw:
        sv.require(
            not required and expected is None and b"dsllm-signature" not in raw,
            "Wymagany podpis SVGDoc.",
        )
        return raw, None
    sv.require(
        raw.count(MARK) == 1 and raw.endswith(END), "Nieprawidłowa koperta podpisu."
    )
    body, token = raw[: -len(END)].rsplit(MARK, 1)
    sv.require(len(token) < 1024)
    meta = sv.parse_json(sv.un64(token.decode("ascii")))
    sv.require(
        type(meta) is dict
        and set(meta) == {"schema", "publicKey", "signature"}
        and meta["schema"] == SCHEMA
    )
    public = sv.un64(meta["publicKey"])
    signature = sv.un64(meta["signature"])
    sv.require(
        len(public) == 32
        and len(signature) == 64
        and (expected is None or expected == meta["publicKey"]),
        "Nieznany klucz podpisu.",
    )
    unsigned = body + b"</svg>"
    try:
        Ed25519PublicKey.from_public_bytes(public).verify(signature, unsigned)
    except InvalidSignature:
        raise ValueError("Dokument zmienił się po podpisaniu.") from None
    return unsigned, sv.sha(public)


@lru_cache(maxsize=32)
def derive(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password, salt, 600000, 32)


def lock(compressed, kind):
    service = TAGS[kind]
    # The per-volume salt is derived from a random 256-bit deployment secret.
    # This permits a cached key for a busy process. Every record has a fresh nonce.
    password = key(service, "master")
    salt = hashlib.sha256(b"dsllm/volume/30/" + service.encode() + password).digest()[
        :16
    ]
    iv = secrets.token_bytes(12)
    sealed = AESGCM(derive(password, salt)).encrypt(iv, compressed, AAD)
    return b"SDC1." + sv.b64(salt + iv + sealed).encode()


def unlock(token, kind):
    sv.require(kind in TAGS and token.startswith(b"SDC1."))
    data = sv.un64(token[5:].decode("ascii"))
    sv.require(len(data) > 44)
    password = key(TAGS[kind], "master")
    try:
        return AESGCM(derive(password, data[:16])).decrypt(data[16:28], data[28:], AAD)
    except InvalidTag:
        raise ValueError("Klucz lub dane SVGDoc są nieprawidłowe.") from None
