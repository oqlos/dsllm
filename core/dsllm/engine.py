"""Policy engine. Publication uses optimistic concurrency and an append-only version log."""

from __future__ import annotations

from contextlib import contextmanager, closing
from datetime import datetime, timezone
from hashlib import sha256
import json
from pathlib import Path
import sqlite3
from uuid import uuid4

from fastapi import HTTPException
from pydantic import TypeAdapter, ValidationError

from .catalog import ACTIONS, PROJECTS, ROLES, default_profile
from .model import Profile, Tenant, ordered, names


def stamp():
    return datetime.now(timezone.utc).isoformat()


def canonical(data):
    return json.dumps(
        data, ensure_ascii=False, separators=(",", ":"), sort_keys=True, allow_nan=False
    )


def digest(data):
    return sha256(data.encode()).hexdigest()


def validate_tenant(tenant):
    try:
        return TypeAdapter(Tenant).validate_python(tenant, strict=True)
    except ValidationError:
        raise HTTPException(422, "Nieprawidłowy identyfikator firmy.") from None


def check_platform(platform):
    if platform not in PROJECTS:
        raise HTTPException(404, "Nieznana platforma.")


def clean(profile, platform, tenant, revision):
    if not isinstance(profile, dict):
        raise HTTPException(422, "Profil musi być obiektem JSON.")
    obj = dict(profile)
    if obj.pop("tenant", tenant) != tenant or obj.pop("revision", revision) != revision:
        raise HTTPException(409, "Profil należy do innej firmy lub wersji.")
    if obj.get("platform") != platform:
        raise HTTPException(422, "Profil należy do innej platformy.")
    try:
        return Profile.model_validate(obj).export()
    except ValidationError as e:
        bad = e.errors(include_input=False, include_url=False)[0]
        msg = (
            bad["msg"].removeprefix("Value error, ")
            if bad["type"] == "value_error"
            else "Sprawdź strukturę i dozwolone wartości."
        )
        raise HTTPException(422, msg) from None


class Engine:
    def __init__(self, db_path, *, platform=None):
        self.platform = platform
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        with self.db() as c:
            c.executescript("""
            CREATE TABLE IF NOT EXISTS dsl26_profiles(
              platform TEXT NOT NULL,tenant TEXT NOT NULL,revision INTEGER NOT NULL,
              value TEXT NOT NULL,at TEXT NOT NULL,owner TEXT NOT NULL,note TEXT NOT NULL,
              sha TEXT NOT NULL,PRIMARY KEY(platform,tenant,revision));
            CREATE TABLE IF NOT EXISTS dsl26_requests(
              platform TEXT NOT NULL,tenant TEXT NOT NULL,owner TEXT NOT NULL,
              ref TEXT NOT NULL,body TEXT NOT NULL,at TEXT NOT NULL,request_id TEXT NOT NULL UNIQUE,
              revision INTEGER NOT NULL,PRIMARY KEY(platform,tenant,owner,ref));
            CREATE TABLE IF NOT EXISTS dsl26_outbox(
              id TEXT PRIMARY KEY,platform TEXT NOT NULL,tenant TEXT NOT NULL,revision INTEGER NOT NULL,
              sha TEXT NOT NULL,at TEXT NOT NULL,receipt TEXT);
            """)
        self.base = {k: Profile.model_validate(default_profile(k)).export() for k in PROJECTS}

    @contextmanager
    def db(self, write=False):
        with closing(sqlite3.connect(self.db_path, timeout=10)) as c:
            c.row_factory = sqlite3.Row
            with c:
                if write:
                    c.execute("BEGIN IMMEDIATE")
                yield c

    def _read(self, c, platform, tenant, target=None):
        check_platform(platform)
        validate_tenant(tenant)
        sql = "SELECT * FROM dsl26_profiles WHERE platform=? AND tenant=?"
        row = (
            c.execute(sql + " ORDER BY revision DESC LIMIT 1", (platform, tenant)).fetchone()
            if target is None
            else c.execute(sql + " AND revision=?", (platform, tenant, target)).fetchone()
        )
        if row:
            if digest(row["value"]) != row["sha"]:
                raise HTTPException(409, "Niespójna wersja konfiguracji.")
            cfg = clean(json.loads(row["value"]), platform, tenant, row["revision"])
            return dict(cfg, tenant=tenant, revision=row["revision"])
        if target not in (1, None):
            raise HTTPException(404, "Nie ma tej wersji.")
        return dict(json.loads(canonical(self.base[platform])), tenant=tenant, revision=1)

    def full(self, platform, tenant="demo", revision=None):
        with self.db() as c:
            return self._read(c, platform, tenant, revision)

    def history(self, platform, tenant="demo"):
        check_platform(platform)
        validate_tenant(tenant)
        with self.db() as c:
            items = [
                dict(r)
                for r in c.execute(
                    "SELECT revision,at,owner AS 'by',note,sha FROM dsl26_profiles WHERE platform=? AND tenant=? ORDER BY revision DESC LIMIT 200",
                    (platform, tenant),
                )
            ]
        if not items:
            items.append(
                dict(
                    revision=1,
                    at=None,
                    by="system",
                    note="Profil początkowy",
                    sha=digest(canonical(self.base[platform])),
                )
            )
        return {"items": items}

    def check_scope(self, platform, tenant, actor):
        if self.platform is None:
            return
        if self.platform != platform:
            raise HTTPException(403, "Niewłaściwa platforma.")
        if actor.get("role") == "admin":
            allowed = actor.get("tenants")
            if not isinstance(allowed, list) or tenant not in allowed:
                raise HTTPException(403, "Brak uprawnień operatora dla tej firmy.")
        elif tenant != actor.get("tenant"):
            raise HTTPException(403, "Niewłaściwa firma.")

    def publish(
        self, platform, tenant, actor, revision, draft=None, note="Publikacja", target=None
    ):
        self.check_scope(platform, tenant, actor)
        if actor.get("role") != "admin" or not actor.get("sub") or actor.get("reviewer"):
            raise HTTPException(403, "Operacja administratora.")
        with self.db(True) as c:
            current = self._read(c, platform, tenant)
            if revision != current["revision"]:
                raise HTTPException(409, "Inna sesja zmieniła profil. Odśwież widok.")
            if target is not None:
                draft = self._read(c, platform, tenant, target)
                draft.pop("revision")
                note = f"Przywrócenie wersji {target}"
            validated = clean(draft, platform, tenant, revision)
            if self.platform == "wdrozenia":
                from .cases import sales_steps

                sales_steps(validated)
            when = stamp()
            if revision == 1:
                raw = canonical(self.base[platform])
                c.execute(
                    "INSERT INTO dsl26_profiles VALUES(?,?,?,?,?,?,?,?)",
                    (platform, tenant, 1, raw, when, "system", "Profil początkowy", digest(raw)),
                )
            revision += 1
            raw = canonical(validated)
            owner = "user-" + digest(str(actor["sub"]))[:16]
            c.execute(
                "INSERT INTO dsl26_profiles VALUES(?,?,?,?,?,?,?,?)",
                (platform, tenant, revision, raw, when, owner, note, digest(raw)),
            )
            c.execute(
                "INSERT INTO dsl26_outbox VALUES(?,?,?,?,?,?,NULL)",
                (str(uuid4()), platform, tenant, revision, digest(raw), when),
            )
            return dict(validated, revision=revision, tenant=tenant)

    def get_config(self, platform, tenant="demo", role="admin"):
        cfg = self.full(platform, tenant)
        if role not in ROLES:
            raise HTTPException(403, "Nieznana rola.")
        allowed = cfg.pop("roles")[role]
        cfg["tabs"] = [t for t in cfg["tabs"] if t["enabled"] and t["capability"] in allowed]
        cfg["steps"] = [dict(s, allowed=s["capability"] in allowed) for s in ordered(cfg["steps"])]
        cfg["api"] = [
            dict(
                item,
                method=ACTIONS[item["action"]][0],
                capability=ACTIONS[item["action"]][1],
                path=f"/api/apps/{platform}/actions/{item['id']}",
                summary=ACTIONS[item["action"]][2],
            )
            for item in cfg["api"]
            if ACTIONS[item["action"]][1] in allowed
        ]
        cfg.update(names(platform, tenant), capabilities=allowed)
        return cfg

    def require(self, platform, capability, actor):
        role = actor.get("role", "guest")
        if role not in ROLES or (role != "guest" and not actor.get("sub")):
            raise HTTPException(403, "Niezgodna tożsamość.")
        tenant = validate_tenant(actor.get("tenant") or "demo")
        self.check_scope(platform, tenant, actor)
        cfg = self.full(platform, tenant)
        if capability not in cfg["roles"][role]:
            raise HTTPException(403, "Brak uprawnienia do tej czynności.")
        return True

    def requests(self, cfg, actor, data=None):
        owner = digest(actor["sub"])
        who = (cfg["platform"], cfg["tenant"], owner)
        self.require(cfg["platform"], "flow.request", actor)
        with self.db(write=data is not None) as c:
            if data is None:
                rows = c.execute(
                    "SELECT * FROM dsl26_requests WHERE platform=? AND tenant=? AND owner=? ORDER BY at DESC LIMIT 100",
                    who,
                )
                return {
                    "items": [
                        dict(
                            json.loads(r["body"]),
                            id=r["request_id"],
                            at=r["at"],
                            revision=r["revision"],
                        )
                        for r in rows
                    ]
                }
            if self._read(c, *who[:2])["revision"] != cfg["revision"]:
                raise HTTPException(409, "Zmieniono konfigurację aplikacji.")
            if data.step not in [s["id"] for s in cfg["steps"]]:
                raise HTTPException(422, "Nie ma takiego kroku.")
            raw = canonical({"step": data.step, "message": data.message})
            row = c.execute(
                "SELECT * FROM dsl26_requests WHERE platform=? AND tenant=? AND owner=? AND ref=?",
                (*who, data.key),
            ).fetchone()
            if row:
                if row["body"] != raw:
                    raise HTTPException(409, "Identyfikator użyty z innymi danymi.")
                return {"id": row["request_id"], "replayed": True}
            rid = str(uuid4())
            c.execute(
                "INSERT INTO dsl26_requests VALUES(?,?,?,?,?,?,?,?)",
                (*who, data.key, raw, stamp(), rid, cfg["revision"]),
            )
            return {"id": rid, "replayed": False}
