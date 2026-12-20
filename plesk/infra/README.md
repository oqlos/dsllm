# Plesk i PHP-FPM · wdrożenie DSLLM 34

Wersja demonstracyjna działa w jednym katalogu aplikacji i rozpoznaje cztery wcześniej skonfigurowane adresy. Trzy firmy korzystają z oddzielnych ścieżek portalu SzybkaWycena. Wszystkie cztery adresy muszą trafiać do tej samej wersji aplikacji i współdzielić jej prywatny katalog danych.

## Ustawienia na serwerze

1. Na odizolowanej subskrypcji przygotuj Linux z PHP 8.2–8.4 64-bit, FPM i modułami wymaganymi przez `bin/console.php`. Sprawdź również dostęp PHP do systemowego pliku `openssl.cnf`. W trybie demonstracyjnym mock InPost potrzebuje go do utworzenia testowego klucza RSA. Używaj właściwego PHP danej subskrypcji zarówno dla serwera, jak i komend CLI.
2. Umieść wydanie poza katalogiem publicznym. Ustaw katalog dokumentów domen wyłącznie na podkatalog `public/` tego wydania. Nie udostępniaj katalogu całej aplikacji, informacji konfiguracyjnych ani kopii zapasowych przez HTTP. W FPM wyłącz wyświetlanie błędów, włącz ich rejestrowanie i wyklucz z dzienników pełne parametry powrotu z logowania. Zablokuj dostęp z internetu do środowiska demonstracyjnego.
3. Wybierz prywatny, bezwzględny `SW_DATA` poza `public/`, najlepiej poza katalogiem wydania. Użyj lokalnego systemu plików obsługującego `flock`, atomowy `rename` i prawa POSIX. Konto FPM musi być właścicielem katalogu oraz sesji. Ustaw 0700 dla tych katalogów. Katalog danych i plik .volume wymagają chronionej, spójnej kopii zapasowej przed aktualizacją. Nie zastępuj klucza istniejącego wolumenu.
4. Adresy `SW_WDROZENIA_URL`, `SW_APPLICATION_URL`, `SW_SZYBKAWYCENA_URL` oraz `SW_PERSONAUTH_URL` muszą być pełnymi, unikalnymi adresami bez ścieżki. Dla domen użyj HTTPS. W laboratorium dopuszczono wyłącznie HTTP na lokalnych portach 8411–8414. `SW_PROFILE=demo` używa fikcyjnych danych i operatorów. Nie wpisuj rzeczywistych sekretów do tego profilu.
5. Na hostingu współdzielonym pomiń `DSLLM_SORUST_SOCKET`. Na własnym VPS włącz proces opisany poniżej i ustaw `DSLLM_SORUST_SOCKET=/run/dsllm34-fees.sock`. Przy włączonym `open_basedir` sprawdź dostęp do danych, kodu, sesji i lokalnego gniazda zgodnie z polityką subskrypcji. Dla workera PHP musi mieć aktywne `stream_socket_client`. Plik `config/local.php` i zmienne puli muszą odpowiadać temu samemu profilowi. Zmienne środowiskowe mają pierwszeństwo.
6. Jako użytkownik puli, z pełną konfiguracją tego samego środowiska, uruchom w katalogu aplikacji `php bin/console.php init`, a następnie `php bin/console.php verify`. Nie uruchamiaj inicjalizacji na koncie root. Nie przenoś danych laboratoryjnych na serwer produkcyjny. Po zmianie wersji sprawdź odczyt dokumentów tym samym kluczem.
7. Skonfiguruj kierowanie żądań do `public/index.php`. Pierwotne URI wraz z parametrami i oryginalnym `Host` musi docierać do PHP. Zadbaj o informację HTTPS po stronie serwera. Dostępem do FPM i przekazaniem HTTPS zarządza zaufany nginx lub Apache danej subskrypcji. Zachowaj istniejący mechanizm odnowienia certyfikatów. Wyłącz cache dla dynamicznych odpowiedzi i unikaj przekazywania plików źródłowych jako statycznych.

### Szablony

`dsllm34.nginx.conf` oraz `dsllm34.pool.conf` są sprawdzonymi plikami dla odrębnego nginx i FPM na adresie zwrotnym. Pierwszy zawiera blok server i służy wyłącznie do osadzenia w sekcji http. W Plesku nie wklejaj go w całości do pola dodatkowych dyrektyw domeny i nie modyfikuj ręcznie plików generowanych przez panel. Na serwerze zarządzanym przez Plesk zachowaj istniejące bloki TLS, prawa użytkowników, nazwy usług, ścieżki i gniazda subskrypcji. Dopasuj sposób kierowania do kontrolera do wybranego trybu PHP. W wariancie nginx z Apache zapewnij obsługę pliku reguł w `public/` albo ustaw równoważne przekierowanie wewnętrzne. W wariancie samego nginx unikaj drugiej definicji tego samego location. Skontroluj kolejność obsługi ścieżek z rozszerzeniami JS, CSS i SVG, bo kontroler generuje także ich odpowiedzi.

Szablony testowe zakładają katalog aplikacji `/opt/dsllm34`, użytkownika puli `sw34-fpm`, użytkownika nginx `www-data`, gniazdo FPM `/run/sw34-fpm.sock` oraz dane `/var/lib/dsllm34`. Sprawdź składnię lokalnych konfiguracji FPM i nginx przed ich przeładowaniem. Po uruchomieniu odwiedź `/healthz` dla każdego adresu i potwierdź zgodność pola platform. Przetestuj logowanie, dostęp do katalogu i kontrolę prywatnych ścieżek.

## Opcjonalny proces Sorust na VPS

Do instalacji wymagany jest administrator Linux x86_64 z systemd oraz dostęp do grupy użytkownika puli. Pliki wykonywalne i jednostki powinny należeć do administratora. Konto aplikacji nie powinno ich nadpisywać. Gniazdo workera ma uprawnienia 0660 i jest przeznaczone tylko dla grupy tej instalacji. W pliku `dsllm34-fees.socket` zmień SocketGroup na odpowiednią grupę. W `dsllm34-fees.service` dopasuj ExecStart. Użyj oddzielnych ścieżek, gniazd i jednostek, gdy serwer obsługuje więcej niezależnych instalacji.

Po ustaleniu zaufanego pochodzenia wydania sprawdź komponent. Wykonaj następne polecenia dopiero po dopasowaniu obu jednostek i zainstalowaniu ich w `/etc/systemd/system/` pod tymi samymi nazwami.

```sh
php -n sorust/verify.php
systemd-analyze verify /etc/systemd/system/dsllm34-fees.service /etc/systemd/system/dsllm34-fees.socket
systemctl daemon-reload
systemctl enable --now dsllm34-fees.socket
```

Po włączeniu zmiennej środowiskowej puli i przeładowaniu FPM sprawdź `/healthz`. Oczekuj `fees=sorust`, `test_fee_grosz=800`. Klient PHP odrzuca błędne wyniki i awarię połączenia. Powrót do obliczeń PHP wymaga usunięcia zmiennej gniazda z konfiguracji i przeładowania FPM. Gdy stan usługi potwierdzi `fees=php`, wyłącz dedykowane jednostki przez `systemctl disable --now dsllm34-fees.socket` i `systemctl stop dsllm34-fees.service`.

## Odtworzenie próby w odizolowanym Linux

Uruchom z katalogu aplikacji. Host testowy wymaga Linux x86_64, PHP CLI i FPM 8.4, nginx, QEMU, statycznego BusyBox z poleceniami powłoki i su, timeout, ldd i jądra Linux obsługującego initramfs. Użyj zaufanych plików ELF. Generator testowy korzysta z ldd do lokalnego ustalenia bibliotek. Nie dystrybuuj utworzonego obrazu z bibliotekami hosta. Zmienna `SW34_EXT` w razie potrzeby wskazuje katalog modułów PHP m.in. dla mbstring, ctype, fileinfo, iconv i posix. Moduł pcntl służy tylko testom CLI, w tym symulacji przekazania deskryptora i współbieżności.

```sh
export KERNEL=/sciezka/do/vmlinuz
export BUSYBOX=/usr/bin/busybox
export PHP_CLI=/usr/bin/php8.4
export PHP_FPM=/usr/sbin/php-fpm8.4
export NGINX=/usr/sbin/nginx
export QEMU=/usr/bin/qemu-system-x86_64
sh tests/sorust-vm.sh
```

Skrypt tworzy tymczasowe initramfs z aplikacją i uruchamia VM z jednym procesorem, 256 MB RAM, bez dysku i bez karty sieciowej. Używa wyłącznie pętli zwrotnej. Pomija prywatną konfigurację, stan wdrożenia i binarne paczki klientów. Symuluje przekazanie deskryptora 3 przez systemd i uruchamia worker jako UID 10002. FPM działa na osobnym koncie UID 10001. Test obejmuje pełny kontroler HTTP w PHP. Jednostki systemd zweryfikowano składniowo, bez uruchamiania samego menedżera usług lub panelu Pleska.

W próbce `sorust/evidence/qemu.log` oddzielne katalogi umożliwiły testy CLI płatności, rozliczeń, projektów, zgodności i tożsamości z przykładowym katalogiem użytkowników. Przez HTTP sprawdzono 24 pliki trzech PWA względem ich sum SHA-256, cztery zakupy po zalogowaniu i odczyt tych samych czterech zamówień po restarcie FPM. Próba dotyczy lokalnych symulacji usług zewnętrznych. Nie uruchamia instalatorów aplikacji natywnych.

## Dokumentacja panelu

- [Ustawienia nginx dla hostów wirtualnych w Plesku](https://docs.plesk.com/en/administrator-documentation/website-management/web-servers/apache-and-nginx-webservers/adjusting-nginx-settings-for-virtual-hosts/)
- [Ustawienia hostingu w Plesk Obsidian](https://docs.plesk.com/en-US/obsidian/administrator-guide/77500/)
