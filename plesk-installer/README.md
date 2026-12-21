# Instalacja 36 · prywatny pilot na Plesk Linux

Wydanie 36 zachowuje zgodność z API 34 i katalogiem instalatora 35. Do pakietu dodano warstwę P2 i trzy osobne poprawki Android 34.0.1. Podpisane archiwa wzorcowe 34.0.0 pozostały w oryginalnej formie. Poniższe czynności uruchamiają wyłącznie profil demonstracyjny. Użyj danych przykładowych i ogranicz dostęp na poziomie sieci lub hostingu przed udostępnieniem domen.

## Najkrótszy start bez Pleska

Użyj PHP CLI 8.4 na Linuksie jako zwykły użytkownik. Z głównego katalogu rozpakowanej paczki wykonaj poniższe polecenia. Instalator sam tworzy docelowy katalog, konfiguruje wolumen poza wydaniem i sprawdza pakiety. Na potrzeby lokalnej próby zostaw porty 8411–8414 wolne.

```bash
T="$HOME/dsllm-demo"
php dsllm/plesk-installer/install.php plan --target="$T" --local
php dsllm/plesk-installer/install.php apply --target="$T" --local
php "$T/current/bin/console.php" code
SW_DATA="$T/shared/var" bash "$T/current/tests/serve.sh"
```

Otwórz http://127.0.0.1:8413/zakupy/kuchnie-poznan lub zamień końcówkę na cnc-lodz albo serwis-gdansk. Panel partnerów działa na porcie 8411, Studio na 8412, lokalny symulator logowania na 8414. Nie publikuj w internecie tej instancji ani kodu dostępu do ról. Na prawdziwym hostingu serwer WWW używa PHP-FPM, pomiń tam skrypt serve.sh.

## Przed instalacją na serwerze

1. Zweryfikuj SHA-256 pobranego ZIP. Przy pierwszym rozpakowaniu zachowaj ukryte pliki, wielkość liter i układ organizacji. Potrzebne są sąsiadujące katalogi dsllm/plesk i dsllm/plesk-installer. Pozostałe repozytoria zawierają podgląd, narzędzia budowania i testy. Nie umieszczaj całego ZIP w httpdocs.
2. Przygotuj osobną subskrypcję z czterema istniejącymi witrynami HTTPS, certyfikatami oraz wspólnym użytkownikiem systemowym i katalogiem domowym. Ustaw dostęp prywatny na każdej z nich. Kolejność hostów to wdrozenie, application, sklep, symulator PersonAuth. Nie wykorzystuj domen obsługujących już klientów. Instalator nie zmienia DNS, certyfikatów, użytkowników ani ustawień wersji PHP.
3. Uruchom PHP-FPM 8.4 64-bit i wybierz to samo PHP do CLI. Kontroler wymaga openssl z działającym openssl.cnf, sodium, session, mbstring, json, ctype, hash, fileinfo, filter oraz zlib. Potrzebne są funkcje putenv, symlink, readlink, flock, rename, fsync i identyfikacja UID przez POSIX lub /proc. Ustal memory_limit 512M, post_max_size 40M, upload_max_filesize 24M i zgodny limit żądania w nginx. Ustaw display_errors na Off i log_errors na On. Wyklucz z dzienników parametry logowania i autoryzacji.
4. Przewidź miejsce na aplikację i prywatne dane. Wersja zajmuje około 36 MiB. Katalog nadrzędny celu musi istnieć. Konto subskrypcji musi mieć prawo do zapisu, ścieżka nie może zawierać dowiązań ani spacji. Zapewnij dostęp open_basedir do kodu i danych oraz gniazda w trybie Rust. Wersja korzysta z lokalnych blokad plików i jednego serwera.
5. Przy pierwszym uruchomieniu na koncie subskrypcji ustaw pusty, dedykowany katalog docelowy. Nie kopiuj zawartości dawnych serwerów do shared/var. To konfiguracja dla nowych instalacji. Wcześniejsze zgodne projekty przenoś przez eksport i import SVGDoc. Nie ustawiaj dodatkowych SW_* lub DSLLM_SORUST_SOCKET w CLI i FPM, bo zmienne środowiskowe mają pierwszeństwo przed konfiguracją.

## Wybierz tryb obliczeń

- Na własnym VPS x86-64 administrator może zainstalować usługę Rust i gniazdo systemd z prywatnej, oddzielnej, sprawdzonej kopii pakietu. Wymaga to istniejącej, dedykowanej grupy użytkownika puli. Przed przejściem dalej użyj polecenia verify z [sorust/README.md](sorust/README.md). Gniazdo domyślne to /run/dsllm34-fees.sock.
- Na hostingu współdzielonym pomiń usługę i argument --socket. Wszystkie funkcje pilota pozostają w PHP. Gdy gniazdo skonfigurowano, jego awaria zatrzymuje obliczenia. Nie ma samoczynnego przełączenia sposobu rozliczania.
- Wariant Sorust wykorzystuje protokół sorust.php-component/v1 do wydzielonego podziału kwot w groszach. Logika portali i obsługa SVGDoc są w PHP. Nie trzeba instalować Pythona, Dockera, Cargo ani Composera.

## Instalacja kontem systemowym subskrypcji

Przykład dotyczy prywatnego środowiska czterech domen .test. Ustaw wartości zgodne z własną subskrypcją. Dla prywatnego środowiska o nazwach np. sklep.lab.firma.pl wymagane są jednocześnie --private-staging, etykieta lab, dev, demo, stage, staging lub test oraz zewnętrzne ograniczenie dostępu. Flaga jedynie deklaruje wcześniejsze odizolowanie środowiska. W poleceniach pomiń cały argument --socket, jeżeli nie korzystasz z procesu Rust.

```bash
PHP=/opt/plesk/php/8.4/bin/php
T=/var/www/vhosts/host.test/dsllm
SITES=wdrozenie.test,application.test,sklep.test,login.test
I=dsllm/plesk-installer/install.php
"$PHP" "$I" plan  --target="$T" --domains="$SITES" --socket=/run/dsllm34-fees.sock
"$PHP" "$I" apply --target="$T" --domains="$SITES" --socket=/run/dsllm34-fees.sock
"$PHP" "$I" status --target="$T"
```

Plan weryfikuje manifest źródła i parametry bez zapisu. Apply utrzymuje blokadę wdrożenia, sprawdza 157 plików oraz przypięty manifest, tworzy wersję w releases, sprawdza konfigurację, podpisane aplikacje, działanie prowizji i integralność wolumenu. Dopiero po powodzeniu podmienia względne dowiązanie current. Identyczna konfiguracja i źródła wskazują tę samą wersję. Wydanie zawiera generowane deployment.json i config/local.php. Nie zmieniaj ich ręcznie. Zmiany wprowadzaj przez następną komendę apply. Próba z uszkodzonym pakietem albo niedostępnym gniazdem nie przełącza aktywnego wydania.

## Ustawienie domen i sprawdzenie

Administrator Pleska może skierować cztery przygotowane witryny na dsllm/current/public przez [admin/roots.php](admin/README.md). **Uruchamiaj go tylko ze sprawdzonej kopii należącej do administratora.** Przykład wymaga ustawienia zmiennych również w sesji administratora.

```bash
HOME35=/var/www/vhosts/host.test
SITES=wdrozenie.test,application.test,sklep.test,login.test
php dsllm/plesk-installer/admin/roots.php --home="$HOME35" --domains="$SITES"
php dsllm/plesk-installer/admin/roots.php --home="$HOME35" --domains="$SITES" --apply
```

Bez dostępu do CLI Pleska wskaż w panelu dla każdej domeny ten sam podkatalog dsllm/current/public. Nie publikuj shared, releases ani dwóch katalogów źródłowych. W konfiguracji nginx z Apache zapewnij mod_rewrite, obsługę public/.htaccess i przekazywanie wirtualnych ścieżek do PHP także dla JS, CSS, PNG, SVG, WebManifest i ZIP. W czystym nginx dopasuj kontroler do istniejącej lokalizacji witryny. Zachowaj HTTP_HOST, REQUEST_URI, HTTPS, HTTP_AUTHORIZATION oraz wszystkie parametry. Nie ufaj dowolnemu nagłówkowi X-Forwarded-Proto od klienta. Szablony w ../plesk/infra służą próbom w izolacji. Ich ścieżki, ustawienia env oraz gniazda są przeznaczone dla maszyny testowej. Zachowaj konfigurację generowaną przez Pleska.

Sprawdź po ustawieniu domen jako użytkownik subskrypcji, z tej samej sieci i zaufanym certyfikatem każdej domeny. Probe wymaga działającego DNS, HTTPS, allow_url_fopen i dostępu do hostów z serwera. Nie omija kontroli TLS. Weryfikuje cztery odpowiedzi /healthz i tryb rozliczeń. Osobno sprawdź kontroler z przeglądarki. Jeśli pula używa cache kodu lub dowiązań, przeładuj odpowiednią pulę przez panel przy zmianie wersji.

```bash
"$PHP" "$I" probe --target="$T"
"$PHP" "$T/current/bin/console.php" code
```

## Przywracanie

Przed zmianami zatrzymaj zapisy. Wykonaj chronioną kopię shared/var razem z ukrytymi .volume i .initialized oraz konfiguracją i manifestami. Zgubienie klucza uniemożliwi odczyt danych. Zachowaj klucz w prywatnym magazynie i nie wkładaj go do ZIP. Aktywacja i cofnięcie konfiguracji nie cofają zamówień ani płatności.

```bash
"$PHP" "$I" rollback --target="$T"
"$PHP" "$I" probe --target="$T"
"$PHP" dsllm/plesk-installer/verify-web.php --target="$T"
```

Ostatnie polecenie sprawdza ponownie cztery domeny oraz pobiera strony, style, skrypty, katalog każdego sklepu i 24 zasoby PWA. Oczekuje wyniku WEB35 PASS. Weryfikuje sumy otrzymane po HTTPS względem lokalnie przypiętej wersji. To wykrywa m.in. odpowiedzi HTML zwracane zamiast plików JavaScript przez błędną regułę nginx. Test nie wysyła formularzy i nie dokonuje zakupu. Używa danych hostów z lokalnej instalacji.

Rollback wymaga wcześniejszego aktywnego wydania z tym samym przypiętym manifestem serwera. Po pierwszej instalacji nie ma poprzedniej wersji. Cofnięcie zmiany DNS lub dokumentów witryny i usługi systemowej to osobne czynności opisane w instrukcjach admin i sorust. Nie usuwaj działającego gniazda podczas korzystania z niego przez aktywne wydanie.

### Kontrola odtworzenia

W razie uszkodzenia pliku danych wstrzymaj ruch, zapisy z CLI i zadania cykliczne. Zabezpiecz cały bieżący wolumen do diagnozy. Przywróć zgodną kopię do oddzielnego prywatnego katalogu z zachowaniem właściciela, plików ukrytych i praw. Pomiń stare sesje. W oknie serwisowym zamień katalog shared/var na odtworzony katalog w tym samym systemie plików. Uruchom status jako użytkownik subskrypcji. Polecenie sprawdza odczyt każdego dokumentu i tworzy katalog sesji. Zaloguj się od nowa i sprawdź liczbę zamówień, ich kwoty oraz stan rozliczeń według ostatniej spójnej kopii. Uruchom verify-web.php. Jeżeli którakolwiek kontrola nie powiedzie się, pozostaw witrynę wyłączoną do czasu ustalenia przyczyny.

W tests/accept.sh ta próba korzysta z chwilowej kopii w odizolowanym katalogu i czterech zamówień demonstracyjnych. Wdrożenie wymaga odrębnego mechanizmu szyfrowania, rotacji i przechowywania kopii poza serwerem.

## Testy bez fizycznego Pleska

Z głównego katalogu paczki uruchom kolejno poniższe próby. Wykonują operacje na izolowanych danych. Symulator panelu i zarządcy nie zmieniają konfiguracji systemu.

```bash
bash dsllm/plesk-installer/tests/accept.sh
php dsllm/plesk-installer/admin/tests/run.php --integrated
php -n dsllm/plesk-installer/sorust/tests.php
php dsllm/qa-linux/verify.php
php wdrozenie/settlement/reconcile.php
```

Przebieg całej maszyny opisuje [dsllm/qa-linux](../qa-linux/README.md). Ustawienia produkcyjnej tożsamości i usług zewnętrznych wymagają oddzielnej weryfikacji. Ten instalator nie włącza sprzedaży produkcyjnej.
