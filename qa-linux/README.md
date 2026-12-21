# DSLLM 36 · pełna próba instalatora i PHP z Sorust w maszynie Linux

Test uruchamia jednorazową maszynę x86-64 z 512 MiB RAM. Pobiera wyłącznie zawartość ze zweryfikowanego manifestu wydania, dwa skrypty instalatora, lokalne narzędzia systemowe i ten zestaw testów. Maszyna startuje z obrazu w RAM i ma tylko interfejs sieciowy pętli zwrotnej. Zatrzymanie maszyny usuwa utworzone środowisko. Stan produkcji, skonfigurowane domeny i klucze operatorów pozostają poza próbą.

## Powtórzenie

Na zaufanej stacji Linux x86-64 przygotuj QEMU, jądro x86-64 z obsługą initramfs, statyczny BusyBox z poleceniami su i ip, nginx, PHP CLI i PHP-FPM z tej samej wersji ABI. Skrypt korzysta z narzędzi ldd, timeout i powłoki POSIX. W gościu potrzebne są moduły aplikacji, posix, pcntl i możliwość uruchamiania procesów. Pakiet testowy powstał w oparciu o układ bibliotek Debiana i PHP 8.4. Na innej dystrybucji sprawdź ścieżki i listę modułów w image.php.

Z katalogu głównego rozpakowanej paczki wykonaj poniższe polecenia. Jeśli jądro nie jest czytelne dla użytkownika, wskaż lokalną czytelną kopię. Maszyna korzysta z emulacji TCG i nie wymaga KVM.

```sh
export KERNEL="/boot/vmlinuz-$(uname -r)"
export PHP_CLI="$(command -v php8.4)"
export PHP_FPM="$(command -v php-fpm8.4)"
export NGINX="$(command -v nginx)"
export BUSYBOX="$(command -v busybox)"
export SW34_EXT="$("$PHP_CLI" -n -r 'echo ini_get("extension_dir");')"
sh dsllm/qa-linux/run.sh > wynik-vm.log 2>&1 && tail -n 16 wynik-vm.log
```

Skrypt przyjmuje dwa opcjonalne argumenty. Pierwszy wskazuje źródło wydania zawierające SHA256SUMS.txt i wszystkie jego pliki. Drugi wskazuje katalog instalatora. Domyślne ścieżki to ../plesk i ../plesk-installer względem katalogu testu. Używaj zaufanego wydania i programów ELF. Skrypt sprawdza każdą sumę, z kolei instalator wymaga przypiętego skrótu manifestu. Kod wyjścia 0 wymaga kompletu znaczników i powodzenia systemu gościa. Na wolniejszym procesorze trzeba zwiększyć limit 450 sekund w run.sh.

## Przebieg

1. Gość weryfikuje brak Pythona i Dockera. Uruchamia proces Rust jako UID 10002. Pomocnik testowy przekazuje mu gniazdo Unix na deskryptorze 3 w konwencji aktywacji gniazd systemd.
2. Użytkownik PHP o UID 10001 wykonuje plan i apply z parametrami --local, --socket=/run/dsllm34-fees.sock i --target=/opt/dsllm34. Skrypt sprawdza aktywowane wydanie, porównuje plik wykonywalny Rust z kopią będącą własnością roota i ponownie uruchamia proces roboczy. Katalog danych to /opt/dsllm34/shared/var.
3. Testy PHP CLI w zainstalowanym wydaniu obejmują 259 porównań kwot, błędne ramki gniazda, współbieżną płatność, dokumenty umowy i faktury, cofnięcie rozliczenia, konta, uprawnienia, historię projektów, publikację wersji, ich przywracanie oraz Studio z 18 koszykami. Studio odczytuje i sprawdza pakiety dla każdej z trzech marek.
4. nginx przekazuje ruch do PHP-FPM. Pula używa pliku config/local.php utworzonego przez instalator. Polecenie probe odpytuje cztery portale na lokalnych portach 8411–8414. Test sprawdza 24 zasoby PWA, ścieżki zastrzeżone i cztery zakupy w trzech firmach.
5. Oddzielny scenariusz HTTP w http-cycle.php prowadzi trzy polecenia przez umowę, fakturę, testową bramkę, rozliczenie partnera, zatwierdzenie i publikację własnej marki. Użytkownik końcowy robi zakupy w każdym nowym sklepie, sprzedawca realizuje usługę lub wysyła produkt, a kupujący potwierdza odbiór i ocenia zamówienie.
6. Po restarcie PHP-FPM użytkownicy ponownie się logują. Test odczytuje zamówienia z podpisanymi SVGDoc, stan rozliczeń oraz oceny własnych sklepów. Klient terminalowy sprawdza trzy portale, jednorazowość kodu i unieważnienie sesji. Na końcu PHP weryfikuje integralność plików wolumenu.

## Zakres

Maszyna odtwarza warstwę aplikacji pod nginx i PHP-FPM. Usługa Rust działa w gościu, jej gniazdo przekazuje pomocnik testowy. Licencjonowany panel Plesk, prawdziwy menedżer systemd, publiczny DNS, certyfikaty TLS oraz konta zewnętrzne pozostają poza zakresem. Przepływy PersonAuth, Base.com, InPost, Stripe, PayU, Przelewy24, wFirma i KSeF używają lokalnych symulacji. Obsługę aplikacji natywnych na docelowych systemach sprawdzają osobne testy. Próba dotyczy jednego hosta w profilu demonstracyjnym. Nie stanowi pomiaru wydajności serwera produkcyjnego.

## Dowody wykonania

W pliku evidence/linux.log znajduje się zapis konsoli maszyny. Plik evidence/result.json zawiera wynik wyliczony przez php verify.php. Uruchom to polecenie w katalogu dsllm/qa-linux. Możesz dołączyć jako argument ścieżkę do nowego logu. Weryfikator porównuje skróty instalatora, manifestu, tożsamość marek, ceny, sumy i odczyty po restarcie. To kontrola spójności plików i wyników, bez zdalnego poświadczenia autentyczności środowiska.

Kwota 176,24 zł oznacza prowizję od czterech zamówień pilota o wartości 2 203 zł. Trzy osobne koszyki w sklepach wygenerowanych w przebiegu HTTP odpowiadają trzem kwotom additional_shop_fee_grosz w raporcie. Rozliczenia partnerskie wyniosły łącznie 1 800 zł za trzy wdrożenia. Wszystkie kwoty są testowe.
