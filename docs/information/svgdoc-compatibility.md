---
{
  "schema": "wellmanifest.docs/document/v1",
  "id": "svgdoc-compatibility",
  "kind": "information",
  "version": 2,
  "title": "Zgodność DSLLM z SVGDoc i HI",
  "status": "implemented",
  "owner": "oqlos/dsllm",
  "scope": "repository",
  "created": "2026-12-26",
  "updated": "2026-12-26",
  "review_after": "2027-03-26",
  "source_revision": "5565d609689f37a2148e35eb3028aa3ef34c2421",
  "affected_repositories": [
    "oqlos/dsllm"
  ],
  "evidence": [
    "repo://oqlos/dsllm/core/dsllm/cross_project_matrix.py",
    "repo://oqlos/dsllm/core/tests/test_cross_project_matrix.py"
  ]
}
---

# Zgodność DSLLM z SVGDoc i HI

<!-- docs:section purpose -->
## Cel

Ta strona mówi, które dokumenty otwierają się zarówno w DSLLM, jak i w SVGDoc Studio.

<!-- docs:section scope -->
## Zakres

| Projekt | Rewizja | Licencja | Czyta `svgdoc.collection/1` |
| --- | --- | --- | --- |
| `oqlos/dsllm` | `5565d609` | Apache-2.0 | tak |
| SVGDoc Studio | archiwum `SVGDoc-Workspace-0.25.0.zip` | Apache-2.0 dla kodu własnego; części dołączone mają własne licencje | tak |
| `heyasa/ecosystem-hi` | `1baa9fb3` | brak | nie, repozytorium nie ma jeszcze schematu ani kodu |

<!-- docs:section evidence -->
## Dowody

Test otwiera te same dokumenty czytnikiem DSLLM (Python) i czytnikiem SVGDoc Studio (JavaScript). Plik `interaction/svgdoc18/core.js` jest identyczny bajtowo z czytnikiem w archiwum 0.25.0, dlatego podstawowy test nie potrzebuje archiwum.

```bash
python3 core/tests/test_cross_project_matrix.py
SVGDOC_ZIP=/sciezka/SVGDoc-Workspace-0.25.0.zip python3 core/tests/test_cross_project_matrix.py
```

Drugie polecenie porównuje też 121 przykładów z archiwum. 26 grudnia 2026 oba przeszły.

<!-- docs:section content -->
## Wynik

- Dokumenty poprawne dają w obu czytnikach tę samą treść.
- Oba odrzucają złą sumę pliku, nieznany schemat, kolekcję z podpisami, wiele wersji pliku, inny tytuł, brak stanu i podwójną kolekcję.
- DSLLM jest ostrzejszy. Odrzuca też dodatkowe pole w modelu, zły lub powtórzony identyfikator, uszkodzony XML i `DOCTYPE`. SVGDoc Studio otwiera takie pliki.

Wśród sprawdzonych przypadków każdy dokument przyjęty przez DSLLM otworzył się w SVGDoc Studio, ale nie zawsze odwrotnie.

<!-- docs:section limitations -->
## Ograniczenia

Test nie obejmuje dokumentów z hasłem ani dużych wydań offline (`distribution=True`).

<!-- docs:section next_actions -->
## Dalsze kroki

- Archiwum 0.25.0 nie ma jeszcze pliku licencji. Następne wydanie SVGDoc powinno zawierać tekst Apache-2.0.
- Gdy `heyasa/ecosystem-hi` dostanie schemat, dodaj jego czytnik do testu.
