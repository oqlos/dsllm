---
{
  "schema": "wellmanifest.docs/document/v2",
  "id": "decision-score-validation",
  "kind": "bugfix",
  "version": 1,
  "title": "Decyzja bez poprawnej pewności jest wstrzymywana",
  "status": "proposed",
  "owner": "oqlos/dsllm",
  "scope": "repository",
  "updated": "2026-12-27",
  "source_revision": "d6ebe0e62234d5bfba9055262f185a5609e39759",
  "priority": "P1",
  "evidence": ["https://github.com/oqlos/dsllm/pull/19"]
}
---

# Decyzja bez poprawnej pewności jest wstrzymywana

<!-- docs:section summary -->
## Cel i rezultat

Model, który zwrócił pewność `NaN`, dostawał w Pythonie wynik `choice` z pewnością 1.0. Próg nie działał. Po poprawce taki wynik to `noul`, czyli wstrzymanie decyzji z podanym powodem. Python (`core/dsllm/decision_interface.py`) i JavaScript (`js/portable-compiler.mjs`) stosują te same reguły.

<!-- docs:section details -->
## Zmiana zgodności

Schemat pozostaje `oqlos.dsllm.decision/v1`, bez nowych pól. Doszły trzy wartości `reason`:

| `reason` | Kiedy |
|---|---|
| `invalid_score` | pewność nie jest liczbą od 0 do 1, także przy progu 0 |
| `stale_registry` | odpowiedź podaje inny `registry_sha256` niż zapytanie |
| `backend_failed` | model zgłosił wyjątek (tylko Python) |

Odbiorca, który ma zamkniętą listę powodów, musi je dopisać. Zachowanie jest ostrzejsze w tych przypadkach:

| Wejście | Przedtem | Teraz |
|---|---|---|
| `NaN`, `Infinity`, `true` lub 5 jako pewność | wybór z pewnością 1.0 (Python) | `invalid_score` |
| `"0.9"` jako tekst | wybór | `invalid_score` |
| `10**1000` | wyjątek `OverflowError` | `invalid_score` |
| próg `NaN` w JavaScript | każdy wybór przechodził | wyjątek `RangeError` |
| skrót rejestru bez zapisu szesnastkowego | przyjęty | błąd zapytania |
| identyfikator operacji, który nie jest tekstem | zamieniany na tekst | błąd zapytania |
| puste zapytanie, zły katalog lub skrót w JavaScript | bez kontroli | błąd zapytania |

Katalog nadal ma od 1 do 64 różnych identyfikatorów. Wynik `choice` nie daje prawa wykonania operacji.

<!-- docs:section validation -->
## Weryfikacja

`python3 core/tests/test_portable_decision.py` uruchamia te same przypadki w Pythonie i w Node. Test nie przechodzi na poprzedniej wersji kodu. Pozostałe pliki w `core/tests` przechodzą.

Odbiorców szukano 27 grudnia 2026 przez `git grep` w `HEAD` 1303 lokalnych repozytoriów. Interfejsu używa tylko `oqlos/dsllm`. Nie sprawdzono innych gałęzi ani repozytoriów, których nie ma na tym komputerze.

<!-- docs:section risks -->
## Ryzyka i następny krok

Kontrakt v1 nie ma terminu ważności decyzji. `stale_registry` wykrywa zmianę rejestru tylko wtedy, gdy odpowiedź podaje jego skrót. Wykonawca musi przed działaniem sam porównać skrót z aktualnym rejestrem i sprawdzić uprawnienia.

Cofnięcie zmiany przywraca przyjmowanie błędnej pewności, więc należy raczej poprawić model lub jego adapter.
