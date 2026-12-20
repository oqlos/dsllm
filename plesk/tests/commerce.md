# Sprzedaż demonstracyjna na trzech wdrożeniach

`php tests/commerce.php` zakłada osobny tymczasowy magazyn SVGDoc i usuwa go po zakończeniu. Polecenie nie wymaga serwera ani dostępu do sieci. Opcja `--providers-only` ogranicza próbę do adapterów. Dodatkowo `php tests/http.php` z serwerem `tests/serve.sh` sprawdza zakupy przez przeglądarkowy protokół logowania oraz API. Do tej drugiej próby użyj nowego katalogu `SW_DATA` wspólnego z serwerem.

| Sklep | Przypadek | Kwota brutto | Opłata 8% | Dla firmy |
| --- | --- | ---: | ---: | ---: |
| Kuchnie Poznań | Korpus, wysyłka gabarytowa i termin montażu | 1499,00 zł | 119,92 zł | 1379,08 zł |
| CNC Łódź | Panel, poprawiony rysunek DXF i kurier | 425,00 zł | 34,00 zł | 391,00 zł |
| CNC Łódź | Uchwyt do punktu LOD01A | 39,00 zł | 3,12 zł | 35,88 zł |
| Serwis Gdańsk | Usługa w wybranym terminie | 240,00 zł | 19,20 zł | 220,80 zł |
| **Razem** | **Cztery zamówienia** | **2203,00 zł** | **176,24 zł** | **2026,76 zł** |

Opłata pomniejsza należność firmy po potwierdzeniu odbioru przez klienta. Wcześniej oba pola rozliczenia wynoszą zero. Nie są pobierane pieniądze. Dane w tabeli dotyczą przykładowego katalogu.

## Mechanizm

Reguły wdrożeń w `resources/commerce/purchase33.dsl.json` opisują sposoby dostawy, dozwolone punkty odbioru, terminy, kontrolę geometrii oraz rodzaj płatności. Przykładowe ceny i dostępność pochodzą z `catalog.json`. Opcje rozpoznawane z krótkiego opisu są sugestiami. Serwer sprawdza je ponownie przed przyjęciem zamówienia. Dla CNC sprawdzane są dwa dołączone warianty rysunku DXF. To ograniczony demonstrator geometrii.

`src/CommerceProvider.php` realizuje symulacje Base, Von Halsky i InPost w procesie PHP. Stan usług i zamówień sklepu zapisuje się jedną operacją w chronionym SVGDoc. Próba InPost Pay obejmuje podpis RSA i kontrolę czasu, identyfikatora oraz kwoty. Klucz demonstracyjny powstaje lokalnie. Prawdziwych dostawców, ich kluczy ani rzeczywistych zamówień nie używa się podczas testów. Wysyłka gabarytowa i płatność w wybranych sklepach również są symulowane.

W portalu SzybkaWycena adresy zaczynają się od `/api/p1/commerce/{sklep}/`, gdzie sklep to `kuchnie-poznan`, `cnc-lodz` albo `serwis-gdansk`. 

| Metoda i ścieżka | Zastosowanie |
| --- | --- |
| GET health, GET catalog, POST plan | Stan, asortyment, podpowiedź zakupu lub warunek do spełnienia |
| POST orders | Utworzenie przez klienta z własnym request_id do bezpiecznych ponowień |
| GET orders | Zamówienia bieżącego klienta albo firmy danego sklepu |
| POST orders/{id} | Dozwolony następny krok z pola next |
| GET orders/{id}/file | Podpisana jawna kopia pojedynczego zamówienia z historią, opisem i ewentualnym rysunkiem. Traktuj eksport jak dokument do świadomego przekazania |
| GET marketplace | Sprzedaż i import dla właściwej firmy |

Próba obejmuje odmowę dostępu do cudzych zamówień, manipulację ceną i podpisem, niewłaściwy etap, ponowienie zapisu oraz zajęty termin. Po włączeniu `pcntl` w PHP CLI sześć procesów próbuje opłacić jedno zamówienie. Oczekiwany wynik to jedna płatność, jeden rozchód i pięć konfliktów HTTP 409. Bez `pcntl` ta część zostaje pominięta. Funkcja `fees()` korzysta z konfiguracji Sorust środowiska. Próba sprawdza zgodność z pełnym rozliczeniem w groszach.
