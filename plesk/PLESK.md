# Plesk · PHP-FPM i Sorust
Pakiet DSLLM-Plesk-34.zip działa na Linuksie bez Pythona, kontenerów, bazy SQL i Composera. Na prywatnej subskrypcji użyj PHP 8.4 64-bit. Komponent Sorust deklaruje zgodność z PHP 8.2–8.4, test wykonano na 8.4. Nie instaluj żadnej części tego wydania demonstracyjnego na publicznym serwerze z danymi klientów.

## 1. Katalog domeny
Rozpakuj ZIP w prywatnym katalogu subskrypcji. Dla każdej z czterech domen testowych ustaw ten sam katalog główny witryny, wyłącznie public/ w obrębie wydania. Nie publikuj katalogu głównego archiwum. Wszystkie domeny wymagają TLS i wspólnego użytkownika systemowego. Ogranicz dostęp do sieci testowej.

Wymagane są openssl, sodium, session, mbstring, json, ctype, hash, fileinfo, filter i zlib. Sprawdź dostęp do openssl.cnf. Na początek ustaw memory_limit 512M, post_max_size 40M, upload_max_filesize 24M i zgodny limit żądania w nginx. Wyłącz display_errors i włącz log_errors. W konfiguracji używającej pliku local.php potrzebna jest funkcja putenv. Możesz zamiast pliku przekazać zmienne bezpośrednio do FPM i CLI.

## 2. Konfiguracja
Skopiuj config/local.example.php do config/local.php. Zastąp cztery adresy .test własnymi adresami HTTPS bez końcowego ukośnika. Nazwa SW_WDROZENIA_URL jest historycznym identyfikatorem zmiennej dla portalu wdrozenie.pl. SW_PERSONAUTH_URL oznacza własny adres symulatora. Nie kieruj go na zewnętrzne konto.

Ustaw SW_DATA na stałą, bezwzględną ścieżkę prywatną poza wydaniem i public/. Utwórz katalog z uprawnieniami 0700 dla użytkownika PHP. Weryfikuj uprawnienia open_basedir. Pliki konfiguracyjne, kody i kopie danych pozostaw poza zasięgiem HTTP. Przed aktualizacją zatrzymaj zapisy, zachowaj kompletny katalog danych wraz z ukrytymi .volume i .initialized oraz konfigurację. Klucz wolumenu przechowuj w chronionej kopii. Po odtworzeniu unieważnij sesje. Nie podłączaj magazynu Python z v33 bezpośrednio do tej wersji. Przenieś projekty przez eksport i import zgodnych SVGDoc. Migracja całego archiwalnego rejestru nie jest automatyczna.

## 3. Uruchomienie
Uruchom w katalogu wydania jako użytkownik PHP-FPM, używając tej samej wersji PHP dla CLI i witryny.

- sha256sum --quiet -c SHA256SUMS.txt
- php bin/console.php init
- php bin/console.php verify
- php bin/console.php code

Ostatnia komenda wyświetla lokalny kod do profilu demo. Nie umieszczaj go w adresie URL ani w logach. Połączenia testowe realizują symulatory. Wszystkie dane projektu i rejestrów są zapisywane jako podpisane, szyfrowane pliki SVGDoc. Sesje, blokady, klucze i konfiguracja to oddzielne pliki techniczne. Ten wariant wykorzystuje lokalne blokady plików na pojedynczym hoście.

## 4. nginx i Apache
Kieruj żądania wraz z parametrami i oryginalnym Host do public/index.php. Przekaż HTTPS po stronie serwera i HTTP_AUTHORIZATION dla klienta terminalowego. W konfiguracji z Apache działa public/.htaccess z mod_rewrite. Upewnij się, że nginx nie przechwytuje wirtualnych adresów JS, SVG, CSS i ZIP. W wariancie nginx samodzielnie przekieruj żądania do kontrolera. Nie wklejaj całego bloku server do panelu dodatkowych dyrektyw. Przykłady i procedurę opisuje infra/README.md.

Sprawdź /healthz na każdej domenie. Oczekuj runtime php, test_fee_grosz 800 i właściwego identyfikatora platformy. Odpowiedź 421 oznacza niezgodność domeny albo protokołu. Kod 503 wymaga sprawdzenia dostępu do danych i ewentualnego gniazda. Przy błędzie 500 wyszukaj identyfikator trace w logu FPM. Wyłącz pełne parametry logowania w logach HTTP.

## 5. Sorust
Na VPS x86-64 użyj instrukcji infra/README.md. Sprawdź wykonywalność sorust/component/_bin/dsllm34-fees i uruchom php sorust/verify.php. Po instalacji procesu Rust ustaw DSLLM_SORUST_SOCKET na /run/dsllm34-fees.sock. Sprawdź, czy /healthz zwraca fees sorust. Uszkodzone gniazdo przerywa obliczenie. Na hostingu współdzielonym zostaw pustą wartość. PHP wtedy samodzielnie oblicza prowizje. Żadne żądanie nie uruchamia kompilatora.

## Granice dostępu
SW_PROFILE=demo jest przeznaczony dla izolowanego laboratorium. Symuluje tożsamość, bramki, dostawy i księgowość. SW_PROFILE=external wymaga oddzielnego katalogu danych, HTTPS, cURL, rejestracji klientów OAuth i zweryfikowania zgodności PersonAuth z kontraktem src/External.php. Udostępnia tylko logowanie, obsługę konta oraz autoryzowane API core i apps. Operacje handlowe pozostają wyłączone w tym profilu.

Katalog kont przygotuj na podstawie config/directory.example.json. Wypełnij prywatnie dane aplikacji, callback, identyfikator sub, członkostwo i sekret TOTP. SW_IDCARD=1 wymaga przypięcia lokalnego idcard do sub. Przekaż dane z bezpiecznego źródła na standardowe wejście php bin/console.php provision. Import zastępuje cały katalog i unieważnia poprzednie sesje. Sprawdź rejestrację, wylogowanie i cofnięcie dostępu w piaskownicy dostawcy przed dopuszczeniem użytkowników.
  
## Sprawdzenie całego wydania
Pierwszą kopię porównaj z sumą SHA-256 otrzymaną poza dokumentem. Zweryfikowanym wcześniej skryptem można następnie sprawdzić pełny SVGDoc bez uruchamiania jego JavaScriptu. Użyj php -d memory_limit=512M bin/verify-release.php DSLLM-v34.svgdoc.svg. Opcjonalny argument na końcu to ścieżka do nowego prywatnego katalogu, do którego skrypt zapisze załączniki. Narzędzie rozpoznaje wyłącznie testowy klucz wydania DSLLM 34.
