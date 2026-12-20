# Plesk Obsidian na Linuksie · przełączenie czterech witryn

Ten krok jest opcjonalny. Ustawia katalog dokumentów czterech istniejących witryn na `dsllm/current/public`. Na serwerze bez dostępu administracyjnego wpisz tę ścieżkę w ustawieniach hostingu każdej domeny. Przed zmianami zapisz poprzednie ścieżki.

## Warunki

- Uruchom najpierw `install.php apply` jako użytkownik subskrypcji. Katalog docelowy ma postać `/var/www/vhosts/HOST/dsllm`. Wszystkie witryny należą do jednej subskrypcji. Kolejność to portal wdrożeniowy, application, sklep, symulator tożsamości.
- Przygotuj oddzielną subskrypcję testową z prywatnym dostępem, działającym TLS i PHP-FPM. Zabezpiecz cały testowy vhost przed ruchem publicznym, także gdy żądanie zawiera ręcznie podany nagłówek Host. Sam przyrostek domeny nie zapewnia izolacji. Sprawdź obsługę dowiązania current i przekazywanie żądań do kontrolera PHP zgodnie z instrukcją serwera. Narzędzie nie zakłada kont, nie modyfikuje reguł sieci, DNS, certyfikatów, ustawień PHP, nginx ani usługi Rust.
- Domyślne końcówki to .test, .local, .internal i .localhost. Przełącznik `--private-staging` jest deklaracją operatora, że dostęp został wcześniej ograniczony. Pozwala dodatkowo użyć etykiety dev, demo, lab, test, staging lub stage przed domeną nadrzędną, np. sklep.lab.firma.pl. Taką samą flagę przekaż instalatorowi. Program nie rozpoznaje faktycznego zasięgu sieci.
- Administrator Pleska uruchamia tylko sprawdzoną kopię `roots.php` z prywatnego katalogu użytkownika root, poza katalogami subskrypcji. Wymagane są PHP CLI 8.2–8.4 z POSIX i proc_open oraz `/usr/sbin/plesk`. Polecenia panelu są wywoływane jako tablice argumentów. Skrypt nie wykonuje PHP z katalogu klienta. Nie uruchamiaj go podczas innych zmian panelu.

## Podgląd, zapis i cofnięcie

W przykładzie katalogiem subskrypcji jest host.test. Dopasuj nazwy do własnej prywatnej instalacji. Wykonaj polecenia z katalogu zaufanej kopii skryptu. Na etapie podglądu nie ma zapisu konfiguracji.

```bash
ROOT=/var/www/vhosts/host.test
SITES=wdrozenie.test,application.test,sklep.test,login.test
php roots.php --home="$ROOT" --domains="$SITES"
```

Po sprawdzeniu czterech dotychczasowych ścieżek i wyników podglądu zastosuj zmianę.

```bash
php roots.php --home="$ROOT" --domains="$SITES" --apply
```

Program sprawdza oznaczenie katalogu instalatora, dowiązanie wydania, manifest, cztery adresy HTTPS w ustalonej kolejności, zawartość katalogu publicznego i aktualne ścieżki w panelu. Oczekuje w odpowiedzi `plesk bin site --info` jednej nazwy witryny (Domain name lub Site name) i jednej pełnej ścieżki (WWW-Root lub Document root). Format wyjścia może zależeć od wersji Pleska. Niejednoznaczny wynik, inna subskrypcja albo poprzedni katalog z dowiązaniem zatrzymują działanie. Sprawdź wtedy ręcznie ustawienia w panelu.

Kopia samych ścieżek trafia do `/var/lib/dsllm-plesk-admin/ID.json` z prawami 0600. Skrypt wypisuje ID i potwierdza zmiany ponownym odczytem CLI. Po błędzie podejmuje próbę przywrócenia tylko własnych zmian w odwrotnej kolejności. Jeśli panel przerwie operację lub zwróci inne ścieżki, porównaj wskazane domeny z kopią i popraw je ręcznie. Kopia nie zastępuje pełnego backupu subskrypcji. Zmiana czterech witryn nie jest transakcją atomową.

Po zapisaniu konfiguracji uruchom na koncie subskrypcji `php install.php probe --target=/var/www/vhosts/host.test/dsllm` z katalogu instalatora. Ten krok weryfikuje odpowiedzi HTTPS. Jeżeli test zwróci błąd, sprawdź vhosty i w razie potrzeby przywróć stare katalogi przed wycofaniem kodu. W poniższych poleceniach zastąp ID rzeczywistym identyfikatorem kopii. Skrypt rozpoznaje kopię tego samego wydania, subskrypcji i listy domen.

```bash
php roots.php --home="$ROOT" --domains="$SITES" --restore=ID
php roots.php --home="$ROOT" --domains="$SITES" --restore=ID --apply
```

## Weryfikacja bez panelu

Z katalogu admin rozpakowanej paczki, jako zwykły użytkownik, uruchom `php tests/run.php --integrated`. Test tworzy tymczasową instalację przez właściwy instalator PHP. Polecenia panelu wykonuje lokalny symulator CLI. Sprawdza blokadę, zakres domen, podgląd, zapis, ponowienie, zwrot po awarii i rozpoznanie niepełnego wycofania. Wynik zawiera [tests/results.log](tests/results.log). Krótszy wariant `php tests/run.php` odtwarza układ plików. Próba na serwerze z zainstalowanym Pleskiem pozostaje osobnym testem.

## Dokumentacja Pleska

- [Odczyt konfiguracji i opcje programu site](https://docs.plesk.com/en/for-hosters-and-providers/cli-linux/using-command-line-utilities/site-sites/)
- [Zmiana ścieżki przez plesk bin domain -u z opcją -www-root względem katalogu subskrypcji](https://support.plesk.com/hc/en-us/articles/12377087631255-How-to-change-the-document-root-for-a-single-domain-on-Plesk)
