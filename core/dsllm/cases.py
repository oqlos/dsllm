"""Pin the sales workflow at order creation and record confirmations in the order transaction.

Only server-side adapters may call these functions. No HTTP request accepts a process, a
list of completed steps, an adapter identifier or a connector receipt as a state change.
"""

from __future__ import annotations

from fastapi import HTTPException

from .engine import canonical, digest, stamp, validate_tenant

ADAPTERS = {
    "referral": ("partner",),
    "quote": ("portal",),
    "contract": ("signature",),
    "invoice": ("wfirma",),
    "payment": ("stripe", "payu", "p24"),
    "settlement": ("accounting",),
}


def sales_steps(cfg, provider="stripe"):
    """Build only executable sale steps. Extra informational steps may still be displayed."""
    steps = {
        step["id"]: {
            "priority": step["priority"],
            "requires": list(step["requires"]),
            "adapter": provider if step["id"] == "payment" else ADAPTERS[step["id"]][0],
        }
        for step in cfg["steps"]
        if step["id"] in ADAPTERS
    }
    # The portal records a referral, if present, before the quote. Only add
    # dependencies which an existing adapter can provide by that point.
    completed = set()
    for name in ADAPTERS:
        if name not in steps or not set(steps[name]["requires"]) <= completed:
            raise HTTPException(
                409, "Krok sprzedaży wymaga brakującego lub późniejszego potwierdzenia."
            )
        completed.add(name)
    return steps


def pin(core, tenant: str, case_id: str, provider: str = "stripe") -> dict:
    """Snapshot revisions and dependencies without copying the ACL or the customer's data."""
    validate_tenant(tenant)
    if provider not in ADAPTERS["payment"]:
        raise HTTPException(422, "Nieznany operator płatności.")
    cfg = core.full("wdrozenia", tenant)
    steps = sales_steps(cfg, provider)
    header = {
        "schema": "dsllm.case/1",
        "platform": cfg["platform"],
        "tenant": tenant,
        "revision": cfg["revision"],
        "profile_sha256": digest(
            canonical({k: v for k, v in cfg.items() if k not in ("revision", "tenant")})
        ),
        "case_sha256": digest(str(case_id)),
        "steps": steps,
    }
    return dict(header, sha256=digest(canonical(header)), receipts={})


def _validate(process, step):
    bad = HTTPException(409, "Niespójna specyfikacja lub historia sprawy.")
    if step not in ADAPTERS or not isinstance(process, dict):
        raise bad
    if (
        process.get("schema") != "dsllm.case/1"
        or not isinstance(process.get("steps"), dict)
        or set(process["steps"]) != set(ADAPTERS)
    ):
        raise bad
    header = {k: v for k, v in process.items() if k not in ("sha256", "receipts")}
    if digest(canonical(header)) != process.get("sha256"):
        raise bad
    receipts = process.get("receipts")
    if not isinstance(receipts, dict):
        raise bad
    for name, value in receipts.items():
        if (
            name not in ADAPTERS
            or not isinstance(value, dict)
            or value.get("adapter") not in ADAPTERS[name]
            or value.get("adapter") != process["steps"][name]["adapter"]
            or not set(process["steps"][name]["requires"]) <= receipts.keys()
            or not isinstance(value.get("sha256"), str)
            or len(value["sha256"]) != 64
        ):
            raise bad


def ready(process: dict, step: str) -> bool:
    """True for an unconfirmed step with all prerequisites confirmed."""
    _validate(process, step)
    return (
        step not in process["receipts"]
        and set(process["steps"][step]["requires"]) <= process["receipts"].keys()
    )


def confirm(process: dict, step: str, adapter: str, evidence: str) -> dict:
    """Append one provider receipt. The caller persists the returned process with its order."""
    _validate(process, step)
    if adapter not in ADAPTERS[step] or adapter != process["steps"][step]["adapter"]:
        raise HTTPException(403, "Źródło nie może potwierdzić tego kroku.")
    if not isinstance(evidence, str) or not evidence.strip() or len(evidence) > 4096:
        raise HTTPException(422, "Brak identyfikatora dowodu.")
    sha = digest(canonical([process["sha256"], step, adapter, evidence]))
    old = process["receipts"].get(step)
    if old:
        if old["sha256"] != sha:
            raise HTTPException(409, "Krok ma inne potwierdzenie.")
        return process
    if not ready(process, step):
        raise HTTPException(409, "Brakuje potwierdzonych poprzedników kroku.")
    process["receipts"][step] = {"adapter": adapter, "sha256": sha, "at": stamp()}
    return process
