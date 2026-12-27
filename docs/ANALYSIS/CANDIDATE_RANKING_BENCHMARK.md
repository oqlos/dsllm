---
{
  "schema": "wellmanifest.docs/document/v2",
  "id": "candidate-ranking-benchmark",
  "kind": "analysis",
  "version": 1,
  "title": "Wspólny ranking znajduje operację w trzech propozycjach w 82% próśb",
  "status": "proposed",
  "owner": "oqlos/dsllm",
  "scope": "repository",
  "updated": "2026-12-27",
  "source_revision": "08dca19bd849a2238e13932c54c460571ac63161",
  "priority": "P0",
  "evidence": [
    "repo://oqlos/dsllm@08dca19bd849a2238e13932c54c460571ac63161/performance/evidence/candidate-ranking.json"
  ]
}
---

# Wspólny ranking znajduje operację w trzech propozycjach w 82% próśb

<!-- docs:section summary -->
## Cel i rezultat

Człowiek widzi najwyżej trzy operacje i odpowiedź „żadna z powyższych”. Kolejność ustala jeden ranking złożony z leksykalnego uri-router-rs i E5.

Wynik na 3000 próśb, których nikt z nas nie napisał (1000 na język, 50 operacji):

| Miara | Cel | 5 przykładów na język | 20 przykładów na język |
|---|---|---|---|
| Recall@1 | – | 50,7% | 62,4% |
| Recall@3 | 98% | 72,9% | **81,7%** |
| Recall@5 | – | 79,8% | 86,3% |
| Trafność decyzji bez pytania | 99% | 40 z 44 | 84 z 90 |
| Nieznane prośby przyjęte błędnie | 0 | 4 z 387 | 4 z 387 |
| Sesja zakończona poprawnie | 95% | 76,2% | 83,9% |
| Pytania na prośbę | ≤ 1 | 0,99 | 0,97 |

**Cele jakości nie są osiągnięte.** Decyzji bez pytania nie włączamy: zawsze pytamy człowieka.

<!-- docs:section details -->
## Zakres i rozwiązanie

- **Dane.** MASSIVE 1.1 (Amazon, CC BY 4.0): polski, angielski, niemiecki. Dziesięciu intencji celowo nie ma w katalogu.
- **Wybór metody na `dev`.** Porównano BM25, TF-IDF słów, n-gramy, uri-router-rs, E5, RRF i sumę ocen. Przyjęto RRF, w którym E5 liczy się podwójnie i bierze średnią z trzech najbliższych tekstów.
- **Najwięcej dają przykłady.** Recall@3 na `dev` dla najlepszego RRF: 74% przy 5 przykładach, 85% przy 20, 90% przy 50, 92% przy 100. Różnice między metodami łączenia wynoszą 1–3 punkty.
- **Suma dwóch list** po trzy pozycje dała 85,2%, ale pokazuje do sześciu opcji. To nie jest wynik jednej listy.
- **Odpowiedź człowieka:** kliknięcie, numer albo słowa („druga opcja”, „the second one”, „keine davon”). Niejasna odpowiedź niczego nie wybiera. Zmiana katalogu unieważnia pytanie.
- **Lekki tokenizer.** Te same tokeny w 49 563 z 49 563 próśb. Ta sama kolejność i oceny w 201 z 201 porównanych rankingów.

| Operacje | p50 | p95 | p99 | Pamięć procesu |
|---|---|---|---|---|
| 100 | 7 ms | 14 ms | 21 ms | 319 MB |
| 1000 | 15 ms | 29 ms | 46 ms | 352 MB |
| 10 000 | 121 ms | **302 ms** | 517 ms | 559 MB |

Wybór człowieka jest tylko wskazaniem operacji. Uprawnienia i zgody sprawdza wykonawca.

<!-- docs:section validation -->
## Weryfikacja

- [Wszystkie liczby, przedziały ufności i wybór na `dev`](../../performance/evidence/candidate-ranking.json), [testy rdzenia](../../performance/evidence/candidate-core-tests.txt): 10 z 10 plików.
- Metoda i reguła progu trafiły do commita `3179818` przed jedynym odczytem zbioru `test`.
- Skala używa sztucznego katalogu i indeksu z dockuri/uri-router-rs#5. Mówi o czasie, nie o jakości.

<!-- docs:section risks -->
## Ryzyka i następny krok

- MASSIVE to prośby do asystenta domowego, a nie do naszych projektów. Część jego intencji się pokrywa.
- „Sesja zakończona poprawnie” zakłada, że człowiek rozpozna swoją operację na liście. Ludzi nie badano.
- Rozpoznawanie mowy nie było testowane, tylko tekst odpowiedzi.
- Czasy pochodzą z komputera o obciążeniu 45–75. Przy 10 000 operacji czas zużywa głównie mnożenie 110 000 wektorów.
- Zbiór `test` jest już zużyty. Następna zmiana metody wymaga nowego.
- Następny krok: zapisywać zdania potwierdzone przez człowieka jako kandydatów na przykłady, związane z rewizją rejestru, językiem i kontekstem. Do manifestu trafiają po przeglądzie.
- Wycofanie: usuń dwa moduły `candidate_*`. Kaskada i adapter się nie zmieniają.
