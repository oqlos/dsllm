# Sprzedaż i rozliczenia wdrozenie.pl

Lokalny profil `SW_PROFILE=demo` obsługuje przebieg od polecenia przez umowę i płatność do rozliczenia partnera. Używaj danych fikcyjnych. Formularze Stripe, PayU i Przelewy24, potwierdzenia zapłaty, faktury wFirma, KSeF i UPO są symulacjami. Zewnętrzne powiadomienia płatnicze są odrzucane. System nie pobiera pieniędzy, nie przelewa prowizji i nie wysyła faktur do urzędu.

## Scenariusz

1. Partner potwierdza tożsamość w lokalnym PersonAuth, akceptuje bieżące warunki i generuje link do wybranego wdrożenia. Podmiana warunków lub cennika wymaga ponownej akceptacji i utworzenia nowych linków.
2. Przedstawiciel firmy otwiera link i może włączyć statystyki. Polecenie działa także przy braku zgody na statystyki. Przy zakupie bez kodu system pomija prowizję.
3. Oferta ustala wersję konfiguracji, operatora i cenę. Zmiana ceny przez operatora wymaga akceptacji nowej wersji. Przedstawiciel po ponownym potwierdzeniu tożsamości przyjmuje umowę. Serwer poświadcza akceptację i opcjonalny PDF podpisem Ed25519. To poświadczenie testowe, bez kwalifikowanego podpisu osoby.
4. Domyślne `SW_ACCOUNTING=simulation` pozwala wystawić dokument bez kontroli księgowej. Przy `SW_ACCOUNTING=manual` operator zatwierdza wersję dokumentu w panelu księgowości. Każdy eksport SVGDoc umowy z PDF lub UPO z XML jest jawny i podpisany. Przy udostępnianiu uwzględnij zawarte dane firmy.
5. Udana symulacja płatności uruchamia dostęp do wydania w application.pl. Partner przekazuje numer i datę dokumentu. Operator wprowadza referencję rozliczenia. Po pełnym zwrocie wydanie traci autoryzację, a wypłacona prowizja trafia do odzyskania. Nie ma obsługi częściowych zwrotów.

## Polityka

`commercial.dsl.json` zawiera domyślne ceny i koszty netto. Testowy VAT wynosi 23%. Prowizja to 50% zysku netto po kosztach. Kwoty w API są całkowitą liczbą groszy. Wyliczenie korzysta z funkcji `fees()` w trybie PHP lub z lokalnego procesu Sorust. Reguła handlowa zaokrągla ułamki grosza w górę.

| Plan | Bramka testowa | Cena brutto | Prowizja |
| --- | --- | ---: | ---: |
| kitchen | Stripe | 2 460 zł | 600 zł |
| cnc | PayU | 3 690 zł | 900 zł |
| service | Przelewy24 | 1 230 zł | 300 zł |

`payments.dsl.json` definiuje początkowe bramki. W panelu operatora wybierz „Bramki płatnicze” i wpisz np. „Dla CNC wybierz Przelewy24”. Lokalny parser dopuszcza jedną bramkę dla planu lub dla wszystkich planów. Najpierw porównaj zmiany, następnie opublikuj wersję. Historia umożliwia cofnięcie zmian. Uruchomione zamówienia zachowują poprzednią bramkę. Żadna wersja DSL nie zawiera kluczy API.

## Przechowywanie

Rejestr każdego środowiska to oddzielny szyfrowany i podpisany SVGDoc w `SW_DATA/sales/<sha256 identyfikatora środowiska>/ledger.svgdoc.svg`. Serwer przy każdej zmianie blokuje zapis rejestru, wczytuje i zapisuje całość. Rozwiązanie służy do pilotażu. Przy rosnącym ruchu monitoruj wielkość pliku, pamięć PHP i czas blokady.

Statystyki dobrowolne obejmują kliknięcie, wizytę i interakcję. Na jedno polecenie przypada maksymalnie 120 rejestrowanych zdarzeń w ciągu minuty. Wycofanie zgody usuwa zdarzenia danej sesji i linku. Zdarzenia starsze niż 30 dni są pomijane przy odczycie, a przy kolejnym zapisie usuwane z bieżącego rejestru. Kopie zapasowe mają osobny cykl życia.

## Powtarzalne testy

W katalogu głównym pakietu PHP przygotuj osobne, puste środowisko.

```sh
export SW_DATA="$(mktemp -d)"
export SW_PROFILE=demo
php tests/sales.php
php tests/sales.php recheck
php tests/sales.php document pdf
php tests/sales.php document xml
```

Pierwszy przebieg sprawdza trzy sprzedaże, zgodę i wycofanie, poprawność podpisów, odroczenie płatności, odrzucenie duplikatów, uprawnienia, zwrot po rozliczeniu i dodatkową ofertę bez polecenia. Pozostałe polecenia uruchamiają świeży proces PHP i odczytują stan oraz dwa podpisane SVGDoc.

Opcjonalny test przeglądarkowy wymaga Playwright i Chromium wyłącznie na maszynie testowej. Uruchom `bash tests/serve.sh` na innym, pustym katalogu `SW_DATA`. W drugim terminalu ustaw ten sam `SW_DATA` i wykonaj poniższą komendę. Dla własnego Chromium ustaw też `SW26_CHROMIUM` na ścieżkę pliku wykonywalnego.

```sh
SW_CODE="$(php bin/console.php code)" node tests/sales-browser.cjs
```

Test otwiera odrębne sesje partnera, firmy i operatora przy szerokości ekranu 420 pikseli. Oczekuje trzech komunikatów `PASS BROWSER SALES` z prowizjami 60 000, 90 000 i 30 000 groszy.

## Ocena gotowości oferty
Administrator wysyła `POST /api/p0/offers/{id}/review` z polami `facts` i `approved_revision`. Portal sam oblicza bieżącą rewizję oferty i zwraca decyzję według profilu offer-studio z wellmanifest/policy-dsl. Operacja niczego nie zapisuje, nie publikuje i nie pobiera pieniędzy.

- Fakty `client_data_confirmed`, `staging_ready` i `capacity_confirmed` mają wartość `true`, `false` albo `null`. Wartość `null` oznacza brak informacji i daje `WAITING_INPUT`. Wartość `false` daje `BLOCKED`, gdy żadnej informacji nie brakuje.
- `approved_revision` to rewizja zaakceptowana przez klienta albo `null`. Po zmianie ceny decyzja ma stan `REAPPROVAL_REQUIRED`, także gdy cena wróci do poprzedniej kwoty.
- Fakty i zgodę podaje administrator. Portal sprawdza ich format, nie ich prawdziwość.

Wersję profilu i jego sumę zawiera `src/OfferStudio.php`. Po zmianie profilu utwórz wzorce ponownie poleceniem `python3 tests/offer-studio-vectors.py <katalog policy-dsl> > tests/offer-studio.json` i uruchom `tests/offer-studio.php`.
