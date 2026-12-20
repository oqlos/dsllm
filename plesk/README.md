# DSLLM 34 · serwer PHP
- [START.md](START.md) zawiera adresy i ścieżki demonstracyjne.
- [PLESK.md](PLESK.md) i [infra/README.md](infra/README.md) opisują prywatne wdrożenie.
- [TESTY.md](TESTY.md) zawiera wyniki i ograniczenia.
- [Sorust](sorust/README.md) obsługuje podział kwot w Rust. Gdy nie ustawiono gniazda, ta sama funkcja działa w PHP.
- [Sprzedaż](resources/sales/README.md), [zakupy](tests/commerce.md), [tożsamość w terminalu](tests/device.md), [projekty](tests/projects.md) i [wcześniejsze API](tests/legacy.md) mają osobne instrukcje.
- [NATIVE.md](tests/evidence/NATIVE.md) dotyczy tylko rozpakowanego DSLLM-Build-34.zip na oddzielnej stacji budującej.

Użyj czystej instalacji. W public/ są wyłącznie kontroler i reguły serwera. Dostęp do plików z releases/, resources/, var/ i config/ poza kontrolerem jest niedopuszczalny. Nie publikuj środowiska symulacyjnego w internecie. Po instalacji domyślny profil oczekuje czterech lokalnych adresów. Skonfiguruj własne HTTPS przed próbą na serwerze.
