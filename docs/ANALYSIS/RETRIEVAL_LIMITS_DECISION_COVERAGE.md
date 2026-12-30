---
{
  "schema": "wellmanifest.docs/document/v2",
  "id": "retrieval-limits-decision-coverage",
  "kind": "analysis",
  "version": 1,
  "title": "Jak wyszukiwanie ogranicza trafność wyboru operacji",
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

# Jak wyszukiwanie ogranicza trafność wyboru operacji

<!-- docs:section summary -->
## Cel i rezultat

Cel to 90% poprawnych rozstrzygnięć wśród wszystkich znanych próśb. Na historycznej próbie MASSIVE trafność selektora ograniczonego do pięciu wyników ma górną granicę 80,5%.

<!-- docs:section details -->
## Zakres i rozwiązanie

Fakty. Poprawna operacja znalazła się w pierwszej piątce w 4047 z 5025 znanych przypadków. Brakowało jej 978 razy. E5 uzyskał 4032 trafienia. Różnica 15 trafień netto nie wystarcza do ustalenia istotności bez par wyników.

Na odrębnej próbie 132 znanych i 18 nieznanych próśb d1:2b z progiem rozpoznał 36 znanych. Zrezygnował w 96 przypadkach. Qwen3.5:4b bez progu rozpoznał 83, pomylił 28 i przyjął 6 nieznanych. Sprzęt i zasady odmowy były inne.

Hipoteza. Ranking łączący zapytania leksykalne i semantyczne, z ponowną oceną dziesięciu pozycji, może poprawić wynik. Przy 97% warunkowo trafnych wskazań potrzeba co najmniej 92,784% pokrycia. Odmowy wliczamy do mianownika.

<!-- docs:section validation -->
## Weryfikacja

Metoda to odczyt performance/evidence/advisory-benchmark.json i porównanie z performance/ranking_comparison_plan.json. Projektowe R0–R4 i V1 mają status NOT_RUN. Wymagany jest wspólny zbiór, niezależne etykiety, ocena na zamrożonym teście i kontrola każdego języka.

<!-- docs:section risks -->
## Ryzyka i następny krok

Właściciel DSLLM powinien najpierw odebrać korpus i plan. Dane domowego asystenta nie rozstrzygają jakości w projektach. Do czasu nowych wyników pozostają reguły i pytanie do użytkownika. Nie zmieniono tras ani uprawnień.
