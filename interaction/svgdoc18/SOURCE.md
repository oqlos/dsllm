# SVGDoc Studio 0.18.0

Źródło stanowi roboczy pakiet SVGDoc-Workspace-0.18.0.zip, katalog svgdoc/studio. Pliki core.js oraz preview.js pochodzą z src. Czytnik reader.b64 powstał w Node.js przez `reader([])` z src/template.mjs, bez opcjonalnych komponentów aplikacyjnych. bootstrap.svgpart to końcówka SVG generowanego przez `SVGDoc.render`, począwszy od znacznika `foreignObject`. Plik ten uruchamia lokalny czytnik. Nie należy podstawiać do niego kodu od nadawcy dokumentu. Wspólny panel szyfrowania i podpisów opisuje [SECURE30.md](../SECURE30.md).

## Licencja

Kod własny SVGDoc jest na licencji Apache-2.0 (decyzja właściciela z 26 grudnia 2026). Jej tekst jest w pliku [LICENSE](../../LICENSE). Części dołączone zachowują własne licencje.
