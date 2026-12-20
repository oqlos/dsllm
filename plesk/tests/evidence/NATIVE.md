# Wydania testowe 34.0.0

Dla profili Kuchnie Poznań, CNC Łódź i Serwis Gdańsk powstały osobne APK, EXE x64, DEB amd64, PWA ZIP oraz samodzielny edytor SVGDoc. Plik SVGDoc z edytorem i przykładowy dokument projektu mogą mieć identyczną nazwę. Trzymaj je w osobnych katalogach.

Aplikacja otwiera edytor lokalnie. Dobór parametrów, przybliżony koszt i praca z dokumentem nie wymagają wysłania projektu. Wybór sklepu otwiera `https://szybkawycena.pl/zakupy/{slug}`, a współpraca prowadzi do `https://szybkawycena.pl/?projects=1`. Są to adresy docelowego wdrożenia. Działanie logowania, zamówień i usług sieciowych wymaga opublikowanego serwera. Przycisk sprawdzenia cen w PWA używa `GET /api/p1/commerce/{slug}/catalog` na tym samym serwerze HTTPS, sprawdza identyfikator firmy i nie załącza projektu. Odpowiedź demo nie potwierdza stanu u rzeczywistego producenta.

Na Plesku należy udostępnić strukturę PWA pod `/s/{slug}/app/`. Dla własnej domeny ustaw `origin` w profilu i przebuduj paczki oraz przypięte sumy kontrolne i klucze w PHP. Zmiana tekstu w wygenerowanych paczkach zrywa podpis. Na serwer trafia gotowe wydanie. Poniższe czynności wymagają osobnej maszyny do kompilacji.

## Odtworzenie na Linuksie

Użyte narzędzia obejmują Python 3.12 z zależnościami z `requirements28-native.txt`, Node, Go, JDK 21, Android SDK 36 z Build Tools 36.0.0, dpkg, fakeroot, osslsigncode i Chromium dla Playwright. Ustaw ścieżki do SDK oraz kompilatorów zgodnie z narzędziami v28. W katalogu głównym źródeł wykonaj poniższe polecenia w czystych katalogach wyjściowych.

```sh
cd szybkawycena/platform
export PYTHONPATH="$PWD:$PWD/../../dsllm/core"
python -m tools.v34.editions --out edit34
python -m tools.v34.build edit34/*/*-pwa.zip --out build34
python -m tools.v34.smoke --out build34 --public build34/public.test.pem --report /tmp/native34.json
python -m unittest discover -s tests/v34 -p test_native.py -v
python tests/v34/pwa_panel.py --out build34 --screens /tmp/screens
```

Użyto tymczasowych kluczy testowych. Kompilacja wytwarza nowy zestaw podpisów. Do produkcji potrzebne są trwałe klucze, właściwy certyfikat i odrębna procedura publikacji. Android może wymagać usunięcia poprzedniej aplikacji z innym podpisem. Przed usunięciem zapisz projekty jako SVGDoc.

## Zakres sprawdzenia

- Dla trzech wdrożeń sprawdzono manifest Ed25519, podpis APK i Authenticode, zgodność ładunków i odrzucanie zmienionych paczek oraz obcej firmy.
- Chromium sprawdziło PWA online i offline, lokalny SVGDoc oraz działanie zasobów APK z symulowanym mostem zapisu. Panel cen sprawdzono z odpowiedzią testową i odpowiedzią dla błędnej firmy.
- Instalację i usunięcie DEB przez dpkg sprawdzono w izolowanym katalogu. Kontrola EXE obejmuje strukturę PE64, podpis i zgodność zasobów. To wydanie nie było uruchamiane na Windows ani na urządzeniu lub emulatorze Androida.
- Wyniki zapisano w `evidence/v34/native.json`, `native.log` oraz `native.sha256`. Listę 23 sum SHA-256 sprawdza się z katalogu wydania poleceniem `sha256sum -c /ścieżka/do/native.sha256`.
