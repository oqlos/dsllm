"""Immutable DSLLM terminal. Commands have no route to a system shell."""

from __future__ import annotations

import argparse
import json
import os
import re
import shlex
import ssl
import stat
import sys
from pathlib import Path
from urllib.parse import urlsplit

import httpx

from .catalog import PROJECTS
from .device_cli import PERSONAUTH, Device, DeviceError


def origin(url):
    u = urlsplit(url)
    if (
        u.scheme not in ("https", "http")
        or not u.hostname
        or u.username
        or u.password
        or u.fragment
        or u.query
        or u.path not in ("", "/")
        or not re.fullmatch(r"[a-z0-9.-]+(?::\d{1,5})?", u.netloc)
        or not (u.port is None or u.port > 0)
        or (u.scheme == "http" and u.hostname not in ("localhost", "127.0.0.1"))
    ):
        raise ValueError("Podaj sam adres serwera HTTPS lub lokalnego laboratorium.")
    return u.scheme + "://" + u.netloc


def load_session(base, filename):
    p = Path(filename)
    if (
        p.is_symlink()
        or not p.is_file()
        or (os.name == "posix" and stat.S_IMODE(p.stat().st_mode) & 0o077)
    ):
        raise ValueError("Plik powinien być prywatny. Ustaw tryb 0600.")
    value = json.loads(p.read_bytes())
    if value.get("origin") != base or not re.fullmatch(
        r"[\w.-]{24,512}", value.get("session", "")
    ):
        raise ValueError("Ten dostęp nie jest przypisany do wybranego serwera.")
    name = ("__Host-" if base.startswith("https:") else "") + "dsllm26"
    return {name: value["session"]}


class Shell:
    def __init__(self, client, platform, tenant=None):
        self.client = client
        self.core = "/api/core/" + platform
        self.app = "/api/apps/" + platform
        self.params = {"tenant": tenant} if tenant else {}

    def fetch(self, method, path, body=None, params=None):
        args = {**self.params, **(params or {})} if path.startswith("/api/") else {}
        res = self.client.request(method, path, params=args, json=body)
        if not res.is_success:
            raise ValueError(
                "API odrzuciło operację (HTTP " + str(res.status_code) + ")."
            )
        return res.json()

    def run(self, line):
        if not line:
            raise ValueError("Podaj polecenie.")
        cmd, *args = line
        if cmd == "help":
            return "Użyj show, ask PYTANIE, risk [PYTANIE], api, check [krok ...] lub me. Administrator może użyć config, history, propose OPIS, llm OPIS, publish PLIK WERSJA i rollback CEL WERSJA. Wpisz exit, aby zakończyć."
        if cmd == "me":
            return self.fetch("GET", "/auth/me")
        if cmd == "show":
            return self.fetch("GET", self.app + "/config")
        if cmd == "api":
            return self.fetch("GET", self.app + "/openapi.json")
        if cmd == "risk":
            return self.fetch(
                "GET", self.app + "/explain", params={"q": "ryzyko " + " ".join(args)}
            )
        if cmd == "ask":
            return self.fetch(
                "GET", self.app + "/explain", params={"q": " ".join(args)}
            )["text"]
        if cmd == "check":
            cfg = self.run(["show"])
            route = next((x for x in cfg["api"] if x["action"] == "check"), None)
            if not route or not re.fullmatch(r"[a-z][a-z0-9-]{0,40}", route["id"]):
                raise ValueError("Operacja planowania jest wyłączona.")
            return self.fetch(
                "POST", self.app + "/actions/" + route["id"], {"done": args}
            )
        if cmd in ("config", "history"):
            return self.fetch("GET", self.core + "/" + cmd)
        if cmd in ("propose", "llm") and args:
            return self.fetch(
                "POST",
                self.core + "/propose",
                {"text": " ".join(args), "use_llm": cmd == "llm"},
            )
        if cmd == "publish" and len(args) == 2:
            file = Path(args[0])
            if not file.is_file() or file.stat().st_size > 262144:
                raise ValueError("Wybierz plik DSL.")
            draft = json.loads(file.read_bytes())
            if not isinstance(draft, dict):
                raise ValueError("Podaj obiekt JSON.")
            body = {
                "revision": int(args[1]),
                "draft": draft.get("draft", draft),
                "note": "Publikacja z CLI",
            }
            return self.fetch("PUT", self.core + "/config", body)
        if cmd == "rollback" and len(args) == 2:
            return self.fetch(
                "POST",
                self.core + "/rollback",
                {"target": int(args[0]), "revision": int(args[1])},
            )
        raise ValueError("Nieznane polecenie lub parametry. Użyj help.")


def display(result):
    print(
        result
        if isinstance(result, str)
        else json.dumps(result, ensure_ascii=False, indent=2)
    )


def main(argv=None):
    p = argparse.ArgumentParser(
        description="DSLLM · bezpieczny terminal konfiguracji platform"
    )
    p.add_argument("--url", default="http://127.0.0.1:8260")
    p.add_argument("--platform", choices=PROJECTS, default="wdrozenia")
    p.add_argument("--tenant")
    p.add_argument("--ca", type=Path)
    auth = p.add_mutually_exclusive_group()
    auth.add_argument(
        "--lab-admin",
        action="store_true",
        help="Tylko serwer demonstracyjny z pustą bazą testową.",
    )
    auth.add_argument(
        "--device",
        action="store_true",
        help="Użyj dostępu zapisanego po login w magazynie systemowym.",
    )
    auth.add_argument(
        "--personauth-client",
        metavar="ID",
        help="Osobny klient publiczny PersonAuth. Obsługuje login, me, logout.",
    )
    auth.add_argument(
        "--session-file", type=Path, help="Prywatny JSON z polami origin i session."
    )
    p.add_argument(
        "command",
        nargs="*",
        help="login, logout, me, show, ask, risk, check, propose, publish, rollback, api, history, shell",
    )
    a = p.parse_args(argv)
    try:
        provider = a.personauth_client is not None
        pairing = a.command in (["login"], ["logout"])
        if pairing and (a.lab_admin or a.session_file):
            raise DeviceError("Nie łącz logowania urządzenia z inną metodą.")
        if provider and (not (pairing or a.command == ["me"]) or a.ca or a.tenant):
            raise DeviceError(
                "Osobny klient PersonAuth obsługuje tylko login, me i logout z systemowym CA."
            )
        base = PERSONAUTH if provider else origin(a.url)
        cookies = load_session(base, a.session_file) if a.session_file else {}
        headers = {"X-DSLLM": "1", "Origin": base}
        with httpx.Client(
            base_url=base,
            headers=headers,
            cookies=cookies,
            timeout=45,
            follow_redirects=False,
            trust_env=False,
            verify=ssl.create_default_context(cafile=a.ca) if a.ca else True,
        ) as client:
            if pairing or a.device or provider:
                device = Device(client, base, a.personauth_client)
                if pairing or provider:
                    operation = {
                        "login": device.login,
                        "logout": device.logout,
                        "me": device.provider_me,
                    }
                    display(operation[a.command[0]]())
                    return 0
                device.attach()
            shell = Shell(client, a.platform, a.tenant)
            if a.lab_admin:
                if not shell.run(["me"]).get("lab"):
                    raise ValueError("To nie jest laboratorium.")
                shell.fetch("POST", "/auth/lab", {"role": "admin"})
            if a.command and a.command[0] != "shell":
                display(shell.run(a.command))
            else:
                display(shell.run(["help"]))
                while True:
                    try:
                        line = shlex.split(input("dsllm> "))
                        if line and line[0] in ("exit", "quit"):
                            break
                        display(shell.run(line))
                    except (EOFError, KeyboardInterrupt):
                        break
                    except (ValueError, OSError, httpx.HTTPError):
                        print(
                            "Polecenie odrzucone. Sprawdź dostęp, argumenty i wersję.",
                            file=sys.stderr,
                        )
        return 0
    except DeviceError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    except (ValueError, TypeError, AttributeError, OSError, httpx.HTTPError):
        print(
            "Nie można wykonać polecenia. Sprawdź adres, dane, uprawnienia i wersję.",
            file=sys.stderr,
        )
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
