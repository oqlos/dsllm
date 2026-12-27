---
{
  "schema": "wellmanifest.docs/document/v2",
  "id": "confirmed-phrases-and-scale",
  "kind": "analysis",
  "version": 1,
  "title": "W symulacji potwierdzone zdania podnoszą trafność listy z 74% do 87%",
  "status": "proposed",
  "owner": "oqlos/dsllm",
  "scope": "repository",
  "updated": "2026-12-27",
  "source_revision": "10f1090dd792be14af6c4676019708e984e57a65",
  "priority": "P1",
  "evidence": [
    "repo://oqlos/dsllm@10f1090dd792be14af6c4676019708e984e57a65/performance/evidence/confirmed-phrases-and-scale.json"
  ]
}
---

# W symulacji potwierdzone zdania podnoszą trafność listy z 74% do 87%

<!-- docs:section summary -->
## Cel i rezultat

Sprawdzamy, czy lista trzech operacji uczy się z odpowiedzi ludzi, oraz czy działa przy 10 000 operacji.

Recall@3 na zbiorze `dev`. Start: 5 przykładów na język.

| Prośby | Bez pomyłek | 5% pomyłek | 20% pomyłek |
|---|---|---|---|
| 0 | 74,3% | 74,3% | 74,3% |
| 500 | 77,7% | 77,6% | 77,2% |
| 2000 | 82,9% | 82,2% | 80,1% |
| 4000 | **86,6%** | 86,3% | 83,2% |

Zapamiętywanie działa i znosi drobne pomyłki. Samo nie wystarcza do celu 98%.

Przy 10 000 operacji mediana spadła ze 121 do 62 ms, a p95 z 302 do 180 ms. **Cel p95 poniżej 100 ms nadal nie jest osiągnięty.**

<!-- docs:section details -->
## Zakres i rozwiązanie

- **Co zapisujemy.** Zdanie, operację, język, kontekst, rewizję rejestru i pseudonim osoby. Zapis powstaje tylko z odpowiedzi, w której człowiek wybrał pokazaną operację. Decyzja modelu nie przechodzi.
- **Przegląd.** Zdanie jest gotowe do przeglądu po potwierdzeniu przez dwie osoby. Różne wybory dla tych samych słów to konflikt. Zmiana rejestru unieważnia zapis. Nic nie trafia do manifestu samo.
- **Duży katalog.** Najpierw szybki wybór 300 operacji w 128 wymiarach, potem dokładny pomiar tej krótkiej listy. Na 34 542 prawdziwych tekstach pierwsze miejsce zgadza się z pełnym rankingiem w 600 z 600 próśb, a pierwsza trójka w 599 z 600.
- **Odrzucone.** Zapis wektorów w jednym bajcie na wymiar zmieniał pierwszą trójkę w 3–7% próśb.
- **Lżejszy import.** Moduły decyzji nie ładują już serwera WWW. Brak FastAPI wykryło nowe CI w Fabless.

| Operacje | p50 | p95 | Pamięć procesu |
|---|---|---|---|
| 100 | 10 ms | 58 ms | 302 MB |
| 1000 | 26 ms | 207 ms | 333 MB |
| 10 000 | 62 ms | 180 ms | 516 MB |

<!-- docs:section validation -->
## Weryfikacja

- [Wszystkie liczby](../../performance/evidence/confirmed-phrases-and-scale.json), [testy rdzenia](../../performance/evidence/confirmed-phrases-core-tests.txt): 11 z 11 plików.
- Symulacja startuje od 74,3%, czyli od wartości z [poprzedniego raportu](CANDIDATE_RANKING_BENCHMARK.md).
- Zbioru `test` nie użyto.

<!-- docs:section risks -->
## Ryzyka i następny krok

- To symulacja na prośbach do asystenta domowego. Nie brali w niej udziału ludzie, a każde potwierdzenie wchodziło od razu, bez wymogu dwóch osób.
- Prośby, których operacji nie ma w pierwszej trójce, niczego nie uczą. Lista gubi więc trudne zdania.
- Zdania ludzi mogą zawierać dane osobowe. Plik musi zostać poza repozytorium, a przegląd ma je usuwać.
- Czasy mierzono przy obciążeniu komputera około 70, większym niż poprzednio. Szczególnie p95 zależy od innych programów.
- Następny krok: zebrać prawdziwe prośby w pilocie Fabless i powtórzyć pomiar czasu na wolnym komputerze.
- Wycofanie: usuń `confirmed_phrases.py`. Mały katalog nadal liczy się dokładnie, bez przesiewu.
