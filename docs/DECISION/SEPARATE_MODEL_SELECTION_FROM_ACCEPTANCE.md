---
{
  "schema": "wellmanifest.docs/document/v2",
  "id": "separate-model-selection-from-acceptance",
  "kind": "decision",
  "version": 1,
  "title": "Oddzielenie doboru modelu od odbioru wyniku",
  "status": "proposed",
  "owner": "oqlos/dsllm",
  "scope": "repository",
  "updated": "2026-12-30",
  "source_revision": "9f3b4d59776dfc6bfb060d97cb2d10b8d9fec883",
  "priority": "P2",
  "evidence": [
    "repo://oqlos/dsllm@9f3b4d59776dfc6bfb060d97cb2d10b8d9fec883/performance/evidence/advisory-benchmark.json",
    "repo://oqlos/dsllm@9f3b4d59776dfc6bfb060d97cb2d10b8d9fec883/performance/ranking_comparison_plan.json"
  ]
}
---

# Oddzielenie doboru modelu od odbioru wyniku

<!-- docs:section summary -->
## Cel i rezultat

Proponujemy dobór modelu osobno dla każdej roli, z możliwością rezygnacji. Każdy szkic wymaga niezależnej kontroli powiązania ze źródłem.

<!-- docs:section details -->
## Zakres i rozwiązanie

Zespół utrzymuje reguły oraz profile zasobów w wersjonowanym Registry. SubLLM pozostaje właścicielem tras. Zmiana modelu nie zmienia sprawy ani zakresu dostępu. Model otrzymuje wersjonowany wycinek DSL oraz słownik dopuszczalnych wyników. Odpowiedź wskazuje dowód lub zawiera pytanie. Nie wykonuje się operacji.

Wybór zależy od obsługiwanej modalności, języka, świeżości, jakości na danym typie zadania, pozostałego czasu i pamięci. Niedostępny lub zbyt wolny model można zastąpić mniejszym tylko po wcześniejszej kwalifikacji. Droga zdalna wymaga udokumentowanej funkcji dostawcy, zasad transferu i budżetu. Bez nich stosujemy widok lokalny lub pytanie.

Alternatywa jednego dużego modelu upraszcza konfigurację, ale miesza koszty widzenia, mowy i decyzji. Stała kaskada jest niewłaściwa dla poleceń jednoznacznych i krótkich terminów.

<!-- docs:section validation -->
## Weryfikacja

Przed adopcją porównać trasy na tych samych grupach i urządzeniach. Odrzucić wynik po zmianie rewizji. Odebrać osobno testy niewystarczającej pamięci, niedostępnego dostawcy i braku ceny. Status wdrożenia NOT_RUN.

<!-- docs:section risks -->
## Ryzyka i następny krok

Ryzyko to utrata ciągłości po zmianie modelu. Właściciel DSLLM utrzymuje stałe identyfikatory i poprzedni profil. W razie regresji wraca do tej wersji oraz prezentowania pytań.
