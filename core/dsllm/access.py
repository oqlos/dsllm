"""Deny by default for the P0 ingress. The same rules generate the machine-readable ACL.

These checks are a ceiling. Controllers still validate record ownership, session bindings,
anti-forgery headers, callbacks, service signatures and the state of each operation.
"""

from __future__ import annotations

import os
from dataclasses import dataclass

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool
from starlette.routing import compile_path

try:
    from fastapi.routing import iter_route_contexts
except ImportError:  # Older FastAPI flattens included routers when mounted.
    iter_route_contexts = iter

from .api import invoke
from .catalog import CAPS, ROLES
from .engine import check_platform


@dataclass(frozen=True)
class Policy:
    gates: tuple[str, ...] = ()
    roles: tuple[str, ...] = tuple(ROLES)
    guard: str = "acl"
    recent: bool = False


DENY = Policy((), (), "deny")


def rules(platform):
    check_platform(platform)
    out = {}

    def add(method, path, *caps, roles=None, guard="acl", recent=False):
        allowed = set(roles or ROLES)
        for capability in caps:
            allowed.intersection_update(CAPS[platform][capability])
        assert (method, path) not in out
        out[method, path] = Policy(tuple(caps), tuple(sorted(allowed)), guard, recent)

    for url in ("/", "/healthz", "/p0.css", "/p0.js"):
        add("GET", url, guard="public")
    for url in ("me", "start", "callback"):
        add("GET", "/auth/" + url, guard="identity")
    for url in ("logout", "step-up"):
        add("POST", "/auth/" + url, guard="identity")
    for url in ("invitations", "revoke"):
        add("POST", "/auth/" + url, "core.admin", recent=True)
    for url in ("config", "explain", "guide.md", "openapi.json"):
        add("GET", "/api/apps/{platform}/" + url, "home.read")
    for m in ("GET", "POST"):
        add(m, "/api/apps/{platform}/actions/{op}", guard="generated")
    for url in ("config", "schema", "history"):
        add("GET", "/api/core/{platform}/" + url, "core.admin")
    add("POST", "/api/core/{platform}/propose", "core.admin")
    add("PUT", "/api/core/{platform}/config", "core.admin", recent=True)
    add("POST", "/api/core/{platform}/rollback", "core.admin", recent=True)
    add("GET", "/api/ops/health", "core.admin")
    if platform == "szybkawycena":
        for url in ("/s/{slug}/app/", "/s/{slug}/app/{asset}"):
            add("GET", url, guard="public")
    if platform == "application":
        add("GET", "/api/studio/projects", "deployments.read")
        add(
            "POST",
            "/api/studio/projects",
            "deployments.read",
            "deployments.write",
            recent=True,
        )
        add(
            "GET",
            "/api/studio/projects/{slug}/versions/{revision}/{kind}",
            "deployments.read",
            "versions.read",
        )
    # Only signed exchanges on the internal network; the HMAC check belongs to the controller.
    if platform == "application":
        add("GET", "/_inside/public/{slug}/{asset}", guard="service-hmac")
    if platform == "wdrozenia":
        add("POST", "/_inside/paid", guard="service-hmac")
        both = ("business", "admin")

        def portal(method, url, *caps, **opts):
            add(method, "/api/p0/" + url, *caps, **opts)

        add("GET", "/r/{code}", "portal.plans")
        portal("GET", "dashboard", guard="dashboard")
        portal("GET", "plans", "portal.plans")
        portal("POST", "events", "portal.plans")
        portal("GET", "media/{plan}.svg", "portal.read", "portal.media")
        portal("GET", "partnership", "portal.read", "portal.links")
        portal(
            "POST",
            "partnership",
            "portal.read",
            "portal.links",
            roles=["partner"],
            recent=True,
        )
        portal("POST", "links", "portal.read", "portal.links", roles=["partner"])
        portal("POST", "links/{code}/disable", "portal.read", "portal.links")
        portal("POST", "offers", "portal.read", "portal.orders", "portal.plans")
        portal(
            "POST", "offers/{id}/accept", "portal.read", "portal.orders", "billing.read"
        )
        portal("POST", "offers/{id}/price", "portal.read", "portal.settle", recent=True)
        for url in ("contracts/{id}/sign", "confirm-signature"):
            portal(
                "POST", url, "portal.read", "portal.sign", "billing.read", recent=True
            )
        for url in (
            "contracts/{id}/print",
            "contracts/{id}/sign.pdf",
            "invoices/{id}/upo",
            "invoices/{id}/print",
        ):
            portal("GET", url, "portal.read", "billing.read", roles=both)
        portal("POST", "invoices/{id}/issue", "portal.read", "billing.read", roles=both)
        portal(
            "POST",
            "invoices/{id}/checkout",
            "portal.read",
            "portal.pay",
            "billing.read",
            "payments.read",
        )
        portal("GET", "statement/{id}", "portal.read", "settlements.read")
        portal(
            "POST",
            "commissions/{id}/document",
            "portal.read",
            "settlements.read",
            roles=["partner"],
        )
        portal(
            "POST",
            "commissions/{id}/settle",
            "portal.read",
            "portal.settle",
            "settlements.read",
            recent=True,
        )
        portal(
            "POST", "offers/{id}/refund", "portal.read", "portal.settle", recent=True
        )
        portal("POST", "webhooks/stripe", guard="stripe-hmac")
        portal("POST", "webhooks/payu", guard="payu-signature")
        portal("POST", "webhooks/p24", guard="p24-signature")
    if os.getenv("DSLLM_P1") == "1":
        add("GET", "/auth/device", guard="identity")
        for action in ("start", "approve", "token", "revoke"):
            add("POST", "/auth/device/" + action, guard="identity")
        if platform == "wdrozenia":
            add(
                "GET",
                "/api/p0/accounting",
                "portal.read",
                "billing.read",
                roles=("admin",),
            )
            add(
                "GET",
                "/api/p0/accounting/{id}",
                "portal.read",
                "billing.read",
                roles=("admin",),
            )
            add(
                "POST",
                "/api/p0/accounting/{id}",
                "portal.read",
                "billing.read",
                roles=("admin",),
                recent=True,
            )
            add("POST", "/_inside/trade", guard="service-hmac")
            add(
                "GET",
                "/api/p1/trends",
                "portal.read",
                "portal.stats",
                roles=("partner", "admin"),
            )
            add("POST", "/api/p1/withdraw", "portal.plans")
            add("GET", "/api/p1/providers", "core.admin")
            for action in ("preview", "publish", "rollback"):
                add(
                    "POST",
                    "/api/p1/providers/" + action,
                    "core.admin",
                    recent=action != "preview",
                )
        elif platform == "application":
            add("GET", "/_inside/receipt/{slug}", guard="service-hmac")
            add(
                "POST",
                "/api/p1/releases",
                "deployments.read",
                "deployments.write",
                recent=True,
            )
            add("GET", "/api/p1/releases/{slug}", "deployments.read", "versions.read")
            add(
                "POST",
                "/api/p1/releases/{slug}/control",
                "deployments.read",
                recent=True,
            )
        else:
            for path in (
                "/s/{slug}/demo.svgdoc.svg",
                "/s/{slug}/edit/",
                "/s/{slug}/edit/{asset}",
            ):
                add("GET", path, guard="public")
            for path in ("/api/p1/projects", "/api/p1/projects/{id}"):
                add("GET", path, "projects.read", roles=("customer",))
                add(
                    "POST", path, "projects.read", "projects.write", roles=("customer",)
                )
            channel = "/api/p1/private"
            for suffix in ("", "/{id}", "/{id}/file"):
                add("GET", channel + suffix, "projects.read", roles=("customer",))
            add("POST", channel + "/join", "projects.read", roles=("customer",))
            for suffix in ("", "/{id}", "/{id}/invite", "/{id}/dismiss"):
                add(
                    "POST",
                    channel + suffix,
                    "projects.read",
                    "projects.write",
                    roles=("customer",),
                )
            docs = "/api/p1/projects"
            add("GET", docs + "/issuer", "projects.read", roles=("customer",))
            add("POST", docs + "/join", "projects.read", roles=("customer",))
            shares = docs + "/{id}/shares"
            add("GET", shares, "projects.read", roles=("customer",))
            for path in (shares, shares + "/{share}"):
                add(
                    "POST", path, "projects.read", "projects.write", roles=("customer",)
                )
            for suffix in ("file", "archive"):
                add(
                    "GET",
                    "/api/p1/projects/{id}/" + suffix,
                    "projects.read",
                    roles=("customer",),
                )
            if os.getenv("DSLLM_COMMERCE33") == "1":
                market = "/api/p1/commerce/{slug}"
                for path in ("/zakupy/{slug}", "/commerce33.js", "/commerce33.css",
                             market+"/catalog", market+"/health"):
                    add("GET", path, guard="public")
                add("POST", market+"/plan", guard="public")
                add("GET", market+"/marketplace", "orders.read", "business.read", roles=("business",))
                for method, suffix in (("GET", "/orders"), ("GET","/orders/{id}/file"),
                                       ("POST","/orders"), ("POST","/orders/{id}")):
                    add(method, market+suffix, "orders.read", roles=("customer","business"))
            add("GET", "/shop/{slug}", guard="public")
            add("GET", "/api/p1/shops/{slug}", "home.read")
            add(
                "POST",
                "/api/p1/shops/{slug}",
                "orders.read",
                roles=("business", "customer"),
            )
    return out


def _index(app):
    for route in iter_route_contexts(app.routes):
        path = getattr(route, "path", None)
        if path is not None:
            for method in sorted(getattr(route, "methods", None) or ["MOUNT"]):
                yield method, path


def matrix(app, platform):
    """Describe every actual route, marking unexpected or undocumented paths as denied."""
    policy = rules(platform)
    result = []
    for method, path in _index(app):
        rule = policy.get((method, path), DENY)
        caps = list(rule.gates)
        if rule.guard == "dashboard":
            caps = ["portal.plans", "signed:portal.read"]
        if rule.guard == "generated":
            caps = ["runtime:operation.capability"]
        result.append(
            {
                "platform": platform,
                "method": method,
                "path": path,
                "roles": []
                if rule.guard.endswith(("-hmac", "-signature"))
                else list(rule.roles),
                "guard": rule.guard,
                "capabilities": caps,
                "step_up": rule.recent,
                "reviewer_write": method == "POST" and rule.guard == "identity",
            }
        )
    return result


def retired(app, platform):
    """Describe a legacy server previously accessible in v26. No legacy handlers mount in P0."""
    policy = rules(platform)
    return [
        {
            "platform": platform,
            "method": method,
            "path": path,
            "legacy_enabled": False,
            "p0": "replacement" if (method, path) in policy else "deny",
        }
        for method, path in _index(app)
    ]


def _authorize(core, platform, actor, rule, op, method):
    role = actor.get("role", "guest")
    core.check_scope(platform, actor.get("tenant") or "demo", actor)
    if role not in rule.roles:
        raise HTTPException(403, "Operacja niedostępna dla tej roli.")
    if method not in ("GET", "HEAD") and actor.get("reviewer"):
        raise HTTPException(403, "Audytor ma wyłącznie dostęp do odczytu.")
    caps = rule.gates
    if rule.guard == "dashboard":
        caps = ("portal.plans",) if role == "guest" else ("portal.plans", "portal.read")
    if rule.guard == "generated":
        cfg = core.get_config(platform, actor["tenant"], role)
        entry = next(
            (x for x in cfg["api"] if x["method"] == method and x["id"] == op), None
        )
        if entry is None:
            raise HTTPException(404, "Operacja jest niedostępna.")
        caps = (entry["capability"],)
    for cap in caps:
        core.require(platform, cap, actor)


def install(app, platform, identity, core):
    """Install after all routes and before startup. Unregistered paths never reach handlers."""
    policy = rules(platform)
    matchers = [
        (m, compile_path(p)[0], policy.get((m, p), DENY)) for m, p in _index(app)
    ]

    @app.middleware("http")
    async def authorize(request: Request, call_next):
        method, path = request.method, request.scope["path"]
        for m, pattern, rule in matchers:
            if m != method:
                continue
            match = pattern.fullmatch(path)
            if not match:
                continue
            if rule.guard == "deny":
                break
            fields = match.groupdict()
            if fields.get("platform", platform) != platform:
                return JSONResponse({"detail": "Niewłaściwa platforma."}, 403)
            if rule.guard in ("acl", "generated", "dashboard"):
                try:
                    actor = await invoke(identity.resolve, request)
                    if not actor or len(request.query_params.getlist("tenant")) > 1:
                        raise HTTPException(403, "Brak tożsamości.")
                    if request.query_params.get(
                        "tenant", actor.get("tenant")
                    ) != actor.get("tenant"):
                        if "platform" not in fields or actor.get("role") != "admin":
                            raise HTTPException(403, "Niewłaściwa firma.")
                        actor = dict(actor, tenant=request.query_params["tenant"])
                    await run_in_threadpool(
                        _authorize,
                        core,
                        platform,
                        actor,
                        rule,
                        fields.get("op"),
                        method,
                    )
                    if rule.recent:
                        await invoke(identity.require_recent, request, actor)
                except HTTPException as e:
                    return JSONResponse(
                        {"detail": e.detail}, e.status_code, headers=e.headers
                    )
            return await call_next(request)
        return JSONResponse({"detail": "Brak publicznej trasy."}, 404)

    return matrix(app, platform)
