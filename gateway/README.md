# DSLLM 36 · bramka OQLLM

[Router PHP](../plesk/src/Oqllm36.php) przyjmuje zadania od [kontrolera](../plesk/src/Pilot36.php). Wybiera model z [polityki](../plesk/resources/oqllm36.json) zatwierdzonej na serwerze. Klient podaje treść i potwierdza zgodę na analizę. Polecenie i odpowiedź modelu nie mogą zmienić hosta, klucza, tożsamości wdrożenia ani budżetu.

**Wydanie testowe.** Sprawdzono publiczny opis usług, katalogi i wymianę HTTP z lokalnym serwerem testowym. W testach nie wykonano płatnej inferencji. Model demonstracyjny zwraca stały szkic i geometrię. TTS emituje sygnał 440 Hz, STT zwraca zdefiniowaną frazę. Wyniki nie mierzą trafności OCR, rozpoznawania mowy, brzmienia głosów ani zgodności modelu z fotografią.

## Uruchomienie lokalne

W katalogu `dsllm/gateway`, przy PHP CLI z modułami wymaganymi przez backend, wykonaj

```sh
php smoke.php --plan
sh check.sh
```

Pierwsze polecenie sprawdza konfigurację i pokazuje rezerwy dla jednej przykładowej prośby. Nie otwiera połączenia i nie zużywa budżetu. Drugie uruchamia prywatny serwer na losowym porcie, 52 kontrole i test współbieżności w odrębnym katalogu tymczasowym. Wymaga funkcji `proc_open` w CLI. [Zapis testów](evidence/tests.log) obejmuje również użycie protokołu kompatybilnego z OpenRouter. Testy [e2e.php](e2e.php) przechodzą przez interfejs HTTP aplikacji i wymagają osobno działającego środowiska demonstracyjnego.

Aby podłączyć ten sam serwer testowy do lokalnej aplikacji, w jednej przestrzeni sieciowej uruchom

```sh
php -S 127.0.0.1:18636 mock.php
```

W procesach aplikacji i kolejki ustaw `OQLLM_MODE=mock`. W trybie lokalnym żądania są kierowane wyłącznie na `http://127.0.0.1:18636/api/v1`. Zmienna `OQLLM_MOCK_BASE` może wskazać inny cztero- lub pięciocyfrowy port na tym samym adresie. Testowy nagłówek symulujący awarię pochodzi z `OQLLM_TEST_FAULT` w środowisku serwera i jest wysyłany tylko do mocka. Mock odrzuca zewnętrzne adresy i nagłówki Authorization. Nie kopiuj katalogu testowego do publicznego katalogu strony.

## Sprawdzone trasy

20 grudnia 2026 r. publiczny [opis OpenAPI 0.3.0](https://api.oqllm.com/openapi.json) i [indeks API](https://api.oqllm.com/v1/) wskazywały poniższe ścieżki. [Katalog OQLLM](https://api.oqllm.com/v1/models/) zwracał tylko `oqlos/system-one-router` i `poa/v1`. Pojawienie się modelu w katalogu OpenRouter nie gwarantuje dostępności w OQLLM. [Zachowany wyciąg](evidence/catalogues.json) podaje adresy, sumy SHA-256 odpowiedzi i wybrane pola.

| Zadanie | OQLLM pod /v1 | Format i kontrola |
|---|---|---|
| Katalog | GET /models/ | Dokładny identyfikator, dostępność, ogłoszona cena |
| Silniki głosu | GET /ai/capabilities | Gdy brakuje modeli mowy na liście, sprawdzenie uprawnienia voice, roli i aktywnego silnika |
| Opis produktu | POST /chat/completions | JSON zawierający intencję, liczbę sztuk i materiał |
| Analiza fotografii | POST /vision/analyze | PNG, JPEG lub WebP do 3 MiB. Walidacja wymiarów i otworów, skala z pomiaru człowieka |
| Mowa na tekst | POST /speech/transcribe | WAV PCM 16 bitów do 120 s i 7 MiB, język pl |
| Tekst na mowę | POST /speech/synthesize | Tekst do 1000 znaków, język pl, zweryfikowany WAV |

Tryb `protocol=oqllm` jest domyślny. Uprawnienia i modele głosowe wymagają sprawdzenia na koncie klienta. Zewnętrzna bramka nie otrzymuje poleceń wykonania procedur POA. Tworzenie artefaktów CAD pozostaje po stronie PHP po zatwierdzeniu danych przez użytkownika.

Tryb `protocol=openrouter_compatible` można wybrać tylko dla zatwierdzonego pośrednika OQLLM obsługującego format OpenRouter. Wymaga działających ścieżek `/models`, `/chat/completions`, `/audio/transcriptions` i `/audio/speech`. Kontrakt obsłużono w testach lokalnych. Publiczny opis `api.oqllm.com` nie zapewnia takiego zestawu ścieżek. Host `proxy.oqllm.com` jest opcją konfiguracyjną wymagającą weryfikacji u operatora. Klucza OQLLM nie wysyła się bezpośrednio do OpenRouter.

## Włączenie płatnego ruchu

1. Ustal u operatora dokładne identyfikatory, modalności, zgody na przetwarzanie danych, sposób naliczeń i **egzekwowany przez operatora maksymalny koszt jednej próby**, także przy automatycznym przełączeniu modelu. Jeśli operator nie oferuje takiego zabezpieczenia, pozostaw tryb `off`. Sterowanie klientem HTTP nie zapewnia anulowania kosztów po rozłączeniu.
2. Skopiuj cały plik polityki poza katalog publiczny. Wybierz w `routes.<zadanie>.order` zamówione modele i usuń pozostałe z tej listy. Zaktualizuj stawki. Dla zatwierdzonych pozycji dodaj `upstream_bounded: true` i `hard_cap_usd`. Ustal `operator_cap_confirmed: true` oraz `reviewed_until` w formacie `RRRR-MM-DD` według UTC. Te ustawienia to oświadczenie administratora o zweryfikowanym limicie. Po terminie tryb live zostaje zablokowany.
3. Przekaż serwerowi oraz zadaniu CLI jedną konfigurację, przez zmienne środowiskowe lub wpisy w tablicy `config/local.php`. Usuń niepotrzebne nadpisania środowiskowe. Plik klucza powinien mieć prawa 0600 i zawierać wyłącznie token Bearer. Plik polityki nie może być zapisywalny przez grupę ani innych użytkowników. Obie ścieżki muszą być bezwzględne, rzeczywiste i bez dowiązań.
4. Najpierw uruchom `php smoke.php --plan`. Pole `configured` potwierdza lokalne warunki uruchomienia co najmniej jednej trasy. Nie potwierdza dostępności usługi. Za zgodą operatora `php smoke.php --live kuchnie-poznan` uruchamia potencjalnie płatną analizę krótkiego przykładu tekstowego i zwraca metadane. Kolejne próby w tym wywołaniu podlegają temu samemu limitowi.

Przykładowe ustawienia procesu po spełnieniu powyższych warunków

```sh
export OQLLM_MODE=live
export OQLLM_BASE_URL=https://api.oqllm.com/v1
export OQLLM_POLICY_FILE=/srv/private/oqllm36.json
export OQLLM_API_KEY_FILE=/srv/private/oqllm.token
```

Przykład wpisu `models` przy hipotetycznej umowie ryczałtowej. Kwoty są przykładowe. Alias wymaga osobnego dodania do `routes.text.order` i potwierdzenia, że operator zwraca dokładnie ten identyfikator.

```json
{
  "oqlos/system-one-router": {
    "enabled": true,
    "unit": "fixed",
    "fixed_usd": 0.001,
    "hard_cap_usd": 0.002,
    "upstream_bounded": true
  }
}
```

## Koszty i awarie

- Wybór przebiega w kolejności polityki. Operator może wyłączyć pozycję lub zmienić kolejność bez zmian kodu. Nieobecny model, wyższa opublikowana cena jednostkowa oraz nadmierna rezerwa powodują pominięcie pozycji przed przekazaniem materiałów.
- Licznik sumuje rezerwy wszystkich prób jednego żądania. Dzienny limit wydatków i prób działa osobno dla wdrożenia, trybu i daty UTC. Dziennik w `SW_DATA/oqllm36/{tryb}/{wdrożenie}/{data}.svgdoc.svg` zawiera sumy, liczbę prób i czas blokady modelu. Nie zawiera danych wejściowych. Wszystkie procesy obsługujące dane wdrożenie muszą współdzielić wolumen z działającymi blokadami plików. Naliczanie odbywa się w milionowych częściach dolara (0,000001 USD). Wielokadrowe zadanie wideo rezerwuje tu całą kwotę przy przyjęciu, a pole `holds` przechowuje jej niewykorzystaną część do końca zadania.
- `reserved_usd` informuje o sumie rezerw przed rozliczeniem. `charged_usd` ma wartość tylko przy kompletnych, liczbowych deklaracjach `usage.cost` ze wszystkich prób w USD. Gdy brakuje danych, rezerwa pozostaje w liczniku dziennym. Przekroczenie zarezerwowanego pułapu przez dostawcę blokuje dalsze próby do końca dnia UTC. Weryfikuj kwoty z raportem dostawcy.
- HTTP 404, 408, 429, 5xx, brak połączenia, przekroczenie czasu i niezgodność szkicu ze schematem pozwalają przejść do następnego modelu. Precyzyjny powód zawiera `attempts[].status`. Po 429, 5xx, timeout lub awarii sieci router tymczasowo pomija dany model. `attempts[].sent` oznacza podjęcie próby sieciowej, niezależnie od odebrania danych przez operatora.
- Odrzucenie autoryzacji, przekierowanie, niedozwolony host lub inna niż żądana nazwa zwróconego modelu kończą próby. Limit czasu obejmuje pobranie katalogu i ponowienia. Rozwiązywanie nazw przez system, blokada na wolumenie oraz rozliczenie mogą wydłużyć rzeczywisty czas obsługi PHP. Brak odpowiedzi pozostawia użytkownikowi możliwość ręcznego uzupełnienia danych.
- Wycena lokalna tekstu i obrazu korzysta z rezerwy na bajty wejścia, grafikę i maksymalną liczbę tokenów wyjścia. STT rozlicza rozpoczęte sekundy WAV. TTS korzysta z szacowanej rezerwy tokenów dźwięku. W trybie live rezerwowany jest cały potwierdzony pułap operatora. Żadne z tych przybliżeń nie zastępuje rachunku.

Źródła taryf porównawczych obejmują [katalog tekstu i obrazu](https://openrouter.ai/api/v1/models), [STT](https://openrouter.ai/api/v1/models?output_modalities=transcription), [jednostkę czasu Qwen3 ASR](https://openrouter.ai/qwen/qwen3-asr-0.6b) i [TTS](https://openrouter.ai/api/v1/models?output_modalities=speech). W pliku konfiguracyjnym `input_usd_m` oraz `output_usd_m` oznaczają dolary za milion jednostek, a przy `unit=seconds` dolary za milion sekund. Po zmianie cennika sprawdź jednostki i zaktualizuj zatwierdzoną kopię polityki.
