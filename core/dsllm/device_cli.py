"""CLI device authorization. Two independent issuers, credentials and audiences."""

from __future__ import annotations

import re
import sys
import time

import httpx

from .device28 import CLIENT, GRANT

PERSONAUTH = "https://personauth.com"
ENDPOINTS = {
    "device_authorization_endpoint": "/oauth/device",
    "token_endpoint": "/oauth/token",
    "userinfo_endpoint": "/oauth/userinfo",
    "revocation_endpoint": "/oauth/revoke",
}


class DeviceError(ValueError):
    """Only locally defined messages, never response bodies or tokens."""


def require(value):
    if not value:
        raise DeviceError("Dostawca nie potwierdził bezpiecznego logowania urządzenia.")


def system_store():
    # Instantiate a native backend directly. Never let a plugin fall back to a plain file.
    try:
        if sys.platform == "win32":
            from keyring.backends.Windows import WinVaultKeyring as Vault
        elif sys.platform == "darwin":
            from keyring.backends.macOS import Keyring as Vault
        elif sys.platform.startswith("linux"):
            from keyring.backends.SecretService import Keyring as Vault
        else:
            raise OSError
        return Vault()
    except Exception:
        raise DeviceError(
            "Zainstaluj dsllm-core[device] i odblokuj magazyn haseł systemu."
        ) from None


def credentials(vault, op, *args):
    try:
        return getattr(vault, op + "_password")(*args)
    except Exception:
        raise DeviceError("Brak dostępu do magazynu haseł systemu.") from None


def read(response, statuses=(200,)):
    require(
        response.status_code in statuses
        and response.headers.get("content-type", "").split(";")[0].strip()
        == "application/json"
        and len(response.content) <= 262144
    )
    data = response.json()
    require(isinstance(data, dict))
    return data


def seconds(value, maximum):
    require(type(value) is int and 0 < value <= maximum)
    return value


class Device:
    def __init__(self, http, origin, provider_client=None, *, vault=None):
        require(origin.startswith("https://"))
        if provider_client is not None:
            require(
                origin == PERSONAUTH
                and re.fullmatch(r"[A-Za-z0-9._-]{1,128}", provider_client)
            )
        self.http = http
        self.origin = origin
        self.direct = provider_client is not None
        self.client = provider_client or CLIENT
        self.key = (
            "dsllm.device.v1/" + origin,
            ("personauth/" if self.direct else "app/") + self.client,
        )
        self.vault = vault if vault is not None else system_store()

    def discover(self):
        if not self.direct:
            return
        meta = read(self.http.get(self.origin + "/.well-known/openid-configuration"))
        require(meta.get("issuer") == PERSONAUTH)
        for key, path in ENDPOINTS.items():
            require(meta.get(key) == PERSONAUTH + path)
        for key, name in (
            ("grant_types_supported", GRANT),
            ("token_endpoint_auth_methods_supported", "none"),
            ("scopes_supported", "openid"),
            ("scopes_supported", "email"),
        ):
            require(isinstance(meta.get(key), list) and name in meta[key])

    def send(self, operation, **fields):
        data = {"client_id": self.client, **fields}
        if self.direct:
            endpoint = "device" if operation == "start" else operation
            return self.http.post(self.origin + "/oauth/" + endpoint, data=data)
        return self.http.post(
            self.origin + "/auth/device/" + operation,
            json=data,
            headers={"X-DSLLM": "1", "Origin": self.origin},
        )

    def token(self):
        token = credentials(self.vault, "get", *self.key)
        if not token:
            raise DeviceError("Nie ma aktywnego dostępu w magazynie. Uruchom login.")
        self.validate(token)
        return token

    def validate(self, token):
        pattern = (
            r"[a-zA-Z0-9._~+/-]{1,8192}=*" if self.direct else r"dc_[a-zA-Z0-9_-]{64}"
        )
        require(
            isinstance(token, str)
            and len(token) <= 8192
            and re.fullmatch(pattern, token)
        )

    def login(self, *, display=print, sleep=time.sleep, timer=time.monotonic):
        if credentials(self.vault, "get", *self.key):
            raise DeviceError("Najpierw odwołaj poprzedni dostęp przez logout.")
        self.discover()
        start = timer()
        flow = read(
            self.send("start", **({"scope": "openid email"} if self.direct else {}))
        )
        uri = flow.get("verification_uri")
        code = flow.get("user_code")
        device = flow.get("device_code")
        require(
            isinstance(uri, str)
            and (
                re.fullmatch(re.escape(self.origin) + r"/[a-zA-Z0-9_/-]+", uri)
                if self.direct
                else uri == self.origin + "/auth/device"
            )
        )
        require(isinstance(code, str) and re.fullmatch(r"[A-Za-z0-9-]{4,32}", code))
        require(
            isinstance(device, str) and re.fullmatch(r"[\x21-\x7e]{8,2048}", device)
        )
        stop = start + seconds(flow.get("expires_in"), 3600)
        delay = seconds(flow.get("interval", 5), 300)
        display(
            "Otwórz "
            + uri
            + " i potwierdź kod "
            + code
            + " wyłącznie na własnym urządzeniu."
        )
        while timer() + delay < stop:
            sleep(delay)
            if timer() >= stop:
                break
            try:
                response = self.send("token", grant_type=GRANT, device_code=device)
            except httpx.TimeoutException:
                delay *= 2
                continue
            data = read(response, (200, 400))
            error = data.get("error")
            if response.status_code == 400 and error in (
                "authorization_pending",
                "slow_down",
            ):
                if error == "slow_down":
                    delay += 5
                continue
            if error == "access_denied":
                raise DeviceError("Odrzucono dostęp urządzenia.")
            if error == "expired_token":
                break
            require(
                response.status_code == 200
                and "error" not in data
                and str(data.get("token_type")).casefold() == "bearer"
            )
            raw = data.get("access_token")
            self.validate(raw)
            try:
                require("refresh_token" not in data)
                expires = (
                    seconds(data["expires_in"], 31536000)
                    if "expires_in" in data
                    else None
                )
                credentials(self.vault, "set", *self.key, raw)
            except DeviceError:
                self.revoke(raw)
                raise
            return {"origin": self.origin, "connected": True, "expires_in": expires}
        raise DeviceError("Kod wygasł. Uruchom login ponownie.")

    def revoke(self, raw):
        response = self.send(
            "revoke",
            token=raw,
            **({"token_type_hint": "access_token"} if self.direct else {}),
        )
        require(response.status_code in (200, 204))
        if not self.direct:
            require(read(response).get("revoked") is True)

    def logout(self):
        self.discover()
        self.revoke(self.token())
        credentials(self.vault, "delete", *self.key)
        return {"origin": self.origin, "revoked": True}

    def attach(self):
        # The in-memory application session was issued for this origin only.
        require(not self.direct and str(self.http.base_url).rstrip("/") == self.origin)
        self.http.cookies.set(
            "__Host-dsllm27", self.token(), domain=self.http.base_url.host, path="/"
        )

    def provider_me(self):
        require(self.direct)
        self.discover()
        result = read(
            self.http.get(
                PERSONAUTH + ENDPOINTS["userinfo_endpoint"],
                headers={"Authorization": "Bearer " + self.token()},
            )
        )
        sub = result.get("sub")
        require(
            result.get("iss", PERSONAUTH) == PERSONAUTH
            and result.get("aud", self.client) == self.client
            and isinstance(sub, str)
            and re.fullmatch(r"[!-~]{1,255}", sub)
        )
        return {"issuer": PERSONAUTH, "sub": sub}
