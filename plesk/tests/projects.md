# Projekty i udostępnianie SVGDoc

## Testy

Uruchom polecenia z katalogu serwera. Test PHP zakłada własny katalog tymczasowy i usuwa go po zakończeniu.

```sh
php tests/projects.php
node tests/projects-frames.cjs | php tests/projects.php --frames
```

W drugim wariancie klient WebCrypto przygotowuje rzeczywiste zaszyfrowane wersje dokumentu dla właściciela i gościa. PHP sprawdza uprawnienia, podpisy, kolejność wersji, zmianę klucza po zmianie uprawnień, odrzucenie ponownego zapisu tej samej wersji i cofnięcie dostępu.

Test przeglądarkowy wymaga Node.js, Playwright i Chromium na komputerze testowym. W pierwszym terminalu uruchom cztery portale z nowym pustym katalogiem danych.

```sh
export SW_DATA="$(mktemp -d)"
printf '%s\n' "$SW_DATA"
tests/serve.sh
```

W drugim terminalu ustaw `SW_DATA` na ten sam katalog. Zmienna `SW26_CHROMIUM` może wskazywać własny plik wykonywalny Chromium. Test wykorzystuje wyłącznie lokalny profil demonstracyjny na adresach pętli zwrotnej.

```sh
export SW_PROFILE=demo
SW_CODE="$(php bin/console.php code)" node tests/projects-browser.cjs
php bin/console.php verify
```

Po teście zatrzymaj serwery. Każde powtórzenie wymaga nowego katalogu, bo test wypełnia początkowe limity kont. Opcja `--standard` pomija część prywatną. Przejścia przez edytor PWA, podpisany plik, edycję i historię oraz współdzielenie obejmują Kuchnie Poznań, CNC Łódź i Serwis Gdańsk. Test używa osobnych sesji dla właściciela i odbiorcy. Okno odbiorcy ma 390 × 844 piksele. Nie jest to test urządzenia z Androidem.

## Zasady przechowywania

- Zwykła edycja i wymiana z serwerem obejmują treść projektu. Użytkownik może pobrać podpisaną bieżącą wersję lub archiwum z historią. Archiwum pomija uprawnienia i zaproszenia. Zapis pliku na dysku serwera jest szyfrowany.
- W trybie prywatnym klucze i treść pozostają w przeglądarce. Serwer otrzymuje szyfrogram, koperty, publiczne klucze, wersję, podpisy i uprawnienia. Odciski należy porównać innym kanałem przed zatwierdzeniem. Własny plik klucza i hasło trzeba zabezpieczyć osobno. Cofnięcie dostępu odcina przyszłe wersje. Nie kasuje pobranych kopii.
- Trzy projekty na start i trzy za każde odebrane zamówienie to wspólny limit obu trybów. Zwykłe projekty mają dodatkowy limit 128 MiB na właściciela. Pojedyncza historia mieści do 100 wersji, a eksport do 32 załączników i 12 MiB łącznie z manifestem historii. Zdjęcie dodawane w formularzu może mieć do 4 MiB.
- Listy i uprawnienia pochodzą z chronionych plików SVGDoc danej organizacji. Przy dużej liczbie dokumentów wynikowy czas odczytu zależy od liczby i rozmiarów plików. Warto przeprowadzić test obciążenia na docelowym serwerze.

