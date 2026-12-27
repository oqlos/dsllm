---
{
  "schema": "wellmanifest.docs/document/v2",
  "id": "decision-cascade-benchmark",
  "kind": "analysis",
  "version": 1,
  "title": "Tanie etapy decyzji są bezpieczne, ale rozpoznają za mało próśb",
  "status": "proposed",
  "owner": "oqlos/dsllm",
  "scope": "repository",
  "updated": "2026-12-27",
  "source_revision": "554f1ef49cf546c917ba02312d6b93ab84397254",
  "priority": "P1",
  "evidence": ["repo://oqlos/dsllm@554f1ef49cf546c917ba02312d6b93ab84397254/performance/evidence/decision-cascade.json"]
}
---

# Tanie etapy decyzji są bezpieczne, ale rozpoznają za mało próśb

<!-- docs:section summary -->
## Cel i rezultat

Kaskada pyta kolejno: dokładna fraza, etap leksykalny, E5, model lokalny. Kończy na pierwszej pewnej odpowiedzi albo odmawia.

Wynik na 214 przypadkach końcowych:

| Droga | Rozpoznane / 104 | Odmowa / 110 | Zła operacja | p50 | p95 | p99 |
|---|---|---|---|---|---|---|
| fraza + leksykalny + E5 | 15 | 105 | 1 | 12 ms | 43 ms | 160 ms |
| + FunctionGemma | 15 | 105 | 1 | 2295 ms | 6469 ms | 7963 ms |
| + FunctionGemma po strojeniu | 15 | 105 | 1 | 1061 ms | 1759 ms | 2368 ms |

Cel 95% nie jest osiągnięty. Żadna z 48 parafraz nie została rozpoznana. Model 270M nie dodał ani jednej poprawnej decyzji.

Właściwa operacja jest jednak wśród trzech pierwszych propozycji leksykalnych lub trzech pierwszych E5 w 90 ze 104 przypadków, a wśród ośmiu w 101.

<!-- docs:section details -->
## Zakres i rozwiązanie

- **Dane.** Uczenie: aliasy, zbiór `dev` i widoczne frazy manifestów. Kalibracja: zbiór `test` i połowa manifestów. Wynik: zbiór `final` i druga połowa.
- **Próg.** Jedna błędna zgoda waży tyle co cztery trafienia. Etap, który na kalibracji tylko traci, wyłącza się sam.
- **Manifesty.** 1303 repozytoria, 459 operacji, 401 fraz, żadnej niemieckiej. Część źródeł jest prywatna, więc publikujemy tylko liczby i skrót.
- **Strojenie.** LoRA, 425 przykładów, 8 epok. Bez progu trafienia wzrosły z 41 do 44 na 104. Na przypadkach testowych poprawne odmowy spadły z 27 do 11 na 60.
- **Pamięć.** E5 zajmuje 480 MB, z tego około 285 MB tokenizer. SentencePiece daje te same tokeny w 746 z 746 tekstów i 251 MB. Kontekst 1024 zamiast 4096 zmniejsza Qwen3 z 1214 do 876 MB, a FunctionGemma z 483 do 424 MB.
- **Qwen3.** W osobnym [pomiarze sześciu dróg](../../performance/evidence/decision-benchmark.json) miał 106 ze 159, E5 110. Różnica mieści się w błędzie próby, a mediana to 2,1 s wobec 3,4 ms.

Wybór jest tylko propozycją. Zgody i polityki pozostają po stronie wykonawcy.

<!-- docs:section validation -->
## Weryfikacja

- [Kaskada i każda droga osobno](../../performance/evidence/decision-cascade.json), [strojenie](../../performance/evidence/decision-tuning.json), [pamięć](../../performance/evidence/decision-memory.json), [testy](../../performance/evidence/decision-core-tests.txt).
- Test pilnuje rozłączności fraz uczących, kalibracyjnych i końcowych.
- Nie zmierzono: Qwen3 i OQLLM w kaskadzie, katalogu 10 000 operacji z E5, wolnego komputera.

<!-- docs:section risks -->
## Ryzyka i następny krok

- Zbiór końcowy odczytano więcej niż raz. Po pierwszym odczycie usunęliśmy z kalibracji frazy uczące. Reguła progu się nie zmieniła. Następna zmiana wymaga nowego zbioru.
- Frazy fikstury są syntetyczne i pochodzą od jednego autora. Zbiór jest mały.
- Czasy kaskady są sumą czasów etapów z osobnych przebiegów na obciążonym komputerze. Nie porównuj czasu modelu przed strojeniem i po nim.
- Następny krok: przy odmowie pokazać krótką listę i zapytać człowieka. Potem dodać prawdziwe frazy PL, EN i DE do manifestów. Dopiero wtedy ponowić strojenie.
- Wycofanie: usuń moduł kaskady. Istniejący adapter się nie zmienia.
