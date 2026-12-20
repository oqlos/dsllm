"""Trusted catalog. Public labels and workflow steps never contain credentials."""

from __future__ import annotations

PROJECTS = {
    "wdrozenia": ("wdrozenie.pl", "wdrozenie", "portal"),
    "application": ("application.pl", "application-pl", "studio"),
    "szybkawycena": ("szybkawycena.pl", "szybkawycena", "platform"),
}
ROLES = ("guest", "customer", "business", "partner", "admin")
SIGNED = set(ROLES[1:])
# A tenant cannot add privileges beyond these ceilings, even by replacing a DSL file.
COMMON = {
    "home.read": set(ROLES),
    "core.admin": {"admin"},
    "ai.use": SIGNED,
    "flow.read": set(ROLES),
    "flow.request": SIGNED,
}
CAPS = {
    "wdrozenia": {
        **COMMON,
        "portal.read": SIGNED,
        "portal.plans": set(ROLES),
        "portal.media": SIGNED,
        "portal.links": {"admin", "partner"},
        "portal.stats": {"partner", "admin", "business"},
        "portal.orders": {"business"},
        "portal.sign": {"business"},
        "portal.pay": {"business"},
        "portal.settle": {"admin"},
        "billing.read": {"business", "admin", "partner"},
        "payments.read": {"business", "admin"},
        "settlements.read": {"partner", "admin"},
    },
    "application": {
        **COMMON,
        "deployments.read": {"business", "admin"},
        "deployments.write": {"admin"},
        "versions.read": {"business", "admin"},
        "integrations.read": {"business", "admin"},
    },
    "szybkawycena": {
        **COMMON,
        "projects.read": SIGNED,
        "projects.write": {"customer"},
        "offers.read": SIGNED,
        "orders.read": SIGNED,
        "business.read": {"business", "admin"},
        "business.write": {"business", "admin"},
    },
}

THEMES = {
    "wdrozenia": ("wdrozenie.pl", "#10654E", "Polecaj wdrożenia i sprawdzaj rozliczenia."),
    "application": ("application.pl", "#244DA0", "Przygotuj wersję aplikacji dla swojej firmy."),
    "szybkawycena": (
        "SzybkaWycena",
        "#096749",
        "Opisz pomysł, dodaj zdjęcie lub wybierz gotowy projekt.",
    ),
}
HEAD = ("home", "Start", "home.read")
END = ("settings", "Ustawienia", "core.admin")
TABS = {
    "wdrozenia": [
        HEAD,
        ("links", "Linki", "portal.links"),
        ("stats", "Statystyki", "portal.stats"),
        ("offers", "Oferty", "portal.plans"),
        ("contracts", "Umowy", "billing.read"),
        ("invoices", "Faktury", "billing.read"),
        ("payments", "Płatności", "payments.read"),
        ("settlements", "Rozliczenia", "settlements.read"),
        ("media", "Media", "portal.media"),
        END,
    ],
    "application": [
        HEAD,
        ("deployments", "Wdrożenia", "deployments.read"),
        ("versions", "Wersje", "versions.read"),
        ("integrations", "Integracje", "integrations.read"),
        END,
    ],
    "szybkawycena": [
        HEAD,
        ("projects", "Projekty", "projects.read"),
        ("offers", "Oferty", "offers.read"),
        ("orders", "Zamówienia", "orders.read"),
        ("business", "Firma", "business.read"),
        END,
    ],
}
# id, label, priority (1 urgent), dependencies, capability, explanation, review prompt.
STEPS = {
    "wdrozenia": [
        (
            "referral",
            "Polecenie",
            2,
            [],
            "portal.links",
            "Partner przekazuje link do wyceny. Samo kliknięcie nie prowadzi do wypłaty.",
            "Przed udostępnieniem sprawdź odbiorcę, adres i zasady przypisania polecenia.",
        ),
        (
            "quote",
            "Wybór oferty",
            1,
            [],
            "portal.orders",
            "Firma porównuje dostępne pakiety i ustala cenę wdrożenia.",
            "Sprawdź zakres prac, kwotę, koszty dodatkowe i termin.",
        ),
        (
            "contract",
            "Umowa i podpis",
            1,
            ["quote"],
            "portal.sign",
            "Osoba reprezentująca firmę sprawdza ofertę, wersję umowy i dane stron przed podpisaniem.",
            "Sprawdź umocowanie, sposób podpisania, warunki odbioru, odstąpienia i prawa do materiałów. Wyjaśnienie nie rozstrzyga skuteczności podpisu.",
        ),
        (
            "invoice",
            "Faktura",
            1,
            ["contract"],
            "billing.read",
            "Sprzedawca przygotowuje dokument sprzedaży dla zatwierdzonego zlecenia.",
            "Sprawdź dane nabywcy, numer dokumentu i odpowiedź systemu fakturowego. Podgląd nie potwierdza przyjęcia przez KSeF.",
        ),
        (
            "payment",
            "Płatność",
            1,
            ["invoice"],
            "portal.pay",
            "Firma opłaca właściwy dokument. Status rozliczenia zależy od potwierdzenia płatności.",
            "Zweryfikuj kwotę i odbiorcę przed zapłatą. Sprawdź stan przed ponowieniem.",
        ),
        (
            "settlement",
            "Rozliczenie partnera",
            2,
            ["referral", "payment"],
            "portal.settle",
            "Operator rozlicza kwalifikujące się polecenie na zasadach współpracy.",
            "Sprawdź podstawę wyliczenia prowizji, warunki zwrotu i identyfikator rozliczenia.",
        ),
    ],
    "application": [
        (
            "scope",
            "Zakres wdrożenia",
            1,
            [],
            "deployments.read",
            "Właściciel określa domenę, dostępy, kanały i grupy odbiorców.",
            "Uzgodnij zakres danych i właściciela domeny.",
        ),
        (
            "profile",
            "Profil firmy",
            1,
            ["scope"],
            "deployments.write",
            "Administrator zatwierdza schemat interfejsu i uprawnień.",
            "Sprawdź ograniczenia dla każdej roli oraz obsługę gościa.",
        ),
        (
            "integration",
            "Integracje",
            2,
            ["scope"],
            "integrations.read",
            "Operator weryfikuje połączenia z kontami dostawców.",
            "Korzystaj wyłącznie z dostępów przewidzianych dla danej firmy.",
        ),
        (
            "build",
            "Wersja aplikacji",
            1,
            ["profile", "integration"],
            "deployments.write",
            "Z zatwierdzonego profilu powstają pliki PWA, APK, EXE i DEB.",
            "Sprawdź adres API, sumy plików i podpisy przed instalacją.",
        ),
        (
            "release",
            "Odbiór wdrożenia",
            1,
            ["build"],
            "versions.read",
            "Firma potwierdza działanie aplikacji przed udostępnieniem jej odbiorcom.",
            "Ustal kryteria odbioru, sposób wycofania zmian i odtworzenia danych.",
        ),
    ],
    "szybkawycena": [
        (
            "idea",
            "Pomysł",
            1,
            [],
            "home.read",
            "Klient wskazuje przykład, plik lub opis potrzeby.",
            "Usuń z materiałów zbędne dane prywatne.",
        ),
        (
            "project",
            "Projekt",
            1,
            ["idea"],
            "projects.read",
            "Klient zapisuje wymiary projektu, wybrane materiały i wersję pliku.",
            "Potwierdź jednostki, tolerancje i wersję przekazaną wykonawcy.",
        ),
        (
            "quote",
            "Wycena",
            1,
            ["project"],
            "offers.read",
            "Klient sprawdza cenę, termin i zakres oferty.",
            "Porównaj taki sam zakres, uwzględniając dostawę i ewentualny montaż.",
        ),
        (
            "order",
            "Zamówienie",
            1,
            ["quote"],
            "orders.read",
            "Klient zamawia wybrany wariant i śledzi zmiany statusu.",
            "Sprawdź kwotę i warunki płatności.",
        ),
        (
            "receipt",
            "Odbiór",
            2,
            ["order"],
            "orders.read",
            "Po otrzymaniu zamówienia klient potwierdza odbiór i może je ocenić.",
            "Zweryfikuj zgodność z projektem przed potwierdzeniem.",
        ),
    ],
}

# All methods and capabilities originate in trusted code. No actions are imported from DSL.
ACTIONS = {
    "roadmap": ("GET", "flow.read", "Pokaż plan działania"),
    "check": ("POST", "flow.read", "Sprawdź kolejność kroków"),
    "requests": ("GET", "flow.request", "Wyświetl własne zgłoszenia"),
    "submit": ("POST", "flow.request", "Zapisz prywatne zgłoszenie dotyczące kroku"),
}


def grants(platform):
    return {
        role: sorted(key for key, roles in CAPS[platform].items() if role in roles)
        for role in ROLES
    }


def default_profile(platform):
    from copy import deepcopy

    name, color, tagline = THEMES[platform]
    return {
        "schema": "dsllm.app/1",
        "platform": platform,
        "name": name,
        "color": color,
        "tagline": tagline,
        "tabs": [dict(id=i, label=l, capability=c, enabled=True) for i, l, c in TABS[platform]],
        "steps": [
            dict(
                id=i, label=l, priority=p, requires=deepcopy(d), capability=c, description=x, risk=r
            )
            for i, l, p, d, c, x, r in STEPS[platform]
        ],
        "roles": grants(platform),
        "api": [dict(id=k, action=k) for k in ACTIONS],
    }
