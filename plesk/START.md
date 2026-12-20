# DSLLM 34 · trzy wdrożenia
20 grudnia 2026 · Wydanie testowe 34.0.0

## Zacznij od przykładu
W zakładce Wdrożenia wybierz Kuchnie Poznań, CNC Łódź lub Serwis Gdańsk. Przełącz widok z edytora na początek aplikacji. Kliknij zdjęcie, żeby je powiększyć. Przycisk Pobierz aplikację SVG zapisze samodzielny edytor z danymi firmy.

Projekt demo otwiera przykładowe dane hasłem Projekt-demo-34! To publiczne hasło do testów. W Poznaniu zobaczysz zdjęcia i listę elementów, w Łodzi rysunek DXF, a w Gdańsku zakres usługi.

W zakładce Zamówienia porównaj cztery zrealizowane zakupy testowe. Sprawdź przebieg dostawy, odbiór i podział kwoty. Każde zamówienie możesz pobrać w osobnym podpisanym SVGDoc.

## Jak pobrać aplikacje
1. Otwórz Wdrożenia i wybierz firmę.
2. W panelu tej firmy wybierz Pliki. Obok każdego pliku jest przycisk Pobierz.
3. Na Androidzie wybierz APK, na Windows x64 plik EXE, na Debianie lub Ubuntu amd64 pakiet DEB. Archiwum PWA służy do publikacji pod HTTPS. Plik SVG z edytorem działa bez instalacji.

Każde z trzech wydań zawiera manifest, podpis i publiczne klucze testowe. Instaluj je wyłącznie w środowisku testowym. Zapisz lokalne projekty przed wymianą aplikacji podpisanej innym certyfikatem. Sklep i współpraca kierują do szybkawycena.pl. Domenę trzeba obsłużyć własnym wdrożeniem lub zmienić w profilu i zbudować pakiety ponownie. Nie wprowadzaj prywatnych danych.

## Jak pobrać serwer
W górnej zakładce Pliki wybierz DSLLM-Plesk-34.zip. W środku są źródła PHP, komponent Sorust, podglądy, instalatory wszystkich trzech firm, konfiguracja i testy. Zakładka Plesk opisuje uruchomienie. Próba lokalna wymaga PHP i powłoki Bash. W czystym katalogu po rozpakowaniu uruchom bash tests/serve.sh, a w drugim terminalu php bin/console.php code.

- http://127.0.0.1:8411 otwiera panel partnera i sprzedaż wdrożeń.
- http://127.0.0.1:8412 otwiera konfigurator application.pl.
- http://127.0.0.1:8413 otwiera SzybkąWycenę. Spróbuj /zakupy/kuchnie-poznan, /zakupy/cnc-lodz albo /zakupy/serwis-gdansk.
- Port 8414 obsługuje ekran logowania. Wejdź do niego z portalu, wpisz kod z terminala i wybierz rolę. Wersja demonstracyjna korzysta z jednego prywatnego kodu dostępu do ról.

## Dla programisty
DSLLM-Build-34.zip to osobne źródła narzędzi do przebudowy aplikacji na stacji roboczej. Instrukcję zawiera szybkawycena/platform/docs/v34/NATIVE.md. Serwer działa bez tego archiwum. Kompilację aplikacji instalowanych wykonuje się poza Pleskiem.

Otwórz pobrany dokument w osobnej karcie aktualnej przeglądarki komputerowej. W podglądzie obrazu zobaczysz wyłącznie okładkę. Dokument zawiera duże pliki binarne i potrzebuje wolnej pamięci. Zapis zmian w czytniku tworzy kopię bez podpisu wydawcy.
