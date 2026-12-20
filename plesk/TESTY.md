# Wyniki wydania 34.0.0
Testy obejmują fikcyjne firmy i konta. Nie wysłano przesyłek ani faktur i nie pobrano pieniędzy.

## Trzy wdrożenia · cztery zakupy
| Wdrożenie | Zakup | Do zapłaty | Prowizja 8% |
| --- | --- | --- | --- |
| Kuchnie Poznań | Szafka z montażem | 1 499 zł | 119,92 zł |
| CNC Łódź | Panel z DXF | 425 zł | 34 zł |
| CNC Łódź | Uchwyt do punktu | 39 zł | 3,12 zł |
| Serwis Gdańsk | Wymiana opon | 240 zł | 19,20 zł |
| Razem | 4 odbiory | 2 203 zł | 176,24 zł |

Przed odbiorem w tym teście prowizja i kwota dla firmy pozostawały zerowe. Po odbiorze dla firm pozostało łącznie 2 026,76 zł. Próba równoległa potwierdziła płatność jeden raz. Pięć kolejnych prób zakończyło się konfliktem.

## Serwer
Linux x86-64 w QEMU, nginx 1.26.3, PHP-FPM 8.4.27 i proces Rust po gnieździe Unix. Środowisko gościa nie wymagało Dockera, sieci zewnętrznej ani Pythona. Sprawdzono cztery lokalne hosty, sprawdzono 24 pliki PWA, cztery zakupy i cztery odczyty po ponownym uruchomieniu FPM. Porównano 259 wyliczeń dla obu trybów. Dla prostej prowizji PHP działał szybciej od wywołania przez gniazdo. Pełny log zawiera sorust/evidence/qemu.log. Panel Plesk i aktywacja usługi przez uruchomiony systemd pozostają do sprawdzenia na serwerze docelowym.

## Sprzedaż, projekty i aplikacje
- PHP 8.4.28 i Chromium. Wszystkie cztery zakupy przy szerokości 360 px zakończyły się pobraniem zamówienia. Dla trzech PWA przekierowano żądania docelowej domeny na lokalne API PHP i potwierdzono nazwy i ceny.
- Studio. Trzy konfiguracje portali, trzy marki próbne i trzy marki utworzone po zakupie. W 18 koszykach wykonano 12 odbiorów i 6 zwrotów. Sprawdzono pobranie podpisanych zestawów, formularz, rozliczenie i ocenę.
- Projekty. Import, edycja, zdjęcia, zapis, wersje, przywracanie i eksport z podpisem. Dla każdej firmy dwie sesje WebCrypto sprawdziły udostępnienie, edycję i cofnięcie uprawnień E2EE. Test objął siedem wersji na firmę.
- Partnerzy. Trzy scenariusze od polecenia przez akceptację umowy, fakturę i symulowaną płatność do rozliczenia. Stripe, PayU i Przelewy24 dały w tym przykładzie 600 zł, 900 zł i 300 zł prowizji partnerskich. Sprawdzono także korektę 300 zł po zwrocie. Jest to odrębny proces od prowizji 8% za zamówienie.
- PersonAuth, Base.com, InPost, wFirma i KSeF korzystały z symulacji. Dla zewnętrznego profilu sprawdzono lokalne dane UserInfo, powiązanie IDCard, drugie użycie TOTP i unieważnienie sesji. Kontraktów produkcyjnych nie potwierdzono. Podpis serwera przy akceptacji umowy ma charakter testowy.
- API v1. W 72 przypadkach wyceny były zgodne z dawnym silnikiem. Archiwalne operacje zapisu zastępują bieżące żądania P0 i P1. Opis zawiera tests/legacy.md. Polecenia NL działają w zakresie reguł DSL.
- PWA działały online i offline. DEB zainstalowano, uruchomiono i usunięto w środowisku testowym. APK i EXE przeszły kontrolę zawartości i podpisów testowych. Zasoby interfejsu APK sprawdzono też z symulowanym mostem Androida. Nie uruchomiono tego wydania w Windows ani w Androidzie.

## Jak powtórzyć testy
Rozpakuj świeży DSLLM-Plesk-34.zip poza działającą witryną. Uruchom bash tests/check34.sh w środowisku Linux z PHP CLI, dostępnymi portami 8411–8414 oraz funkcjami proc_open i połączeniami z adresem zwrotnym. Wariant bash tests/check34.sh --browser wymaga dodatkowo Node, Playwright i Chromium. Zmienna SW26_CHROMIUM może wskazać plik wykonywalny przeglądarki. Próby funkcji Sorust opisano w sorust/README.md. Logi testów i manifesty znajdują się w tests/evidence/ i sorust/evidence/.
