# Budżet wywołań OQLLM

[Kalkulator offline](Koszty.html) · [Prognoza dla trzech wdrożeń](RESULTS.md) · [Dane do ponownego przeliczenia](scenarios.json) · [Kontrola założeń](test.log)

Przy **1000 użytkowników dziennie** rozłożonych na Kuchnie Poznań, CNC Łódź i Serwis Gdańsk modelowane użycie daje **1,37 USD za dzień i 40,99 USD za 30 dni**. Przy 300 i 600 osobach prognoza miesięczna wynosi odpowiednio 12,30 i 24,59 USD. Są to sumy dla wszystkich trzech wdrożeń.

**Największe ryzyko stanowi brak informacji o kosztach w odpowiedzi dostawcy.** Jeśli każda próba zostawia pełną rezerwę, dzienny limit 1 USD na wdrożenie wystarczy w wariancie 300 osób. Przy 600 osobach pełna rezerwa wyniesie 1,294 USD na każde wdrożenie. Przy 1000 osobach najbardziej obciążone wdrożenie wymagałoby ok. 2,172 USD. Przekroczenie budżetu oznacza odrzucenie kolejnych prób. Te rezerwy nie są prognozą faktury. Gdy wyłącznie nieudane pierwsze próby pozostawiają pełną rezerwę, wszystkie trzy warianty mieszczą się w limitach przy tym rozkładzie ruchu.

## Jak odtworzyć wynik

Uruchom w katalogu `dsllm/costs`. Wymagany jest PHP CLI 8.2 lub nowszy z mbstring. Testy wykonano na PHP 8.4.28. Brak wywołań sieciowych, dostępu do klucza API i zmian stanu serwera. Narzędzie działa wyłącznie w trybie CLI. Wymusza lokalny tryb mock w procesie i wybiera konfigurację dołączoną do pakietu.

```sh
php test.php
php calculate.php --markdown 300 600 1000
php calculate.php --json 300 600 1000
```

Dopuszczalne liczby użytkowników są wielokrotnością 50. Dzięki temu 20% udział zadań i 10% ponowień zawsze przekładają się na całkowite liczby wywołań. Testy sprawdzają m.in. dziewięć stawek względem zapisanego katalogu, liczby wywołań, osobne budżety, limity pojedynczej próby i sumy prób oraz scenariusz niedostępnego modelu zastępczego. Wyniki regresji dotyczą wersji polityki z 20 grudnia 2026. Przy zamierzonej zmianie stawek przelicz wartości kontrolne i zmień migawkę cen po weryfikacji.

## Założenia kosztowe

| Zadanie | Udział użytkowników | Wejście | Wyjście |
|---|---:|---|---|
| Polecenie NL → DSL | 100% | 1000 tokenów | 256 tokenów |
| Obraz → opis geometrii | 20% | 10 000 tokenów łącznie z obrazem | 1200 tokenów |
| STT | 20% | 30 s dźwięku | w stawce STT |
| TTS | 20% | 100 tokenów tekstowych | 375 tokenów audio |

- Jedna sesja przypada na jedną osobę. Wszystkie zadania rozdzielamy po kolei pomiędzy trzy wdrożenia. Każde dziesiąte zadanie danego typu wymaga jednej dodatkowej próby w tym samym wdrożeniu. Zakładamy pełne zużycie pierwszej próby i przejście do drugiego dostępnego modelu w budżecie żądania. Dla 1000 osób daje to 1600 wywołań podstawowych i 160 ponowień. Rzeczywista dostępność, dodatkowe awarie i wygaszanie po błędach mogą zmienić ten rozkład.
- Koszt jednego wywołania obliczamy jako sumę iloczynów użycia i stawek wejścia oraz wyjścia podzieloną przez milion. Dla STT używamy sekund zgodnie z polityką. Dla TTS przyjęto 15 sekund × 25 tokenów audio na sekundę. To założenie porównawcze dla obu modeli. Przelicznik i jakość polskiego głosu wymagają pomiaru u konkretnego operatora.
- W kalkulacji katalogowej precyzja wynosi jedną miliardową USD. Koszt za 30 dni powstaje z pełnej kwoty dziennej przed formatowaniem. Przy obliczaniu zapasu limitu zaokrąglamy w górę każdą próbę do milionowej części USD, jak w routerze.
- Symulacja 10 000 + 5000 tokenów dla CAD jest oddzielnym porównaniem cen. Domyślna trasa vision ma limit 2048 tokenów wyjściowych. Test nie wysyła żądania przekraczającego ten limit. Tabela nie rozstrzyga o jakości ani wymiarach wygenerowanej bryły.
- Wynik obejmuje wyłącznie te cztery zadania. Nie obejmuje infrastruktury, operacji na GPU, rozumowania ponad profil, dodatkowych poprawek, prowizji, przesyłania i przechowywania danych, podatków ani kursów walut.

## Limity i faktyczne rozliczenie

Kalkulator używa `Pilot36::request` i `Oqllm36::plan` na próbkach dla każdego wdrożenia. Używa obrazu PNG 1 × 1 z referencją 600 mm, 30 s ciszy PCM 8 kHz 16 bitów mono oraz tekstów ASCII o długości 900 bajtów dla NL i 225 bajtów dla TTS. Treść testowa służy wyłącznie wyliczeniu rezerw w lokalnym routerze. Prognozowane liczby tokenów w tabeli są niezależnymi założeniami zużycia.

1. Gdy każde wywołanie zwraca wiarygodne `usage.cost`, prognoza wykorzystania limitu zakłada koszt katalogowy po zaokrągleniu.
2. Przy utracie odpowiedzi kosztowej wyłącznie w pierwszej, nieudanej próbie pozostaje jej pełna rezerwa oraz rozliczony koszt ponowienia.
3. Przy całkowitym braku `usage.cost` sumujemy rezerwy, które pozostałyby do końca dnia UTC. Skrypt pokazuje wymagany budżet dla całego popytu. Nie symuluje kolejności odrzucania żądań ani chwilowej kumulacji rezerw równoległych operacji.

Przy 1000 użytkowników sam tekst i audio syntezy w pierwszym modelu TTS mają koszt profilu 0,002300 USD na próbę. Lokalna rezerwa wynosi 0,024721 USD, ponieważ przyjmuje do 4096 tokenów wyjściowych. Przed zwiększeniem budżetu zweryfikuj, czy operator raportuje koszt również dla mowy. Przy braku potwierdzenia warto pozostawić możliwość czytania lokalnego lub używania tekstu. Zmiana samej wartości rezerwy TTS nie ogranicza długości odpowiedzi operatora.

Równy podział obciążenia ma znaczenie. Przy 600 osobach w jednym wdrożeniu prognozowane 1056 prób przekracza limit 800, mimo że kwota przy poprawnym rozliczeniu pozostaje poniżej 1 USD. Każde wdrożenie rozlicza się osobno. Przy pełnym uruchomieniu live wymagana jest zatwierdzona polityka oraz twarde limity kosztowe operatora dla konkretnych modeli. Rezerwy rzeczywistego trybu live mogą przez to różnić się od lokalnych. Włączanie trybu live nie jest częścią testu.

## Źródła i ograniczenia cen

- [Polityka routingu](../plesk/resources/oqllm36.json) i [konfiguracja wdrożeń](../plesk/resources/p2-policy.json). Identyfikator SHA-256 polityki jest zapisany w pliku wynikowym JSON.
- [Migawka katalogów API z 20 grudnia 2026](../gateway/evidence/catalogues.json) zawiera adresy, odciski odpowiedzi i wybrane pozycje cenowe z publicznych źródeł. [Modele tekstowe i wizyjne](https://openrouter.ai/api/v1/models), [STT](https://openrouter.ai/api/v1/models?output_modalities=transcription) i [TTS](https://openrouter.ai/api/v1/models?output_modalities=speech) porównano automatycznie z polityką.
- [Publiczny katalog OQLLM](https://api.oqllm.com/v1/models/) nie potwierdził dostępności i cen wszystkich wymienionych modeli na koncie klienta. Powyższe liczby to scenariusz na podstawie katalogu OpenRouter i lokalnej polityki. Ostateczne ceny, identyfikatory oraz limity trzeba potwierdzić u wybranego operatora.

## Widok interaktywny

Plik Koszty.html ma wbudowane 30 symulacji od 50 do 1500 osób w odstępach po 50. Polecenie `php render.php > Koszty.html` tworzy go ponownie z zatwierdzonej polityki. Strona działa lokalnie i nie wysyła danych.
