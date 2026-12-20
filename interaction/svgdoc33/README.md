# Wspólny czytnik SVGDoc w DSLLM 33

Nowe pliki pobierane z portalu i wydania przygotowane przez `dsllm.svgstore29.assemble` używają lokalnego czytnika z tego folderu. Pliki wcześniej wydane i podpisane zachowują własną wersję czytnika. Nowy podgląd odczytuje ich dokumenty jako dane. Edycja tworzy osobną kopię bez podpisu wydawcy.

## Jak odczytać wydanie

Pobierz zaufany plik SVGDoc i otwórz go w osobnej karcie przeglądarki. W zwykłej przeglądarce obrazów może pokazać się wyłącznie statyczna okładka. Zakładka **Wdrożenia** zawiera firmy z załączników o nazwach zakończonych na `-podglad.svgdoc.svg`. Wybierz firmę, potem **Aplikacja** albo **Projekt demo**. Przykładowe hasło do publicznych danych demonstracyjnych z v30 to `Projekt-demo-30!`. Przycisk **Zablokuj** zamyka podgląd. Przełączenie zakładki usuwa odblokowany widok. Pobranie pojedynczego załącznika z odszyfrowanego dokumentu pozostawia jawną kopię na urządzeniu.

Zrzuty pokazują publiczny edytor. Wybierz **Pobierz aplikację SVG**, żeby otworzyć aplikację w osobnej karcie. Pobieranie i uruchamianie plików z niezaufanych źródeł może być niebezpieczne. Sprawdzaj podpis z użyciem niezależnego punktu zaufania przed otwarciem aktywnej koperty. Kontrola sum SHA-256 załączników sprawdza jedynie spójność plików.

## Integracja

- `reader.b64` jest standardowym czytnikiem. Profil klienta dopuszcza do 32 załączników o łącznym rozmiarze 12 MiB, 20 MiB po dekompresji kolekcji i dokument poniżej 28 000 000 bajtów.
- `distribution.b64` obsługuje wyłącznie jawne wydania offline przygotowane opcją `distribution=True`. Limit wynosi 32 załączniki o łącznym rozmiarze 64 MiB i 96 MiB po dekompresji. Dokument musi być mniejszy niż 98 000 000 bajtów. Przy budowaniu zostaje 1024 bajtów rezerwy na podpis. API wczytywania projektów klienta zachowuje wcześniejsze ograniczenia. Profilu wydania nie należy wybierać na podstawie pól przesłanych przez klienta.
- `preview_jpeg` przyjmuje wybrany przez wydawcę publiczny JPEG do 1 MiB. Okładka jest jawna. Nie przekazuj zdjęć prywatnych. Dla archiwów szyfrowanych po stronie serwera pole jest odrzucane.
- Nowy plik powstaje zawsze z lokalnego wzorca. Funkcja `unpack` ignoruje kod otrzymanego pliku. Zaszyfrowane koperty serwera pozostają pasywne. Czytnik przeglądarkowy załączników używa wyłącznie tokenu danych profilu Studio. Kod podrzędnych dokumentów nie jest montowany. Własne pliki HTML, SVG i skrypty są wyświetlane jako tekst. Zakładki pokazują dwa poziomy dokumentów, w tym kolekcję firmy i jej projekt. Załączniki następnych poziomów można pobrać. Podgląd tekstowy obejmuje do 256 KiB. Rysunki DXF pokazują tylko uproszczony obrys LWPOLYLINE i otwory CIRCLE z przykładu w mm.
- Projekt używa podstawowego kodu Studio z `../svgdoc18`. W dostarczonym pakiecie SVGDoc Studio 0.20.0 plik `svgdoc/studio/src/core.js` jest identyczny bajtowo. Rozszerzenie pozostaje lokalnym profilem DSLLM. Nie zmieniano repozytorium upstream.

Przykład budowy publicznej dystrybucji offline w Pythonie, po ustaleniu ścieżek do zaufanych plików.

```python
from pathlib import Path
from dsllm import svgstore29 as doc

paths = [Path("01-Start.md"), *sorted(Path(".").glob("*-podglad.svgdoc.svg"))]
files = {p.name: p.read_bytes() for p in paths}
profile = dict(title="Pakiet testowy", category="DSLLM", tags=["SVGDoc"],
               modules=["files", "notes"], fields=[], columns=[], tasks=[], protection="public")
s = doc.initial()
raw = doc.assemble(profile, s, files, distribution=True)
assert doc.unpack(raw, distribution=True) == (profile, s, files)
with Path("Pakiet.svgdoc.svg").open("xb") as stream:
    stream.write(raw)
```

## Weryfikacja

Polecenia uruchom w katalogu głównym rozpakowanych źródeł. Testy wymagają zależności projektu i Pythona 3.12. Próby przeglądarkowe wymagają Playwright i Chromium. Ustaw `SW26_CHROMIUM`, jeśli Chromium znajduje się poza instalacją Playwright. Test wydania uruchamia aktywny SVG w Chromium, więc podaj zaufany lokalny plik z trzema początkowymi materiałami Markdown i trzema wydaniami demonstracyjnymi.

```bash
export PYTHONPATH="$PWD/dsllm/core:$PWD/dsllm/interaction:$PWD/dsllm/identity:$PWD/dsllm/gateway:$PWD/application-pl/studio:$PWD/wdrozenie/portal:$PWD/wdrozenie/settlement:$PWD/szybkawycena/platform"
python3 dsllm/interaction/svgdoc33/build.py --check
python3 dsllm/core/tests/test_reader33.py -v
python3 dsllm/interaction/tests/reader33_inert.py
python3 dsllm/interaction/tests/reader33_browser.py /sciezka/do/wydania.svgdoc.svg
```

Aby objąć testem 121 przykładów zewnętrznych, ustaw `SVGDOC20_ZIP` na pełną ścieżkę do SVGDoc-Workspace-0.20.0.zip. Skrypt nie rozpakowuje kodu do wykonywania. Porównuje model danych po odczycie, przebudowie i powtórnym odczycie. Bez archiwum pojedynczy test zgodności jest pomijany. Po zmianie `deck.js` lub `deck.css` uruchom `build.py` bez opcji, potem `build.py --check`. Zmiana wzorca wejściowego wymaga aktualizacji i przeglądu przypiętego skrótu SHA-256.

## Porównanie zamówień v33

Generator dodaje orders.js tylko do profilu dystrybucyjnego. Cztery jawne zamówienia testowe pokazują podział kwoty, zrzut, zdarzenia i załączniki. Test reader33_browser.py przyjmuje pełne wydanie z czterema dokumentami Zamowienie-*.svgdoc.svg oraz trzema wydaniami *-podglad.svgdoc.svg. Wariant zwykłego klienta nadal ma ten sam limit i standardowy podgląd.
