# Terminal DSLLM w profilu demonstracyjnym

Aplikacja obsługuje parowanie z urządzeniem tylko w `SW_PROFILE=demo`. Adres portalu identyfikuje sesję. Używaj dokładnie tego adresu w przeglądarce i terminalu. W profilu zewnętrznym ta ścieżka pozostaje wyłączona.

## Test automatyczny na Linuxie

W katalogu aplikacji uruchom w pierwszym terminalu polecenia

```bash
export SW_DATA="$(mktemp -d)"
export SW_PROFILE=demo
printf '%s\n' "$SW_DATA"
bash tests/serve.sh
```

W drugim terminalu przejdź do tego samego katalogu. Zastąp ścieżkę poniżej wartością wyświetloną w pierwszym terminalu. Podczas parowania komputer potrzebuje rozszerzenia OpenSSL oraz włączonego `allow_url_fopen`. Test wymaga też funkcji `proc_open` w PHP CLI do uruchomienia klienta. Serwer WWW nie korzysta z tej funkcji.

```bash
export SW_DATA="/ścieżka/z/pierwszego/terminala"
export SW_PROFILE=demo
php tests/device.php
php bin/console.php verify
```

Test nawiązuje sesje HTTP z trzema portalami przez testowy serwer tożsamości. Sprawdza odmowę bez logowania lub świeżego potwierdzenia, ponowne użycie kodu, ograniczenia tempa, limit sześciu błędnych prób, odwołanie sesji, uprawnienia pliku, separację portali i dostęp przez `get` oraz `post`. Test pobiera formularz i skrypt, a decyzje wysyła żądaniami HTTP. Nie uruchamia silnika JavaScript. Użyj świeżego katalogu danych przy każdym uruchomieniu, ponieważ test wyczerpuje na jednym koncie limit prób na pięć minut.

## Próba ręczna

Na komputerze z serwerem pobierz hasło do lokalnej makiety PersonAuth poleceniem `php bin/console.php code` w tym samym środowisku `SW_DATA`. Wybierz portal. SzybkaWycena używa portu 8413, Application portu 8412, a Wdrożenie portu 8411. Na maszynę kliencką wystarczy przenieść `bin/device.php`.

```bash
export DSLLM_DEVICE_URL=http://127.0.0.1:8413
php bin/device.php login
```

W ciągu pięciu minut otwórz adres z terminala. Zaloguj się jako `customer3` i odśwież kartę parowania. Kliknij link ponownego potwierdzenia i zaloguj się na to samo konto. Wróć do karty parowania, przepisz kod i zaakceptuj. Używaj wyłącznie kodu z własnego terminala. Teraz możesz sprawdzić konto oraz zapytać o uchwyt.

```bash
php bin/device.php status
php bin/device.php get /api/apps/szybkawycena/config
printf '%s' '{"text":"uchwyt","point":"LOD01A"}' | php bin/device.php post /api/p1/commerce/cnc-lodz/plan
php bin/device.php logout
```

CLI nie pobiera plików binarnych. Obsługuje polecenia z wynikiem JSON do 8 MiB. Na innym hoście użyj `--url=https://adres-portalu` i w razie potrzeby `--ca=/ścieżka/ca.pem` przy każdej komendzie. Kontrola certyfikatu pozostaje aktywna. W przypadku PHP-FPM zapewnij przekazywanie nagłówka Authorization do PHP jako `HTTP_AUTHORIZATION`.

Sesja ma uprawnienia zatwierdzającego konta i trwa maksymalnie 15 minut. Serwer przechowuje skróty tokenów w chronionym SVGDoc. Plik techniczny klienta zawiera aktywny token i wymaga ochrony. Na Linuxie trafia do `$HOME/.dsllm34` lub katalogu wskazanego przez `DSLLM_DEVICE_HOME`, z prawami 0700 dla katalogu i 0600 dla pliku. Polecenie `logout` odwołuje dostęp na serwerze i usuwa lokalny plik. Nie wysyłaj pliku razem z projektem ani dziennikami.
