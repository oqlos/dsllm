# Sorust dla PHP-FPM na osobnym VPS

Moduł dsllm34-fees oblicza podział kwoty w groszach. Instalator przeznaczono dla administratora jednego prywatnego wdrożenia Linux x86-64 z systemd. Współdzielony hosting może korzystać z wbudowanych obliczeń PHP, pozostawiając pustą zmienną DSLLM_SORUST_SOCKET.

## Przygotowanie

1. Zweryfikuj pochodzenie i sumę archiwum. Rozpakuj oddzielną kopię administracyjną w katalogu należącym do root, np. /root/dsllm35. Zachowaj układ dsllm/plesk i dsllm/plesk-installer. Wywołuj skrypt z tej kopii. Użytkownik aplikacji nie może nadpisywać skryptu ani żadnego katalogu powyżej. Nie uruchamiaj kodu z konta klienta z uprawnieniami root.
2. Ustal rzeczywiste konto użytkownika FPM. Przygotuj oddzielną grupę dostępu lokalnego, np. sw-fees, której jedynym członkiem jest to konto. Konto i grupa muszą już istnieć. Sprawdź również mapowania katalogowe poza lokalnym systemem użytkowników. Numer UID i oba GID muszą wynosić przynajmniej 1000. Nazwa konta i dedykowanej grupy może zawierać małe litery ASCII, cyfry, podkreślenie i łącznik. Skrypt nie modyfikuje członkostwa. Po zmianie grup odśwież pulę FPM zgodnie z polityką serwera.
3. Wybierz zaufany plik PHP CLI 8.2–8.4 z dostępnymi funkcjami proc_open i stream_socket_client. W przykładzie zastąp ścieżkę i nazwy konta oraz grupy. Skrypt korzysta z narzędzi systemctl, systemd-analyze, timeout, getent, id oraz setpriv z /usr/bin. Polecenia hosta wymagają bezpośrednio dostępnych programów pod tymi ścieżkami i właściciela root. Pliki oraz ich katalogi nie mogą mieć włączonego zapisu przez grupę i pozostałe konta.
4. Przygotuj okno serwisowe. W trakcie zmiany jednostek obliczenia Sorust mogą być chwilowo niedostępne. Ustawienia PHP-FPM i Pleska pozostają odrębnym etapem. To narzędzie nie tworzy domen, subskrypcji ani kont.

## Plan, instalacja, weryfikacja

Uruchom w katalogu dsllm/plesk-installer/sorust. Plan działa też bez uprawnień administratora. Sprawdza źródło, binarkę, manifest oraz oba szablony względem sum SHA-256 przypiętych w skrypcie. Konta, systemd i zgodność zastanego stanu są sprawdzane dopiero na serwerze. Wywołanie install lub rollback bez --apply tylko pokazuje plan.

```sh
PHP_CLI=/opt/plesk/php/8.4/bin/php
POOL_USER=pleskdemo
POOL_GROUP=sw-fees
"$PHP_CLI" -n service.php plan --fpm-user "$POOL_USER" --group "$POOL_GROUP"
"$PHP_CLI" -n service.php install --fpm-user "$POOL_USER" --group "$POOL_GROUP" --apply
"$PHP_CLI" -n service.php verify --fpm-user "$POOL_USER" --group "$POOL_GROUP"
```

Skrypt umieszcza plik wykonywalny 0755 i szablony 0644 w /opt/dsllm34-fees/releases/<hash> pod kontrolą administratora. systemd ładuje jednostki dsllm34-fees.service i dsllm34-fees.socket z /etc/systemd/system. Proces Rust korzysta z DynamicUser i odbiera od systemd gniazdo /run/dsllm34-fees.sock. Właścicielem gniazda 0660 jest root, a grupą wyłącznie dedykowana grupa subskrypcji. Dla niezależnych instalacji na jednym hoście potrzebne są inne nazwy i ścieżki, których ten wariant nie obsługuje.

Przed włączeniem gniazda w aplikacji verify wykonuje próbę po obniżeniu uprawnień do konta puli. Oczekuje 800 gr prowizji i 9200 gr dla sprzedawcy ze 100 zł. Przypisz DSLLM_SORUST_SOCKET=/run/dsllm34-fees.sock w instalatorze serwera albo w ustawieniach aplikacji. Sprawdź dostęp gniazda dla open_basedir, puli FPM, AppArmor i SELinux w zależności od serwera. Na każdej domenie sprawdź /healthz i wartości fees=sorust oraz test_fee_grosz=800. Ten ostatni krok testuje rzeczywistą konfigurację aplikacji, która może różnić się od PHP CLI.

## Aktualizacja i powrót

Po zweryfikowaniu nowej kopii uruchom install z tą samą grupą i kontem. Identyczny zestaw binarki i szablonów przechodzi test bez ponownego uruchomienia. Zmiana treści zachowuje poprzednią wersję oraz próbuje automatycznie przywrócić ją po błędzie. Ręczne zmiany jednostek lub niezgodność sum plików blokują zastąpienie. Przywracanie używa ostatniego zapamiętanego zestawu.

```sh
"$PHP_CLI" -n service.php rollback --fpm-user "$POOL_USER" --group "$POOL_GROUP" --apply
```

**Uwaga** Gdy w /opt/dsllm34-fees/state.json pole previous jest puste, rollback odłącza obie jednostki. Najpierw usuń ścieżkę gniazda z konfiguracji PHP, przeładuj odpowiednią pulę i potwierdź fees=php na wszystkich domenach. Po wycofaniu pliki archiwalne pozostają pod /opt/dsllm34-fees. Nie kasuj ich przy działającej usłudze.

Jeżeli proces przerwano w trakcie zapisu, pending.json blokuje kolejne zmiany. Przełącz aplikację na PHP, zabezpiecz kopię stanu, porównaj before i target z dziennikiem systemd oraz state.json. Administrator powinien przywrócić zgodny zestaw, sprawdzić sumy plików wskazane w stanie, wykonać systemd-analyze verify obu jednostek i systemctl daemon-reload. Przenieś znacznik przerwania do archiwum dopiero po uzgodnieniu plików z rejestrem. Dla aktywnej wersji powtórz verify.

## Testy

Jako zwykły użytkownik uruchom php -n tests.php --syntax w rozpakowanym pakiecie. Test wykonuje prawdziwe systemd-analyze verify na kopiach jednostek w katalogu tymczasowym. Sterowanie usługą i dostęp do gniazda symuluje lokalna klasa testowa. Opcję --syntax można pominąć na hoście bez systemd-analyze. Przebieg w tests.log nie zmieniał konfiguracji serwera. Osobną próbę PHP i rzeczywistego procesu Rust w systemie Linux opisano przy testach maszyny wirtualnej. Uruchomienie menedżera systemd w docelowej subskrypcji pozostaje do sprawdzenia.

- [Aktywacja gniazd systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.socket.html)
- [Sprawdzanie jednostek systemd-analyze](https://www.freedesktop.org/software/systemd/man/latest/systemd-analyze.html)
- [Obniżenie uprawnień przez setpriv](https://man7.org/linux/man-pages/man1/setpriv.1.html)
