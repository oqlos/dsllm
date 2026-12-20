"""Versioned presentation and workflow DSL. The server alone controls action semantics."""

from __future__ import annotations

import re
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator, field_validator
from .catalog import ACTIONS, CAPS, PROJECTS, ROLES, STEPS, TABS, grants

Platform = Literal["wdrozenia", "application", "szybkawycena"]
Role = Literal["guest", "customer", "business", "partner", "admin"]
Id = Annotated[str, Field(pattern=r"^[a-z][a-z0-9-]{0,40}$")]
Cap = Annotated[str, Field(pattern=r"^[a-z][a-z0-9.-]{0,63}$")]
Tenant = Annotated[str, Field(pattern=r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$")]
Label = Annotated[str, Field(min_length=1, max_length=80)]
Sentence = Annotated[str, Field(min_length=1, max_length=450)]
Revision = Annotated[int, Field(ge=1, le=2147483647)]


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, str_strip_whitespace=True)

    @field_validator("*", mode="after")
    @classmethod
    def text_safe(cls, v):
        if isinstance(v, str) and re.search(
            r"[<>\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]|(?:sk-or-|Bearer\s|-----BEGIN .* KEY|(?:password|token|secret|hasło|api_key)\s*[:=])",
            v,
            re.I,
        ):
            raise ValueError("Podaj sam tekst, bez danych logowania.")
        return v


class Tab(Model):
    id: Id
    label: Label
    capability: Cap
    enabled: bool = True


class Step(Model):
    id: Id
    label: Label
    priority: int = Field(ge=1, le=5)
    requires: list[Id] = Field(max_length=32)
    capability: Cap
    description: Sentence
    risk: Sentence


class Operation(Model):
    id: Id
    action: Id


def ordered(steps):
    """Priority then configured index, but only among nodes already ready."""
    pending = {s["id"]: s for s in steps}
    result = []
    while pending:
        available = [s for s in pending.values() if not set(s["requires"]).intersection(pending)]
        if not available:
            raise ValueError("Zależności kroków tworzą cykl.")
        row = min(available, key=lambda s: s["priority"])
        result.append(pending.pop(row["id"]))
    return result


class Profile(Model):
    spec: Literal["dsllm.app/1"] = Field(alias="schema")
    platform: Platform
    name: Label
    color: str = Field(pattern=r"^#[0-9A-Fa-f]{6}$")
    tagline: Sentence
    tabs: list[Tab] = Field(min_length=1, max_length=32)
    roles: dict[Role, list[Cap]] = Field(max_length=5)
    steps: list[Step] = Field(min_length=1, max_length=32)
    api: list[Operation] = Field(max_length=20)

    @model_validator(mode="after")
    def consistent(self):
        p = self.platform
        fixed_tabs = {x[0]: x[2] for x in TABS[p]}
        fixed_steps = {x[0]: x for x in STEPS[p]}
        for rows in self.tabs, self.steps, self.api:
            if len({s.id for s in rows}) != len(rows):
                raise ValueError("Identyfikatory muszą być unikalne.")
        if {s.id for s in self.tabs} != set(fixed_tabs):
            raise ValueError("Zakładki można wyłączyć przez enabled.")
        for t in self.tabs:
            if t.capability != fixed_tabs[t.id]:
                raise ValueError("Zakładka ma stałe powiązanie z uprawnieniem.")
            if t.id in ("home", "settings") and not t.enabled:
                raise ValueError("Nie można wyłączyć nawigacji podstawowej.")
        ceiling = grants(p)
        if set(self.roles) != set(ROLES) or set(self.roles["admin"]) != set(ceiling["admin"]):
            raise ValueError("Zachowaj pełne uprawnienia administratora i wszystkie role.")
        for role, rights in self.roles.items():
            if (
                len(rights) != len(set(rights))
                or not set(rights) <= set(ceiling[role])
                or "home.read" not in rights
            ):
                raise ValueError(f"Niedozwolony zakres roli {role}.")
        ids = {s.id for s in self.steps}
        if not set(fixed_steps) <= ids:
            raise ValueError("Brakuje wymaganych etapów platformy.")
        for s in self.steps:
            if s.capability not in CAPS[p] or s.capability == "core.admin":
                raise ValueError("Niedozwolona funkcja kroku.")
            if not set(s.requires) <= ids or len(s.requires) != len(set(s.requires)):
                raise ValueError("Sprawdź zależności kroku.")
            if ref := fixed_steps.get(s.id):
                if s.capability != ref[4] or not set(ref[3]) <= set(s.requires):
                    raise ValueError(f"Zachowaj uprawnienie i wymagane poprzedniki kroku {s.id}.")
        ordered([s.model_dump() for s in self.steps])
        for route in self.api:
            if route.action not in ACTIONS or route.id in {
                "admin",
                "core",
                "settings",
                "auth",
                "shell",
                "login",
                "logout",
                "config",
                "explain",
            }:
                raise ValueError("Wybierz działanie z wbudowanego rejestru.")
        return self

    def export(self):
        return self.model_dump(by_alias=True)


class Update(Model):
    draft: dict
    revision: Revision
    note: Sentence = "Publikacja profilu"


class Rollback(Model):
    revision: Revision
    target: Revision


class Proposal(Model):
    text: str = Field(min_length=1, max_length=2000)
    use_llm: bool = False


class Check(Model):
    done: list[Id] = Field(default_factory=list, max_length=32)


class Submission(Model):
    step: Id
    message: Sentence
    key: str = Field(min_length=8, max_length=80, pattern=r"^[A-Za-z0-9_-]+$")


def names(platform, tenant):
    domain, org, repo = PROJECTS[platform]
    path = "/".join([domain, org, repo, tenant])
    return {
        "scope": "scope://" + path,
        "service": "service://" + path + "/api",
        "urn": f"urn:dsllm:{org}:{repo}:{tenant}:profile",
    }
