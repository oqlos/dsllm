# P2 C7 · Współbieżne odczyty i zmiany w trzech firmach

**W pilotażu pozostawiamy pliki SVGDoc** jako jedyne trwałe źródło danych projektu. Na jednym węźle PHP każda firma ma odrębny katalog poza katalogiem publicznym. Przy 1000 wizytach P95 publicznego odczytu profilu wyniosło 38,72 ms, a poprawnego zapisu 45,60 ms. Każdy potwierdzony zapis miał po restarcie prawidłową wersję. W tym teście wystarczyło kilka niewielkich plików na firmę. Brakuje jeszcze próby z wieloletnią historią i dużymi załącznikami.

**Problemem przy współedycji jest zmiana tej samej wersji przez dwie osoby.** W największej próbie 37 z 96 zapisów po rundzie kontrolnej zakończyło się konfliktem. Obaj edytorzy celowo startowali przy tych samych progach postępu. To scenariusz intensywnej współpracy. W interfejsie warto pokazać różnice i umożliwić ponowienie zapisu po scaleniu. Nie wolno nadpisywać cudzej rewizji automatycznie.

## Wyniki pomiaru

Start 2026-12-20T21:30:13+00:00 · PHP 8.4.28 · Python 3.12.16 · 3 procesy PHP na firmę · 9 równoległych wizyt · 6 sesji edycji.

Każdy wiersz to osobny przebieg z nowymi dokumentami. Czasy w milisekundach.

| Wizyty | HTTP | Zakupy | P50 wizyty | P95 wizyty | P95 HTTP | P95 z kolejką | Ostatnie pobranie | Opróżnienie |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 300 | 988 | 3 | 32,976 | 77,919 | 29,992 | 1263,629 | 1277,711 | 1301,403 |
| 600 | 1982 | 6 | 36,669 | 102,544 | 40,126 | 2972,713 | 3031,377 | 3090,561 |
| 1000 | 3313 | 10 | 40,495 | 116,253 | 40,885 | 5768,782 | 5982,545 | 6026,612 |

| Wizyty | P95 profil | P95 katalog | P95 wycena | P95 zapis | Zapisy OK | 409 kontrolne | 409 w kolejnych próbach | HTTP/s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 300 | 29,508 | 29,992 | 24,504 | 64,370 | 16 | 3 | 11 | 759,180 |
| 600 | 38,761 | 36,183 | 40,126 | 59,581 | 38 | 3 | 19 | 641,310 |
| 1000 | 38,720 | 39,939 | 38,892 | 45,600 | 62 | 3 | 37 | 549,730 |

| Próba | Firma | Wizyty | Zakupy | P95 wyceny | Zapisy OK | 409 razem | Sprawdzone wersje | SVGDoc w B |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 300 | kuchnie-poznan | 100 | 1 | 26,798 | 6 | 4 | 8 | 16304 |
| 300 | cnc-lodz | 100 | 1 | 29,585 | 5 | 5 | 7 | 16500 |
| 300 | serwis-gdansk | 100 | 1 | 15,939 | 5 | 5 | 7 | 15908 |
| 600 | kuchnie-poznan | 200 | 2 | 39,343 | 13 | 7 | 15 | 18996 |
| 600 | cnc-lodz | 200 | 2 | 42,592 | 12 | 8 | 14 | 18948 |
| 600 | serwis-gdansk | 200 | 2 | 32,279 | 13 | 7 | 15 | 19212 |
| 1000 | kuchnie-poznan | 334 | 4 | 39,444 | 21 | 13 | 23 | 21684 |
| 1000 | cnc-lodz | 333 | 3 | 44,933 | 21 | 13 | 23 | 22376 |
| 1000 | serwis-gdansk | 333 | 3 | 35,605 | 20 | 14 | 22 | 23224 |

Zweryfikowano 8183 rekordów pomiaru i SHA-256 archiwum. Łącznie obsłużono 1900 wizyt, 6283 żądań HTTP i 19 testowych zakupów. Brak nieoczekiwanych odpowiedzi HTTP.

## Co zmierzono

- Każda seria obejmuje cały zakładany dzienny wolumen trzech wdrożeń razem. Generator umieszcza wszystkie zadania w kolejce tuż przed startem i obsługuje maksymalnie dziewięć wizyt równolegle. To krótka próba skumulowanego ruchu. Każda seria ma jeden przebieg bez przerw na czytanie czy wpisywanie danych. Wyniki nie opisują ciągłej doby działania systemu ani tylu równoczesnych osób, ile wynosi wielkość serii.
- Ruch HTTP idzie przez interfejs pętli zwrotnej do dziewięciu procesów PHP CLI na współdzielonym komputerze, po trzy na wdrożenie. Każda instancja ma własne `SW_DATA`, lokalną tożsamość demonstracyjną oraz profil `demo` oznaczony nazwą firmy i wersją. W obrębie firmy procesy współdzielą dane. Uruchomienie odbyło się poza Compose, bez reverse proxy, PHP-FPM, TLS, obciążenia przeglądarki, Sorust, modeli AI i usług zewnętrznych. Czas na publicznym łączu i hostingu Plesk wymaga oddzielnej próby.
- Wizyta oznacza nowy zestaw cookies, odczyt publicznego profilu, katalogu i wycenę. Test sprawdza cennik, walutę i właściwy produkt każdej firmy. Dla Kuchni Poznań wybiera korpus z montażem, dla CNC Łódź panel po korekcie, a dla Serwisu Gdańsk wymianę opon. Co setna wizyta od pierwszej obejmuje też logowanie na testowe konto kupującego danej firmy, utworzenie zamówienia, płatność demonstracyjną, obsługę przez sprzedawcę zgodnie z typem usługi, odbiór i pobranie podpisanego dokumentu. Test sprawdza podział 8% po odbiorze i zerowe rozliczenie wcześniej. Udział zakupów 1% to parametr obciążenia. Wszystkie środki są fikcyjne. Przy 3–10 zakupach na przebieg P95 kupujących jest po prostu najdłuższym czasem w tej grupie.
- Dwie niezależne sesje administratora na wdrożenie mają potwierdzoną tożsamość przed startem. Obie wysyłają `PUT /api/core/szybkawycena/config` ze zmienioną nazwą i opisem na podstawie wersji 2. Pierwsza para ma zwrócić dokładnie jeden konflikt na firmę. Kolejne rundy ruszają co około 60 ukończonych wizyt. Każdy edytor pobiera aktualny stan, wprowadza własną zmianę i próbuje ją opublikować. Test uznaje wyłącznie HTTP 409 z komunikatem o nieaktualnej wersji. Odrzucone zmiany nie są ponawiane. W każdym wdrożeniu muszą wystąpić nakładające się w czasie żądania odczytu i zapisu.
- P50 i P95 wybierają obserwację na pozycji odpowiednio 50% i 95% posortowanej próby z zaokrągleniem pozycji w górę. Czas wizyty biegnie od pobrania zadania do zakończenia obsługi. Czas z kolejką biegnie od wspólnego startu. Ostatnie pobranie oznacza moment podjęcia ostatniego oczekującego zadania przez generator. Opróżnienie obejmuje też zakończenie ostatniej wizyty. To kolejka generatora, oddzielna od ewentualnych kolejek produkcyjnych. Żądania HTTP obejmują testowe przekierowania logowania klientów i próby publikacji. Inicjalizację środowiska, logowania pracowników oraz kontrolę końcową pominięto w pomiarze.
- Po zatrzymaniu serwerów osobny proces `verify.php` otwiera ponownie dokumenty, kontroluje integralność, numery i skróty wersji, kompletność zamówień, kwoty i opłaty. Test oczekuje zgodności odczytanych danych z potwierdzonymi zapisami. Każdy scenariusz używa nowego zestawu katalogów tymczasowych. Po sprawdzeniu usuwa dane wraz z kluczami.

## Kiedy powtórzyć decyzję o magazynie

Przed zwiększeniem skali warto odtworzyć największe rzeczywiste pliki, włączyć historię wielu miesięcy, zmierzyć czas oczekiwania na blokady oraz przepływ przez docelowy serwer PHP-FPM. Jeżeli przy tej samej współbieżności P95 odczytu przekroczy proponowany próg 250 ms lub opróżnienie partii 1000 wizyt zajmie ponad 15 s w trzech kolejnych próbach, w pierwszej kolejności trzeba ustalić, czy czas zużywa odczyt historii, blokada, sieć czy obliczenia. To sugerowane progi diagnostyczne. Przy problemie z historią można dzielić ją na okresowe archiwa SVGDoc i utrzymywać bieżącą wersję w osobnym SVGDoc, z atomowym wskazaniem kompletnego zestawu. Przy większej liczbie węzłów trzeba wcześniej sprawdzić semantykę blokad i atomowej zmiany nazw na współdzielonym nośniku.

## Powtórzenie

Potrzebne są Linux, Python 3.10+ ze strefą `Europe/Warsaw` i CLI PHP z rozszerzeniami wymaganymi przez sąsiedni projekt `plesk`. Python obsługuje wyłącznie sterowanie i analizę testu. Użyj czystej kopii projektu bez `plesk/config/local.php` oraz nowego katalogu wyników. Polecenia wykonaj w `dsllm/performance`.

```sh
python3 -B benchmark.py --out nowy-pomiar --sizes 300 600 1000
python3 -B audit.py nowy-pomiar
python3 -B audit.py evidence
```

[Wyniki JSON](evidence/benchmark.json) zawierają parametry środowiska, skróty źródeł PHP w chwili pomiaru, P50, P95, P99, maksima, zliczenia kodów i kontrolę trwałości. [Ślad pomiarów](evidence/samples.jsonl.gz) zawiera wyłącznie anonimowe zdarzenia i czasy względem startu serii w nanosekundach. Schemat jest w `metadata.trace_schema`. Narzędzie `audit.py` sprawdza sumę SHA-256 śladu, przelicza statystyki, weryfikuje liczbę wywołań każdego etapu i drukuje tabele. Bez powtórzenia testu nie odzyska usuniętych dokumentów ani nie potwierdzi samodzielnie ich zawartości.

## Oddzielny pomiar rzeczywistej kolejki CAD w PHP

Do każdego zakładanego wolumenu wizyt przypisano dodatkową, niezależną próbę z liczbą zadań CAD odpowiadającą 10% wizyt. Ten udział jest założeniem testowym. W każdym przebiegu trzy firmy współdzielą kolejkę `Queue36` w nowym prywatnym katalogu. Zgłoszenie przez `Queue36::route` przypisuje każde zadanie innemu syntetycznemu użytkownikowi. Wszystkie pliki czekają w kolejce przed uruchomieniem dwóch równoległych procesów PHP CLI. Każdy wykonuje w pętli `Queue36::once()`. Czas opróżnienia od startu obu procesów obejmuje także ich uruchomienie i zakończenie. P95 kroku obejmuje pobranie zadań, blokady, analizę i zapis wyników. Podane czasy są w milisekundach.

| Zadania | Poznań / Łódź / Gdańsk | P95 zgłoszenia | P50 kroku | P95 kroku | Opróżnienie |
| --- | --- | --- | --- | --- | --- |
| 30 | 10 / 10 / 10 | 8,241 | 9,562 | 19,492 | 192,610 |
| 60 | 20 / 20 / 20 | 6,888 | 8,912 | 15,055 | 315,601 |
| 100 | 34 / 33 / 33 | 4,346 | 11,708 | 16,067 | 601,533 |

Każdy z 190 testowych plików OBJ zawiera powierzchnię z 800 trójkątów i różnym wymiarem X. Kontrola w nowym procesie sprawdziła dla wszystkich zadań właściciela, wymiary, liczbę trójkątów, stan `done`, brak zgody produkcyjnej oraz usunięcie załączników. Po każdej serii `bin/worker36.php --once` potwierdził bezczynność. Koszt wywołań modelu to zero, ponieważ obliczanie wymiarów wymagało wyłącznie lokalnego parsera. Wyniki dotyczą małych powierzchni testowych i nie określają czasu produkcji, generowania modelu 3D ani analizy wideo.

[Wyniki kolejki w JSON](evidence/queue.json) zawierają czasy pojedynczych zgłoszeń i kroków w nanosekundach. Aby powtórzyć ten pomiar, uruchom `python3 -B cad.py > nowa-kolejka.json` w katalogu `dsllm/performance`.
