# Zgodność z SVGDoc i HI

DSLLM i SVGDoc Studio mają jeden wspólny format: `svgdoc.collection/1`. Repozytorium `heyasa/ecosystem-hi` nie ma jeszcze schematu ani kodu (rewizja `1baa9fb3`), więc nie ma w nim czego porównać.

| Projekt | Rewizja | Licencja | Czyta wspólny format |
| --- | --- | --- | --- |
| `oqlos/dsllm` | `5565d609` | Apache-2.0 | tak |
| SVGDoc Studio | archiwum `SVGDoc-Workspace-0.25.0.zip` | nieokreślona, archiwum podaje tylko licencje części dołączonych | tak |
| `heyasa/ecosystem-hi` | `1baa9fb3` | brak | nie |

Test otwiera te same dokumenty czytnikiem DSLLM (Python) i czytnikiem SVGDoc Studio (JavaScript). Plik `interaction/svgdoc18/core.js` jest identyczny bajtowo z czytnikiem w archiwum 0.25.0, dlatego podstawowy test nie potrzebuje archiwum.

- Dokumenty poprawne dają w obu czytnikach tę samą treść.
- Oba odrzucają złą sumę pliku, nieznany schemat, kolekcję z podpisami, wiele wersji pliku, inny tytuł, brak stanu i podwójną kolekcję.
- DSLLM jest ostrzejszy. Odrzuca też dodatkowe pole w modelu, zły lub powtórzony identyfikator, uszkodzony XML i `DOCTYPE`. SVGDoc Studio otwiera takie pliki.

Wniosek: dokument przyjęty przez DSLLM otworzy się w SVGDoc Studio, ale nie zawsze odwrotnie. Obowiązuje to dla sprawdzonych przypadków i dokumentów publicznych. Test nie obejmuje dokumentów z hasłem ani dużych wydań offline (`distribution=True`).

```bash
python3 core/tests/test_cross_project_matrix.py
SVGDOC_ZIP=/sciezka/SVGDoc-Workspace-0.25.0.zip python3 core/tests/test_cross_project_matrix.py
```

Drugie polecenie porównuje też 121 przykładów z archiwum. Dane macierzy są w `core/dsllm/cross_project_matrix.py`.
