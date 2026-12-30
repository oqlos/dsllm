---
{
  "schema": "wellmanifest.docs/document/v2",
  "id": "ranking-comparison-specification",
  "kind": "analysis",
  "version": 1,
  "title": "Porównanie E5, Qwen3 Embedding i rerankera: dane i kryteria ustalone przed pomiarem",
  "status": "proposed",
  "owner": "oqlos/dsllm",
  "scope": "repository",
  "updated": "2026-12-30",
  "source_revision": "3d25be29be26581471cd84df5b34e71d5c838eae",
  "priority": "P1",
  "evidence": [
    "repo://oqlos/dsllm@3d25be29be26581471cd84df5b34e71d5c838eae/performance/evidence/advisory-benchmark.json",
    "repo://oqlos/dsllm@3d25be29be26581471cd84df5b34e71d5c838eae/performance/evidence/candidate-ranking.json"
  ]
}
---

# Porównanie E5, Qwen3 Embedding i rerankera: dane i kryteria ustalone przed pomiarem

<!-- docs:section summary -->
## Cel i rezultat

Pytanie: czy Qwen3 Embedding 0.6B albo reranker lepiej wybiera operacje niż obecny ranking z E5?

**Żaden model nie został uruchomiony (NOT_RUN).** Ten plan ustala dane i kryteria. Start wymaga:

1. odebranego zbioru danych,
2. odebranego planu,
3. zapisanych wersji i licencji,
4. polecenia właściciela.

Najpierw ranking, bo właściwa operacja jest dziś w pierwszej piątce w 80,5% próśb. Model wybierający z tej piątki tego nie przekroczy.

<!-- docs:section details -->
## Zakres i rozwiązanie

**Dane.** Potrzebny jest nowy zbiór. Zbiór `test` MASSIVE został już odczytany w całości i dotyczy asystenta domowego.

- Prośby napisali ludzie w naszych projektach, po polsku, angielsku i niemiecku. Bez sekretów i danych osobowych.
- Etykiety nadają niezależnie dwie osoby, które nie widzą wyników rankingu. Spór rozstrzyga trzecia.
- Prośba może mieć kilka poprawnych operacji. Niejednoznaczne liczymy osobno.
- Nieznane obejmują cztery rodzaje: bliskie katalogowi, z innej dziedziny, złożone z kilku operacji i niebędące poleceniem.
- Parafrazy i tłumaczenia jednej prośby tworzą grupę. Grupa i autor trafiają tylko do jednej części.
- Teksty zostają lokalnie. W repozytorium są tylko liczby i skrót SHA-256.

| Część | Zastosowanie | Minimum grup |
|---|---|---|
| przykłady, `dev` | katalog, wybór ustawień | – |
| kalibracja | próg przyjęcia | 1000 nieznanych |
| test | jeden odczyt | 1500 znanych, 1022 nieznane |

**Kolejność.**

1. Ranking leksykalny, E5 i Qwen3 Embedding, osobno i w połączeniu.
2. Reranker na dziesięciu propozycjach lepszego połączenia.
3. Model generatywny dopiero wtedy, gdy dolna granica Recall@5 osiągnie 90% i właściciel to zleci.

**Równe warunki.** Wszystkie metody dostają te same prośby, opisy operacji i przykłady (5, 20 i 50 na język, trzy losowania), tę samą liczbę prób ustawień na `dev` i ten sam komputer.

<!-- docs:section validation -->
## Weryfikacja

Kryteria w postaci danych: [plan porównania](../../performance/ranking_comparison_plan.json).

| Miara | Warunek |
|---|---|
| Recall@3 przy 20 przykładach (główna) | zysk co najmniej 3 punkty, dolna granica zysku powyżej 0 |
| Nieznane przyjęte bez pytania | górna granica najwyżej 1% |
| Trafność przyjętych | dolna granica co najmniej 99% |
| Każdy język osobno | strata najwyżej 3 punkty |
| Czas rankingu p95 | najwyżej 500 ms |

- Przedziały są dwustronne, 95%, metodą Cloppera-Pearsona. Liczymy jedną prośbę z grupy.
- Metody porównujemy parami na tych samych prośbach (test McNemara, poprawka Holma).
- Próg wybieramy tą samą regułą dla każdej metody, tylko na kalibracji. Metoda bez pewności odpowiedzi nie przyjmuje niczego sama.

Ile nieznanych próśb potrzeba, aby potwierdzić granicę:

| Granica | 0 błędów | 1 błąd | 4 błędy |
|---|---|---|---|
| 1% | 368 | 555 | 1022 |
| 0,1% | 3688 | 5570 | 10 239 |

Dotychczasowe 0 błędów na 18 prośbach dopuszcza 18,5%.

<!-- docs:section risks -->
## Ryzyka i następny krok

- 1500 znanych próśb wykrywa różnicę 3 punktów z mocą 80%, jeśli metody różnią się wynikiem w około 15% próśb.
- Danych, zwłaszcza niemieckich, może zabraknąć. Zbyt mały zbiór oznacza wynik UNKNOWN.
- Czasy mierzymy tylko wtedy, gdy obciążenie jest niższe niż liczba rdzeni.
- Wynik nie daje zgody na wykonanie operacji ani na wdrożenie.
- Następny krok: właściciel wskazuje źródła próśb i osoby do etykiet oraz akceptuje progi.
- Wycofanie: usuń ten dokument i plan.
