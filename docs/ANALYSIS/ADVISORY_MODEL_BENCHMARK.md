---
{
  "schema": "wellmanifest.docs/document/v2",
  "id": "advisory-model-benchmark",
  "kind": "analysis",
  "version": 1,
  "title": "Model d1 rozpoznaje więcej próśb bez nowych pomyłek, ale odpowiada 12 sekund",
  "status": "proposed",
  "owner": "oqlos/dsllm",
  "scope": "repository",
  "updated": "2026-12-30",
  "source_revision": "0615f8d6243d61baf96f702e69f1cf7f380aeaae",
  "priority": "P1",
  "evidence": [
    "repo://oqlos/dsllm@0615f8d6243d61baf96f702e69f1cf7f380aeaae/performance/evidence/candidate-ranking.json"
  ]
}
---

# Model d1 rozpoznaje więcej próśb bez nowych pomyłek, ale odpowiada 12 sekund

<!-- docs:section summary -->
## Cel i rezultat

Pytanie: czy model doradczy rozpozna więcej próśb niż tania reguła i nie zwiększy liczby pomyłek?

Oba modele dostały te same 150 próśb testowych: 132 znane i 18 spoza katalogu.

| Sposób | Rozpoznane / 132 | Zła operacja / 132 | Nieznane przyjęte / 18 | p50 | p95 |
|---|---|---|---|---|---|
| Tania reguła z progiem | 6 | 0 | 0 | 21 ms | 73 ms |
| **d1:2b z progiem** | **36** | **0** | **0** | 11,6 s | 36,1 s |
| d1:2b bez progu | 77 | 12 | 1 | 11,6 s | 36,1 s |
| Qwen3.5:4b bez progu | 83 | 28 | 6 | 0,7 s | 1,0 s |
| Pierwsza pozycja rankingu | 66 | 66 | 18 | 21 ms | 73 ms |

**d1 spełnia warunek jakości na tej próbie, a Qwen nie.** Próba jest mała, a d1 zbyt wolny. Decyzji bez pytania człowieka nadal nie włączamy.

<!-- docs:section details -->
## Zakres i rozwiązanie

- **Dane.** MASSIVE 1.1, zbiór `test` po polsku, angielsku i niemiecku, bez 1000 próśb na język użytych wcześniej. Pozostały 5922 prośby, w tym 5025 znanych.
- **Zadanie modelu.** Wybór jednej z pięciu pierwszych propozycji rankingu albo „żadna”. Kolejność propozycji jest losowa.
- **Próg.** Najmniejsza pewność, przy której najwyżej 1% próśb z `dev` ma złą operację. Dla d1 wyszło 0,94 na 90 prośbach. Qwen nie podaje pewności, więc nie da się dobrać mu progu.
- **Wcześniejszy wynik 15 ze 104** pochodzi z innego zbioru. Tutaj punktem odniesienia jest tania reguła.

Ranking bez modelu na 5025 znanych prośbach, przy 5 przykładach na język:

| Metoda | Recall@1 | Recall@3 | Recall@5 |
|---|---|---|---|
| Leksykalna | 44,4% | 63,5% | 70,6% |
| E5 | 51,3% | 72,6% | 80,2% |
| Połączona | 51,7% | 73,1% | 80,5% |

Model wybiera z pięciu propozycji, więc w około 20% próśb nie ma wśród nich dobrej odpowiedzi.

<!-- docs:section validation -->
## Weryfikacja

- [Wszystkie liczby i przedziały ufności](../../performance/evidence/advisory-benchmark.json). Skrypt: `performance/advisory_benchmark.py`.
- Tania reguła na wszystkich 5922 prośbach: 9,4% rozpoznanych, 0,7% złych operacji, 1,7% nieznanych przyjętych.
- Odpowiedź d1 na jedną prośbę spoza wspólnej próby pominięto, aby modele miały te same dane.

<!-- docs:section risks -->
## Ryzyka i następny krok

- Zero pomyłek na 132 prośbach dopuszcza do 2,8% pomyłek, a zero na 18 nieznanych do 17,6% (przedział 95%).
- d1 działał na procesorze mocno obciążonego komputera, Qwen na karcie graficznej. Czasów nie wolno porównywać jako cechy modeli.
- MASSIVE to prośby do asystenta domowego, a nie do naszych projektów.
- Produkcyjny d1 dwa razy nie odpowiedział w 60 s, dlatego użyto prywatnej kopii. Wyniku produkcji nie zmierzono.
- Następny krok: powtórzyć próbę d1 na co najmniej 300 nieznanych prośbach i na wolnej karcie graficznej.
- Wycofanie: usuń skrypt i raport. Kod produktu się nie zmienia.
