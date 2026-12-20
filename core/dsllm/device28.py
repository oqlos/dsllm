"""Same-origin device pairing for the DSLLM CLI. No provider token is taken as a session."""

from __future__ import annotations

import html
import re
import secrets
import time

from fastapi import HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse

CLIENT = "dsllm-cli"
GRANT = "urn:ietf:params:oauth:grant-type:device_code"
TTL = 300
LIFETIME = 900
INTERVAL = 3
SAFE = {
    "Cache-Control": "no-store",
    "Pragma": "no-cache",
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "DENY",
}
ALPHABET = "BCDFGHJKLMNPQRSTVWXZ23456789"


def reply(data, status=200):
    return JSONResponse(data, status_code=status, headers=SAFE)


def error(reason):
    return reply({"error": reason}, 400)


def require(condition):
    if not condition:
        raise HTTPException(400, "Nieprawidłowe żądanie urządzenia.")


def page(actor, origin, mode):
    nonce = secrets.token_urlsafe(24)
    headers = {
        **SAFE,
        "Content-Security-Policy": f"default-src 'none'; script-src 'nonce-{nonce}'; style-src 'nonce-{nonce}'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
    }
    if actor["role"] == "guest":
        actions = '<p><a target="_blank" rel="noopener" href="/auth/start">Zaloguj się</a> w nowej karcie. Następnie wróć tutaj i <a href="/auth/device">odśwież stronę</a>.</p>'
    else:
        account = html.escape(f"{actor['sub']} · {actor['role']} · {actor['tenant']}")
        verify = (
            '<label>Kod z aplikacji uwierzytelniającej <input id="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label>'
            if mode == "oauth-userinfo"
            else '<a target="_blank" rel="noopener" href="/auth/start?step_up=1">Potwierdź tożsamość w nowej karcie</a>, a potem wróć tu z kodem z terminala.'
        )
        actions = f"""<p>Twoje konto <strong>{account}</strong></p><p>{verify}</p>
        <label>Kod z Twojego terminala <input id="code" maxlength="9" placeholder="BCDF-GHJK" autocomplete="off"></label>
        <button id="yes">Połącz terminal</button> <button id="no">Odrzuć</button>
        <p role="status" id="status"></p>
        <script nonce="{nonce}">
        const el=id=>document.getElementById(id);
        const post=(path,data)=>fetch(path,{{method:'POST',headers:{{'X-DSLLM':'1','Content-Type':'application/json'}},body:JSON.stringify(data)}})
        async function decide(allow){{
          const code = el("code").value.toUpperCase().replace(/[- ]/g, "");
          if (!/^[{ALPHABET}]{{8}}$/.test(code)) {{el('status').textContent="Sprawdź kod z terminala."; return;}}
          try {{
            if(el('otp') && !(await post('/auth/step-up',{{code:el('otp').value}})).ok) throw Error();
            let r=await post('/auth/device/approve',{{user_code:code,allow}});
            if(!r.ok) throw Error();
            el('status').textContent=allow?'Zgoda zapisana. Wróć do terminala.':'Odrzucono dostęp.';
            el('yes').disabled=el('no').disabled=true;
            el('code').value='';
          }}catch{{el('status').textContent="Brak zgody. Sprawdź kod i potwierdź ponownie tożsamość.";}}
          if(el('otp')) el('otp').value='';
        }}
        el('yes').onclick=()=>decide(true); el('no').onclick=()=>decide(false);
        </script>"""
    return HTMLResponse(
        f"""<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Połącz terminal DSLLM</title><style nonce="{nonce}">
    body{{font:17px/1.5 system-ui;color:#162f27;background:#f4faf7;margin:6vh auto;max-width:31rem;padding:1rem}}
    h1{{font-size:1.75rem}}a,strong{{color:#075b45}}input,button{{font:inherit;border:1px solid #13634b;border-radius:.7rem;padding:.7rem}}
    input{{display:block;margin:.4rem 0 1.2rem;max-width:92%}}button{{background:#096749;color:white;margin:.25rem 0;cursor:pointer}}#no{{color:#075b45;background:white}}
    </style><main><small>{html.escape(origin)}</small><h1>Połącz terminal DSLLM</h1>
    <p>Potwierdź tylko kod wyświetlony w terminalu, który samodzielnie uruchamiasz. Nie używaj kodów od innej osoby.</p>
    <p>Terminal przejmie uprawnienia konta, w tym aktywne potwierdzenie operacji, na maksymalnie 15 minut. Dostęp zakończysz poleceniem <code>logout</code>.</p>
    {actions}</main></html>""",
        headers=headers,
    )


def mount(app, identity):
    # Additive, idempotent migration, shared by hosts. Pending grants retain only hashes.
    with identity.db(True) as db:
        db.execute("""CREATE TABLE IF NOT EXISTS pin_attempts28(
            account TEXT PRIMARY KEY, attempts INTEGER, expiry INTEGER)""")
        db.execute("""CREATE TABLE IF NOT EXISTS devices28(
          device TEXT PRIMARY KEY, code TEXT UNIQUE, origin TEXT NOT NULL, tenant TEXT NOT NULL,
          exp INTEGER NOT NULL, wait INTEGER NOT NULL, next_poll INTEGER NOT NULL, decision TEXT)""")

    def host(request):
        origin, tenant = identity.host(request)
        if (
            request.headers.get("x-dsllm") != "1"
            or request.headers.get("origin") != origin
        ):
            raise HTTPException(403, "Wymagana jest zgoda z tej samej domeny.")
        return origin, tenant

    @app.get("/auth/device", response_class=HTMLResponse)
    def verify(request: Request):
        origin, _ = identity.host(request)
        return page(identity.resolve(request), origin, identity.transport.mode)

    @app.post("/auth/device/start")
    def start(request: Request, body: dict):
        origin, tenant = host(request)
        require(body == {"client_id": CLIENT})
        now = int(time.time())
        device = secrets.token_urlsafe(48)
        with identity.db(True) as db:
            db.execute("DELETE FROM devices28 WHERE exp<=?", (now,))
            if (
                db.execute(
                    "SELECT COUNT(*) FROM devices28 WHERE origin=?", (origin,)
                ).fetchone()[0]
                >= 128
            ):
                return reply({"error": "temporarily_unavailable"}, 429)
            while True:
                code = "".join(secrets.choice(ALPHABET) for _ in range(8))
                if db.execute(
                    "INSERT OR IGNORE INTO devices28 VALUES(?,?,?,?,?,?,?,NULL)",
                    (
                        identity.token(device),
                        identity.token("pin:" + code),
                        origin,
                        tenant,
                        now + TTL,
                        INTERVAL,
                        now + INTERVAL,
                    ),
                ).rowcount:
                    break
        return reply(
            {
                "device_code": device,
                "user_code": code[:4] + "-" + code[4:],
                "interval": INTERVAL,
                "expires_in": TTL,
                "verification_uri": origin + "/auth/device",
            }
        )

    @app.post("/auth/device/approve")
    def approve(request: Request, body: dict):
        origin, tenant = host(request)
        require(
            set(body) == {"user_code", "allow"}
            and isinstance(body["allow"], bool)
            and isinstance(body["user_code"], str)
        )
        code = body["user_code"].strip().upper().replace("-", "")
        require(re.fullmatch(f"[{ALPHABET}]{{8}}", code))
        with identity.db(True) as db:
            actor = identity.actor(db, request, origin, tenant)
            identity.recent(actor)
            if re.fullmatch(
                r"dc_[a-zA-Z0-9_-]{64}", request.cookies.get(identity.cookie, "")
            ):
                raise HTTPException(403, "Zatwierdź w sesji przeglądarkowej.")
            now = int(time.time())
            who = identity.token("pin-check:" + origin + ":" + actor["sub"])
            db.execute("DELETE FROM pin_attempts28 WHERE expiry<=?", (now,))
            attempts = db.execute(
                "SELECT attempts FROM pin_attempts28 WHERE account=?", (who,)
            ).fetchone()
            if attempts and attempts[0] >= 6:
                return reply({"error": "temporarily_unavailable"}, 429)
            changed = db.execute(
                """UPDATE devices28 SET decision=? WHERE code=? AND origin=?
                    AND tenant=? AND exp>? AND decision IS NULL""",
                (
                    identity.session(request) if body["allow"] else "deny",
                    identity.token("pin:" + code),
                    origin,
                    tenant,
                    now,
                ),
            ).rowcount
            if not changed:
                db.execute(
                    """INSERT INTO pin_attempts28 VALUES(?,1,?)
                    ON CONFLICT(account) DO UPDATE SET attempts=attempts+1""",
                    (who, now + TTL),
                )
                return error("invalid_user_code")
            db.execute("DELETE FROM pin_attempts28 WHERE account=?", (who,))
            db.execute(
                "INSERT INTO history VALUES(?,?,?,?,?)",
                (
                    now,
                    tenant,
                    actor["sub"],
                    "device_allow" if body["allow"] else "device_deny",
                    CLIENT,
                ),
            )
        return reply({"accepted": body["allow"]})

    @app.post("/auth/device/token")
    def poll(request: Request, body: dict):
        origin, tenant = host(request)
        require(
            body.get("client_id") == CLIENT
            and body.get("grant_type") == GRANT
            and set(body) == {"client_id", "grant_type", "device_code"}
            and isinstance(body["device_code"], str)
            and re.fullmatch(r"[a-zA-Z0-9_-]{64}", body["device_code"])
        )
        device = identity.token(body["device_code"])
        with identity.db(True) as db:
            now = int(time.time())
            row = db.execute(
                "SELECT * FROM devices28 WHERE device=? AND origin=? AND tenant=?",
                (device, origin, tenant),
            ).fetchone()
            if not row:
                return error("invalid_grant")
            if row["exp"] <= now:
                db.execute("DELETE FROM devices28 WHERE device=?", (device,))
                return error("expired_token")
            if now < row["next_poll"] or row["decision"] is None:
                early = now < row["next_poll"]
                interval = row["wait"] + (5 if early else 0)
                db.execute(
                    "UPDATE devices28 SET wait=?,next_poll=? WHERE device=?",
                    (interval, now + interval, device),
                )
                return error("slow_down" if early else "authorization_pending")
            db.execute("DELETE FROM devices28 WHERE device=?", (device,))
            source = db.execute(
                """SELECT s.*,m.valid_until FROM sessions s JOIN members m USING(tenant,sub)
                WHERE s.token=? AND s.origin=? AND s.tenant=? AND s.exp>? AND m.active=1
                    AND (m.valid_until=0 OR m.valid_until>?)""",
                (row["decision"], origin, tenant, now, now),
            ).fetchone()
            if not source:
                return error("access_denied")
            exp = min(
                now + LIFETIME, source["exp"], source["valid_until"] or now + LIFETIME
            )
            raw = "dc_" + secrets.token_urlsafe(48)
            db.execute(
                "INSERT INTO sessions VALUES(?,?,?,?,?,?,?,?)",
                (
                    identity.token(raw),
                    origin,
                    tenant,
                    source["sub"],
                    source["email"],
                    source["signed_at"],
                    source["step_up_at"],
                    exp,
                ),
            )
            db.execute(
                "INSERT INTO history VALUES(?,?,?,'device_login',?)",
                (now, tenant, source["sub"], CLIENT),
            )
        return reply(
            {"access_token": raw, "token_type": "Bearer", "expires_in": exp - now}
        )

    @app.post("/auth/device/revoke")
    def revoke(request: Request, body: dict):
        origin, tenant = host(request)
        require(
            body.get("client_id") == CLIENT
            and set(body) == {"client_id", "token"}
            and isinstance(body["token"], str)
            and re.fullmatch(r"dc_[a-zA-Z0-9_-]{64}", body["token"])
        )
        with identity.db(True) as db:
            removed = db.execute(
                "DELETE FROM sessions WHERE token=? AND origin=? AND tenant=? RETURNING sub",
                (identity.token(body["token"]), origin, tenant),
            ).fetchone()
            if removed:
                db.execute(
                    "INSERT INTO history VALUES(?,?,?,'device_logout',?)",
                    (int(time.time()), tenant, removed["sub"], CLIENT),
                )
        return reply({"revoked": True})
