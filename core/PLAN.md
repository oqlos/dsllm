# C7 · współbieżność i wybór magazynu

Zależności C3 i C4. [Oryginalny zapis](../../application-pl/lab/source28/dsllm-core-PLAN.md). [Pełny protokół](../performance/README.md) i [wyniki pomiarów](../performance/evidence/benchmark.json).

**Decyzja dla pilota na jednym węźle**. Projekty i stan operacyjny pozostają w podpisanych, szyfrowanych SVGDoc poza katalogiem publicznym. Osobne katalogi firm, blokada zapisu, zapis przez podmianę pliku i kontrola rewizji ograniczają zakres kolizji. Nie ma zmiany źródła danych na relacyjną bazę. Współdzielony indeks kolejki wymaga ponownego pomiaru przy większej liczbie oczekujących zadań.

W trzech seriach wykonano 6283 żądania, 116 publikacji, 9 kontrolnych i 67 wyścigowych konfliktów rewizji. Konflikt powinien skutkować odświeżeniem, porównaniem i świadomą publikacją. Nie powtarzać w ciemno operacji finansowych.

Przed dodaniem węzła, plików sieciowych lub globalnego indeksu przetestować trwałość po utracie procesu i obsługę kolizji na docelowym systemie plików. Przy rozproszeniu oddzielić odtwarzalny indeks poczekalni od dokumentów źródłowych. [Próba 300 właścicieli](../jobs/load.log) dotyczy klasy kolejki PHP, oddzielnie od [testu 190 obiektów na dwóch procesach](../performance/evidence/queue.json).
