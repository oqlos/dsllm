# SVGDoc Studio 0.16.0

Źródłowy pakiet roboczy to SVGDoc-Workspace-0.16.0.zip, katalog src/svgdoc/studio/src. Używamy plików core.js i preview.js oraz gotowego czytnika z template.mjs (reader.b64) i końcowej części zaufanego szablonu (bootstrap.svgpart). Nie pobieramy kodu czytnika z wczytanego pliku klienta. Kodek serwerowy w dsllm/core/dsllm/svgstore29.py odczytuje svgdoc.collection/1 z profilem svgdoc.studio/v1, DOCUMENT SVGDOC VERSION 2. Zewnętrzną okładkę i skrypty pomija. Nowy plik powstaje z lokalnego szablonu. Testy obejmują oryginalny Raport-pomiarow.svgdoc.svg, edycję formularza i powtórny odczyt w serwisach. Zachowaj wspólny układ folderów dsllm/core i dsllm/interaction przy uruchamianiu serwera.

## Licencja

Kod własny SVGDoc jest na licencji Apache-2.0 (decyzja właściciela z 26 grudnia 2026). Jej tekst jest w pliku [LICENSE](../../LICENSE). Części dołączone zachowują własne licencje.
