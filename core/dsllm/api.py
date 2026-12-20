"""Fixed control plane and constrained deployment-specific APIs."""

from __future__ import annotations

import inspect
import os
from starlette.concurrency import run_in_threadpool
from fastapi import APIRouter, Depends, HTTPException, Request, Query
from fastapi.responses import PlainTextResponse
from pydantic import ValidationError

from .catalog import ACTIONS, PROJECTS, ROLES
from .engine import Engine, clean, validate_tenant, check_platform
from .model import Update, Rollback, Proposal, Check, Submission, Profile
from .natural import assess, changes, explain, propose


def schema_for(cfg):
    """The public specification contains only routes present in this role's compiled interface."""
    paths = {}
    prefix = "/api/apps/" + cfg["platform"]
    for name in ("config", "explain", "openapi.json", "guide.md"):
        paths[f"{prefix}/{name}"] = {"get": {"responses": {"200": {"description": "OK"}}}}
    paths[prefix + "/explain"]["get"]["parameters"] = [
        {"name": "q", "in": "query", "schema": {"type": "string", "maxLength": 1500}}
    ]
    for action in cfg["api"]:
        op = {
            "operationId": "generated_" + action["id"],
            "summary": action["summary"],
            "x-capability": action["capability"],
            "responses": {
                "200": {"description": "OK"},
                "403": {"description": "Brak dostępu"},
                "422": {"description": "Niepoprawne dane"},
            },
        }
        if action["method"] == "POST":
            model = {"check": Check, "submit": Submission}[action["action"]]
            op["parameters"] = [
                {
                    "in": "header",
                    "name": "X-DSLLM",
                    "required": True,
                    "schema": {"type": "string", "enum": ["1"]},
                }
            ]
            op["requestBody"] = {
                "required": True,
                "content": {"application/json": {"schema": model.model_json_schema()}},
            }
        paths[action["path"]] = {action["method"].lower(): op}
    return {
        "openapi": "3.1.0",
        "info": {"title": cfg["name"], "version": str(cfg["revision"])},
        "x-scope": cfg["scope"],
        "x-service": cfg["service"],
        "x-resource": cfg["urn"],
        "paths": paths,
    }


async def invoke(fn, *args):
    v = await fn(*args) if inspect.iscoroutinefunction(fn) else await run_in_threadpool(fn, *args)
    return await v if inspect.isawaitable(v) else v


def mount(
    app, resolve_actor, db_path, *, bindings=None, proposer=None, platform=None, require_recent=None
):
    if os.getenv("DSLLM_ENV") in ("p0", "production", "live") and platform is None:
        raise ValueError("Określ platformę i dostawcę potwierdzenia tożsamości.")
    if platform is not None:
        check_platform(platform)
        if not callable(require_recent):
            raise ValueError("Brak dostawcy powtórnego uwierzytelnienia.")
    scope = platform
    engine = Engine(db_path, platform=scope)
    hooks = dict(bindings or {})
    if any(
        not isinstance(key, tuple)
        or len(key) != 2
        or key[0] not in PROJECTS
        or key[1] not in ACTIONS
        or not callable(fn)
        for key, fn in hooks.items()
    ):
        raise ValueError("Nieznane powiązanie procedury.")
    router = APIRouter(tags=["DSLLM · profile i procesy"])

    async def current(request: Request):
        who = dict((await invoke(resolve_actor, request)) or {"role": "guest"})
        if who.get("role") not in ROLES or (who["role"] != "guest" and not who.get("sub")):
            raise HTTPException(403, "Nie rozpoznano roli użytkownika.")
        home = validate_tenant(who.get("tenant") or "demo")
        if len(request.query_params.getlist("tenant")) > 1:
            raise HTTPException(403, "Niejednoznaczny zakres firmy.")
        tenant = validate_tenant(request.query_params.get("tenant", home))
        if tenant != home and who["role"] != "admin":
            raise HTTPException(403, "Profil innej firmy.")
        if scope is not None:
            if request.path_params.get("platform") != scope:
                raise HTTPException(403, "Profil innej platformy.")
            engine.check_scope(scope, tenant, who)
        who["tenant"] = tenant
        return who

    async def admin(request: Request, platform: str, actor=Depends(current)):
        check_platform(platform)
        if actor["role"] != "admin":
            raise HTTPException(403, "Wymagana rola administratora.")
        if scope is not None and request.method != "GET":
            if actor.get("reviewer"):
                raise HTTPException(403, "Audytor ma wyłącznie dostęp do odczytu.")
            if request.method == "PUT" or request.url.path.endswith("/rollback"):
                await invoke(require_recent, request, actor)
        return actor

    def public(platform: str, actor=Depends(current)):
        return engine.get_config(platform, actor["tenant"], actor["role"])

    @router.get("/api/apps/{platform}/config")
    def projected_profile(cfg=Depends(public)):
        return cfg

    @router.get("/api/apps/{platform}/explain")
    def explain_workflow(q: str = Query("", max_length=1500), cfg=Depends(public)):
        return explain(cfg, q)

    @router.get("/api/apps/{platform}/guide.md", response_class=PlainTextResponse)
    def guide(cfg=Depends(public)):
        return "# " + explain(cfg, "dokumentacja")["text"].replace("\n", "\n\n") + "\n"

    @router.get("/api/apps/{platform}/openapi.json")
    def compiled_api(cfg=Depends(public)):
        return schema_for(cfg)

    @router.get("/api/core/{platform}/config")
    def full_profile(
        platform: str, revision: int | None = Query(None, ge=1, le=2147483647), actor=Depends(admin)
    ):
        return engine.full(platform, actor["tenant"], revision)

    @router.get("/api/core/{platform}/schema")
    def profile_schema(platform: str, actor=Depends(admin)):
        return Profile.model_json_schema()

    @router.get("/api/core/{platform}/history")
    def history(platform: str, actor=Depends(admin)):
        return engine.history(platform, actor["tenant"])

    @router.post("/api/core/{platform}/propose")
    async def propose_changes(platform: str, body: Proposal, actor=Depends(admin)):
        cfg = engine.full(platform, actor["tenant"])
        rev = cfg["revision"]
        profile = {k: v for k, v in cfg.items() if k not in ("revision", "tenant")}
        if body.use_llm:
            if not proposer:
                raise HTTPException(503, "Generator opisu jest wyłączony.")
            from copy import deepcopy

            try:
                draft = await invoke(proposer, body.text, deepcopy(profile), dict(actor))
            except HTTPException:
                raise
            except Exception:
                raise HTTPException(502, "Nie udało się uzyskać propozycji.") from None
            if isinstance(draft, dict) and "draft" in draft:
                draft = draft["draft"]
        else:
            draft = propose(body.text, profile)
        verified = clean(draft, platform, actor["tenant"], rev)
        draft = dict(verified, revision=rev, tenant=actor["tenant"])
        edits = changes(profile, verified)
        return {
            "draft": draft,
            "changes": edits,
            "revision": rev,
            "text": explain(draft, "dokumentacja")["text"],
            "source": "llm" if body.use_llm else "rules",
        }

    @router.put("/api/core/{platform}/config")
    def publish(platform: str, body: Update, actor=Depends(admin)):
        return engine.publish(
            platform, actor["tenant"], actor, body.revision, body.draft, body.note
        )

    @router.post("/api/core/{platform}/rollback")
    def rollback(platform: str, body: Rollback, actor=Depends(admin)):
        return engine.publish(platform, actor["tenant"], actor, body.revision, target=body.target)

    async def action(op, method, cfg, actor, payload):
        node = next((x for x in cfg["api"] if x["id"] == op), None)
        if not node:
            raise HTTPException(404, "Operacja nie jest dostępna dla tej roli.")
        if node["method"] != method:
            raise HTTPException(405, "Nieprawidłowa metoda.")
        kind = node["action"]
        p = cfg["platform"]
        engine.require(p, node["capability"], actor)
        try:
            if kind == "check":
                data = Check.model_validate(payload)
            elif kind == "submit":
                data = Submission.model_validate(payload)
            else:
                data = None
        except ValidationError:
            raise HTTPException(422, "Sprawdź dane działania.") from None
        if fn := hooks.get((p, kind)):
            return await invoke(fn, actor, data.model_dump() if data else {})
        if kind == "roadmap":
            return explain(cfg)
        if kind == "check":
            try:
                return assess(cfg["steps"], data.done)
            except ValueError as exc:
                raise HTTPException(422, str(exc)) from None
        if kind in ("requests", "submit"):
            return engine.requests(cfg, actor, data)
        raise HTTPException(404, "Działanie niedostępne.")

    @router.get("/api/apps/{platform}/actions/{op}")
    async def read_action(op: str, cfg=Depends(public), actor=Depends(current)):
        return await action(op, "GET", cfg, actor, {})

    @router.post("/api/apps/{platform}/actions/{op}")
    async def write_action(op: str, payload: dict, cfg=Depends(public), actor=Depends(current)):
        return await action(op, "POST", cfg, actor, payload)

    app.include_router(router)
    return engine
