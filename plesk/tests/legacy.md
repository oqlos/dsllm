# Zgodność z wcześniejszym API kreatora

W PHP działają trzy profile dostarczone z wydaniem 34.0.0, czyli `kuchnie-poznan`, `cnc-lodz`, `serwis-gdansk`. Serwer odczytuje identyfikatory dopuszczonych wzorów z profilu sprawdzonego przez `StudioPackages`. Wybór profilu przez klienta nie przyznaje uprawnień użytkownika. Logowaniem zarządza wspólny moduł `/auth`.

Zasoby mają prefiks `/api/v1/` na portalu SzybkaWycena. Przekaż nagłówki `X-SW21: 1` i `X-Tenant: cnc-lodz` lub odpowiedni identyfikator drugiej firmy. Dla obu operacji POST wymagany jest JSON i pełny, zgodny z portalem `Origin`, bez dodatkowych parametrów URL.

| Metoda i operacja | Zakres |
| --- | --- |
| GET `experience`, `integration/experience`, `templates` | Opis wydania, kroki procesu i publiczne parametry wzorów. |
| GET `health`, `ask/status`, `speech/status` | Stan aplikacji. W tej warstwie wyłączone są zdalne rozpoznawanie mowy i model językowy. |
| POST `estimate` | Orientacyjne trzy warianty, części i koszty, PLN w groszach. Limit 8192 bajtów. |
| GET `customer/providers`, `customer/session` | Obsługiwany sposób logowania i własne konto klienta. Parametr `optional=true` zwraca `null` dla gościa. |
| GET `customer/personauth/start` | Zwykła nawigacja bez nagłówków. `return_to` musi wskazywać znaną ścieżkę firmy. Przekierowanie do `/auth/start` wraca do jej sklepu. |
| GET `session`, `stats/report` | Wymagana rola `business` z organizacji obsługującej wskazany profil. |
| POST `stats/events` | Wymagana zgoda i bieżąca rewizja. Kody administratora wymagają tej samej sesji co raport. Limit 256 bajtów. |

## Próba lokalna

Na serwerze PHP z działającą trasą portalu można wysłać poniższe zapytanie. Dla wbudowanego cennika wynik wariantu oszczędnego wynosi 694,95 zł.

```sh
url=http://127.0.0.1:8413
curl -fsS "$url/api/v1/estimate" \
  -H "Origin: $url" -H 'X-Tenant: cnc-lodz' -H 'X-SW21: 1' \
  -H 'Content-Type: application/json' \
  --data '{"template_id":"panel","params":{}}'
```

Z katalogu serwera uruchom `php tests/legacy.php`. Skrypt zakłada prywatny katalog tymczasowy i sprząta go po zakończeniu. Sprawdza dobór wzorów, role, separację firm, odmowę przy obcym źródle, brak zgody, relację liczby wycen do wejść oraz wyniki obliczeń.

Do testu zgodności użyto wyników wcześniejszej funkcji `app22.engine.quote`. Dla każdego materiału w kolejności z katalogu obliczono warianty domyślny, z wszystkimi minimalnymi i z wszystkimi maksymalnymi parametrami. Zapisano skrót odpowiedzi po ujednoliceniu zapisu JSON, z kodem HTTP w miejscu wyniku niedozwolonej konfiguracji. Sprawdzono 72 przypadki dla 8 szablonów, w tym 14 odmów. Test nie wymaga wcześniejszego serwera ani Pythona.

## Granice zgodności

- Dane materiałów, operacji i trzech magazynów w `resources/legacy/catalog.dsl.json` pochodzą z przykładowego katalogu v22. Formularz dopuszcza wyłącznie identyfikator wzoru, parametry i materiał. Tylko opublikowany cennik zawiera formuły. Wynik ma oznaczenie `demo`. Brak importu prywatnych cen, rezerwacji i rozliczeń w tej trasie.
- Statystyki obejmują dzienne liczniki jednej rewizji. Przykład komunikatu to `{"event":"visit","revision":1,"consent":true}`. Dane zapisywane są w zaszyfrowanym SVGDoc per profil. Przy zapisie usuwane są przeterminowane wiersze z tego profilu. Okno historii wynosi 180 dni, zakres raportu od 1 do 90 dni w strefie Europe/Warsaw. Raport nie zawiera danych o adopcji integracji. Deklarowany kod zdarzenia nie stanowi dowodu złożenia zamówienia ani rozliczenia płatności.
- Dotychczasowe operacje zapisu kont, zamówień, płatności, konfiguracji i projektów nie są przyjmowane pod `/api/v1`. Zwracany jest kod 410 dla obsłużonych żądań starego interfejsu. Użyj właściwych tras `/auth`, `/api/p1/commerce`, `/api/p1/projects` i `/api/p1/studio` z ich kontrolą uprawnień i nagłówkami.
- Dostarczone edytory przenośne v34 wykonują obliczenia bezpośrednio w aplikacji. PWA może ręcznie pobrać ceny sklepu z właściwego serwera HTTPS przez `/api/p1/commerce/{slug}/catalog`. Trasy zgodności służą wcześniejszym integracjom.
