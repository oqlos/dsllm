# DSLLM 36 · trzy wdrożenia w Docker Compose

## Podgląd na swoim komputerze

Wymagany jest Docker z Compose v2 dla Linuksa x86-64. Rozpakuj całą paczkę na lokalnym systemie plików z obsługą uprawnień Unix. Użyj świeżej kopii demonstracyjnej bez kluczy operatorów, plików `config/local.php` i danych produkcyjnych. Pierwsze budowanie obrazu pobiera pakiety Debiana.

```sh
cd dsllm/compose
chmod +x ../plesk/sorust/component/_bin/dsllm34-fees
sh dev.sh start
sh dev.sh code
```

Ostatnia komenda wyświetli kod do logowania w demonstracyjnym PersonAuth. Zachowaj go dla siebie. Użyj adresu `127.0.0.1` z tabeli, bo aplikacja sprawdza dokładny adres portalu.

| Widok | Konto testowe | Adres |
|---|---|---|
| Kuchnie Poznań | customer | http://127.0.0.1:8413/projekt/kuchnie-poznan |
| CNC Łódź | customer2 | http://127.0.0.1:8413/projekt/cnc-lodz |
| Serwis Gdańsk | customer3 | http://127.0.0.1:8413/projekt/serwis-gdansk |
| Raport i warianty wdrożenia | admin | http://127.0.0.1:8411/wyniki |
| Application | admin | http://127.0.0.1:8412/ |
| Stan API i Sorust | dowolne | http://127.0.0.1:8413/healthz |

W trybie podglądu usługa `worker` wykonuje po jednym kroku co około dwie sekundy. Obsługuje wspólny wolumen, API sklepu i atrapę OQLLM. Prześlij model albo wybierz film, z którego przeglądarka pobierze trzy kadry, aby sprawdzić postęp. Do diagnostyki służą polecenia poniżej.

```sh
sh dev.sh status
sh dev.sh logs
sh dev.sh pause
sh dev.sh tick
sh dev.sh resume
sh dev.sh stop
```

Polecenie `tick` przetwarza jeden krok najstarszego oczekującego zadania. Zatrzymanie przez `stop` pozostawia dane demonstracyjne w wolumenie projektu `dsllm36dev`. Używaj podglądu na prywatnej stacji roboczej. Wariant `dev.yaml` publikuje cztery porty na adresie lokalnym hosta i używa mostu Dockera. W trybie podglądu maszyna może mieć łączność z Internetem, ale OQLLM pozostaje w trybie `mock`.

Polecenie `python3 vm/config.py` pozwala dodatkowo sprawdzić wynik łączenia plików Compose, ścieżki montowań, tryby sieci, porty, konfigurację atrapy OQLLM i uruchamianie kolejki. Zapis kontroli konfiguracji znajdziesz w `evidence/config.json`. Ten krok wymaga Pythona 3.9 lub nowszego na stacji operatora.

## Test niezależny od podglądu

Z katalogu `dsllm/compose` uruchom poniższe polecenia. Jeśli `dev.sh start` zbudował już lokalny obraz, możesz pominąć budowę.

```sh
docker build --platform linux/amd64 -t dsllm/php36:lab .
docker compose -f compose.yaml config --quiet
docker compose -f compose.yaml -f dev.yaml config --quiet
sh run.sh
```

Test korzysta z osobnego projektu o unikalnej nazwie i tworzy własne wolumeny. Po teście usuwa te kontenery i wolumeny. Wymaga kodu wyjścia 0 i wiersza `COMPOSE36 PASS`. Domyślna konfiguracja nie publikuje portów. Usługi nginx, PHP-FPM i OQLLM współdzielą wyłącznie interfejs pętli zwrotnej. Osobny kontener `fees` udostępnia proces Rust przez gniazdo Unix. Pomocnik testowy przekazuje gotowy deskryptor 3. PHP działa jako UID 10001, proces rozliczeń jako UID 10002, a atrapa OQLLM jako UID 10003. Skrypt testowy uruchamia kolejkę poleceniami PHP CLI w kontrolowanej kolejności.

### Co sprawdza test

1. Cztery portale, odpowiedź `fees=sorust`, wyliczenie 800 gr od 100 zł, ochronę dostępu do plików serwera, obcy nagłówek Host oraz 24 pliki PWA porównane z SHA-256.
2. Cztery zakupy podstawowe obejmujące gabaryt, kuriera, automat paczkowy i usługę na termin. Kontrola odczytu obejmuje pozycje w demonstracyjnym Base oraz podpisane dokumenty.
3. Trzech partnerów i trzy firmy przechodzą od linku i zgody przez ofertę, umowę, fakturę z testowym UPO, płatność Stripe, PayU lub Przelewy24 oraz rozliczenie partnera. Następnie administrator publikuje trzy marki z trzema pozycjami katalogu każdej z nich. Trzech klientów kupuje po jednej pozycji i ocenia zamówienia po odbiorze.
4. W każdej marce klient przechodzi test tekstu, obrazu, transkrypcji i syntezy mowy. Kontrola obejmuje zgody, potwierdzenie wymiaru, siedem formatów modelu, kosztorys i kompletność podpisanego SVGDoc. Model jest symulowany, a generowanie geometrii i weryfikacja dokumentu wykonują się w PHP.
5. Panel administracyjny trzykrotnie sprawdza import, zgodę i wycofanie zgody, rozdzielenie wyników symulacji i wizyt, publikację po ponownym uwierzytelnieniu, konflikt wersji oraz wycofanie publikacji. Decyzje o zmianie wariantów pochodzą z danych syntetycznych.
6. Kolejka obsługuje pliki OBJ i STL z trzech różnych projektów, kontroluje wymiary oraz dwa kadry JPEG z każdej demonstracji. Test obejmuje zmianę postępu, blokadę obcego dostępu i anulowanie. Dwa kadry są symulacją wejścia wideo.
7. Po restarcie kontenera PHP następuje ponowne logowanie, odczyt siedmiu zamówień i trzech rozliczeń, kontrola stanu monitora oraz porównanie czterech stron P2 i ich zasobów. Dla każdej marki sprawdzamy konta kupującego i sprzedawcy, łącznie 12 prób odczytania obcych zamówień i 12 prób ich zmiany.
8. Test obciążenia wykonuje kolejno po 100 zapytań GET do każdego nowego katalogu. Każde zapytanie ma pustą historię ciasteczek i sprawdza identyfikator marki, cenę, liczbę pozycji oraz brak cudzych zamówień. Pomiar obejmuje HTTP i odczyt JSON. Współbieżność wynosi 1. Percentyle wynikają z metody najbliższej rangi. Wynik w emulacji zależy od obciążenia hosta i nie określa pojemności produkcyjnego serwera.

Trzy marki działają w jednej instancji demonstracyjnej ze wspólnym katalogiem kont. Test potwierdza rozdzielenie dostępu na poziomie sklepu i roli. Nie sprawdza oddzielnych serwerów klientów, kont produkcyjnych, zewnętrznych API, płatności pieniężnych, panelu Plesk ani urządzeń mobilnych. Adresy i wewnętrzne nazwy zawierające liczbę 34 zachowują zgodność z dotychczasowym API. Wydanie testowe wskazuje pole `lab_release`.

## Odtworzenie zapisanego przebiegu

Zapis `evidence/compose.log` pochodzi z maszyny jednorazowej QEMU TCG z 1 emulowanym CPU, 1536 MiB RAM, bez karty sieciowej i dysku. Wewnątrz działa rzeczywisty demon Dockera z magazynem `vfs`, Compose v2 i cztery usługi. Komunikat o wyłączonym przekazywaniu IPv4 wynika z izolacji sieci gościa. Użyto `docker import` obrazu przygotowanego przez `vm/build.py` z lokalnych pakietów Debiana. Ten sam generator tworzy warstwę wykonawczą w Dockerfile. Aplikacja korzysta z PHP i binarki Sorust. Python służy wyłącznie do przygotowania obrazu i maszyny testowej.

Weryfikator porównuje zawartość wydania z manifestem, skróty plików wejściowych i znaczniki przebiegu. Odczytuje też wynik pomiarów i kod wyjścia gościa. Kontrola spójności plików nie zastępuje niezależnego audytu.

```sh
php verify.php evidence/compose.log
```

Do powtórzenia tej samej próby przygotuj zaufane pakiety x86-64 Debiana 13, w tym PHP 8.4 CLI, FPM, common, OPcache i mbstring, nginx, busybox-static, docker.io, docker-cli, docker-compose, containerd, runc, tini, qemu-system-x86, seabios, tzdata, Python 3, narzędzia coreutils oraz czytelne jądro Linuksa z obsługą initramfs i cgroups v2. W zapisie użyto jądra 6.12.117 cloud. Generator wykorzystuje ścieżki Debiana oraz `ldd` dla zaufanych składników systemowych. Z katalogu `dsllm/compose` wykonaj poniższe polecenia, wskazując czytelne jądro x86-64.

```sh
export KERNEL="/boot/vmlinuz-$(uname -r)"
bash vm/replay.sh > nowa-proba.log 2>&1 && php verify.php nowa-proba.log
```

Narzędzie uruchamia osobnego Dockera wewnątrz gościa i nie korzysta z gniazda Dockera hosta. Zwykła próba `sh run.sh` korzysta z lokalnego Dockera bez pośrednictwa QEMU. Wersja przeglądarkowa z publikacją portów i budowa przez publiczne repozytorium Debiana są oddzielnymi ścieżkami od przebiegu zarejestrowanego w gościu.

