# Sorust w DSLLM 34

Komponent `dsllm34_fees` używa profilu `sorust.php-component/v1`, ABI 1, trybu worker. PHP uruchamia logikę aplikacji, w tym odczyt i zapis SVGDoc. Wyodrębniony proces Rust obsługuje podział kwoty w groszach. Nie przyjmuje identyfikatorów, danych klienta ani kodu do wykonania. Nie łączy się z innym serwerem. Obsługa żądań aplikacji nie wymaga Pythona, Dockera, Cargo, FFI ani funkcji uruchamiających procesy.

## Tryby uruchomienia

| DSLLM_SORUST_SOCKET | Wynik |
|---|---|
| Pusta lub nieustawiona zmienna | Obliczenie w PHP. Wystarcza dla hostingu współdzielonego. |
| /run/dsllm34-fees.sock | Obliczenie przez Rust i sprawdzenie wyniku w PHP. Wymaga demona na tym samym serwerze. |
| Błędna ścieżka, brak odpowiedzi, niezrozumiała ramka lub inny wynik | Błąd. Moduł nie zmienia automatycznie trybu w trakcie rozliczenia. |

`/healthz` wykonuje to samo wywołanie dla 10 000 groszy i 8%. Oczekiwane pola to `runtime=php`, `fees=sorust` lub `fees=php` i `test_fee_grosz=800`.

### Kontrakt

PHP wywołuje `Sorust34::split($grossGrosz, $feeBps)` przez wspólną funkcję `fees()`. Obsługiwany zakres wynosi 0–1 000 000 000 000 groszy i 0–10 000 punktów bazowych. Jeden punkt bazowy to 0,01%. Zaokrąglenie wynosi jeden grosz w górę od dokładnie połowy grosza. Wynik składa się z kwoty prowizji i pozostałej kwoty. Każde połączenie z lokalnym gniazdem Unix przenosi jedną ramkę ASCII, z pojedynczymi spacjami i zakończeniem LF.

```text
S34 149900 800
S34 149900 800 11992 137908
```

Pierwszy wiersz to żądanie, drugi to odpowiedź obejmująca również oba argumenty. Worker odrzuca m.in. argumenty ze znakiem i prefiksem zerowym. Na żądanie przewidziano bufor 32 bajtów i sekundę na wczytanie. Worker obsługuje klientów kolejno. Dostęp wymaga członkostwa w grupie gniazda. W środowisku testowym bez systemd program obsługuje też opcję `--socket /bezwzgledny/katalog/plik.sock`. Używaj jej wyłącznie w nowym, prywatnym katalogu.

## Budowa i kontrola

Gotowa binarka wymaga Linux x86_64 oraz glibc co najmniej 2.34. Kontrakt PHP obejmuje wersje 8.2–8.4 w wydaniu 64-bitowym. Do działania nie potrzeba kompilatora. Do przebudowy na hoście budującym wymagane są powłoka POSIX, PHP CLI, linker systemowy i rustc. Próba używała kompilatora 1.85.1. Katalog wynikowy musi być nowy.

```sh
cd sorust
php -n verify.php
./build.sh ./nowy-komponent
php -n verify.php ./nowy-komponent
cd ..
sh tests/sorust.sh
```

Skrypt PHP sprawdza zamknięty profil tego konkretnego komponentu, źródło, uprawnienie do uruchomienia i skrót binarki. Autentyczność dostarczonego wydania trzeba ustalić oddzielnie. Podczas odbioru dodatkowo użyto przypiętego [oryginalnego walidatora wellmanifest/sorust](https://github.com/wellmanifest/sorust/blob/main/src/sorust/php_component.py) o SHA-256 `977221b8851d1abb1fa9c70403c4beb2be3168999b8614afa8193c9b21907800` na maszynie budującej. Walidator nie jest częścią wersji wdrożeniowej.

## Wyniki i ograniczenia

- [Build](evidence/build.txt) obejmuje testy Rust, kontrolę PHP, walidator Sorust i zgodność ponownej kompilacji.
- [Próba serwera](evidence/qemu.log) zawiera pomiary przy 259 przypadkach dla każdej implementacji i kontrolę całego stosu w gościu Linux bez sieci zewnętrznej.
- Samo dzielenie kwoty jest szybsze w PHP. Narzut połączenia z gniazdem przewyższa koszt tego działania. Pomiar w emulacji QEMU nie prognozuje wydajności na VPS.
- Moduł nie przelicza walut, nie wystawia faktur ani nie wysyła przelewów. Wyliczenie prowizji stanowi jedynie część procesu obsługi zamówienia.

Konfigurację dla serwera opisuje [infra/README.md](../infra/README.md).
