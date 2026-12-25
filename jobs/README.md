# Kolejka zadań P2 dla Pleska

[Queue36.php](../plesk/src/Queue36.php) obsługuje dwa rodzaje zadań asynchronicznych.

- **CAD** liczy lokalnie trójkąty oraz minimalne i maksymalne współrzędne siatki OBJ lub STL. Wynik `aabb.size_mm` podaje rozmiar pudełka ograniczającego równoległego do osi X, Y, Z. Import zakłada milimetry i zachowuje obrót siatki.
- **Wideo** przetwarza od dwóch do sześciu kadrów JPEG wybranych w przeglądarce. OQLLM analizuje po jednym kadrze na iterację. Każda poprawna odpowiedź przechodzi przez walidator [Geometry DSL](../../szybkawycena/geometry/README.md). Użytkownik porównuje propozycje, koryguje je i potwierdza wymiary. Nie ma łączenia kadrów w bryłę ani automatycznego zatwierdzania projektu.

## Uruchomienie

Ustaw identyczne `SW_DATA`, ustawienia OQLLM oraz wersję PHP w procesach WWW i CLI. Oba procesy powinny działać na tym samym serwerze i koncie z dostępem do prywatnego wolumenu. Ścieżki w przykładzie zastąp lokalnymi ścieżkami. Harmonogram zadań Pleska może uruchamiać polecenie co minutę, również przy braku ruchu, by egzekwować retencję.

~~~sh
/opt/plesk/php/8.4/bin/php /ścieżka/do/plesk/bin/worker36.php --limit=10
~~~

`--once` obsługuje jeden krok kolejki. `--limit=N` obsługuje maksymalnie 1–100 kroków i kończy pracę po opróżnieniu kolejki. W jednym kroku przetwarzany jest jeden plik CAD albo pojedynczy kadr. Zadanie wieloetapowe trafia na koniec kolejki. Dwa procesy mogą równolegle obsługiwać różne zadania. Na potrzeby diagnozy worker wypisuje status, rodzaj i postęp w osobnych wierszach JSON. Uszkodzenie konfiguracji lub wolumenu może skutkować kodem wyjścia 1, niepoprawne argumenty dają kod 2. Błąd pojedynczego zadania pozostawia wpis `failed`.

## API

Zalogowany użytkownik wywołuje `/api/p2/{slug}/jobs`. Obsługiwane sklepy to `kuchnie-poznan`, `cnc-lodz` i `serwis-gdansk`. Do POST użyj nagłówków `X-DSLLM: 1` i `Content-Type: application/json`.

| Metoda | Ścieżka względem `/api/p2/{slug}/` | Wynik |
|---|---|---|
| POST | `jobs` | Rejestracja zadania, zwraca `id` |
| GET | `jobs/{id}` | Postęp i końcowy wynik albo przyczyna błędu |
| POST | `jobs/{id}/cancel` | Anulowanie z pustym obiektem JSON, ponowienie jest bezpieczne |

Przykładowe żądanie CAD zawiera poniżej kodowany w base64 trójkąt OBJ.

~~~json
{"kind":"cad","format":"obj","file":"data:application/octet-stream;base64,diAwIDAgMAp2IDEgMCAwCnYgMCAxIDAKZiAxIDIgMwo="}
~~~

Dla `format` równego `stl` akceptowane są pliki binarne i pojedyncza bryła tekstowa STL. Parser OBJ czyta współrzędne `v x y z` i ściany `f`, także indeksy ujemne. Liczba trójkątów wielokąta jest liczona jako liczba wierzchołków minus dwa. Parser pomija odwołania do materiałów, tekstur i zasobów zewnętrznych. Linie tekstowe mogą mieć maksymalnie 16 KiB. Wynik stanowi wstępną analizę zakresu i złożoności modelu. Pełna ocena szczelności, przecięć, jednostek i wykonalności wymaga osobnej kontroli.

Przykładową strukturę wideo uzupełnij rzeczywistymi danymi JPEG, czasem nagrania w sekundach, zmierzoną szerokością w mm i zgodą osoby przesyłającej.

~~~json
{
  "kind": "video",
  "duration": 8.5,
  "reference_mm": 400,
  "frames": ["data:image/jpeg;base64,...", "data:image/jpeg;base64,..."],
  "consent": true
}
~~~

Pole `request_key` jest opcjonalne i ma 64 znaki szesnastkowe. Powtórzone żądanie z tym samym numerem i tymi samymi danymi zwraca istniejące zadanie, także zakończone lub anulowane, i nie rezerwuje kwoty ponownie. Te same numery z innymi danymi dają HTTP 409. Numer obowiązuje do wygaśnięcia zadania. Żądanie z formularza Interaction Form tworzy `queue36_request` z [interaction_form_adapter.py](../core/dsllm/interaction_form_adapter.py).

Rezultat zawiera `id`, `kind`, `status`, `progress` w procentach, `reserved_usd`, `expires` w sekundach od epoki Unix, `result` oraz `error`. Dla wideo podawany jest też `mode`. `result.frames` po zakończeniu zawiera pozycje z indeksem od zera, identyfikatorem modelu, DSL i rezerwacją routera. `result` pozostaje `null` do poprawnego zakończenia całości. Wyjątkiem jest błąd `budget` w zadaniu wideo z co najmniej jednym gotowym kadrem. Status to wtedy `failed`, `result.frames` zawiera gotowe kadry, a `result.missing` indeksy brakujących. Kadry pozostają dostępne do `expires`.

- Ścieżka prawidłowa to `queued` → `running` → `done`. Błąd daje `failed`. Anulowanie daje `cancelled`. Próba anulowania zadania zakończonego sukcesem bądź błędem daje HTTP 409.
- Użytkownik ma dostęp wyłącznie w ramach konta i wdrożenia ustalonych przez `Pilot36` po stronie serwera. Obcy lub wygasły identyfikator zwraca HTTP 404. Limit równoczesnych prac zwraca HTTP 429. Brak miejsca w dziennym budżecie zwraca HTTP 429 z kodem `BUDGET_EXHAUSTED`.
- Zgoda jest wymagana dla analizy AI. Brak zgody daje 403. Wadliwe dane można odrzucić z 422 już na wejściu. Błędy odczytu struktury siatki są zapisywane podczas pracy workera.

## Budżet i przechowywanie

Wartości domyślne pochodzą z [p2-policy.json](../plesk/resources/p2-policy.json) oraz [oqllm36.json](../plesk/resources/oqllm36.json).

| Parametr | Wartość testowa |
|---|---|
| `max_inputs_bytes` | 4 MiB dla wszystkich odkodowanych załączników razem |
| Pojedynczy kadr | Do 3 MiB i 24 mln pikseli po walidacji routera Vision |
| `max_frames` | 6 |
| `max_pending_per_customer` | 4 oczekujące lub wykonywane zadania na właściciela we wdrożeniu |
| `ttl_seconds` | 86 400 sekund od utworzenia |
| `max_job_usd` | 0,18 USD na zadanie |
| `vision.request_cap_usd` | 0,025 USD na kadr, 0,05–0,15 USD za 2–6 kadrów |

`reserved_usd` na poziomie zadania to kwota zarezerwowana przy przyjęciu, liczona jako liczba kadrów razy limit żądania. Dla analizy CAD wynosi 0. Cała kwota i największa możliwa liczba prób trafiają od razu do dziennej księgi `Oqllm36`, więc inne żądanie tego samego wdrożenia ich nie zajmie. Zadanie, dla którego brakuje miejsca, nie jest przyjmowane. Każda próba pobiera swój koszt z rezerwacji. Zakończenie, błąd, anulowanie i wygaśnięcie zwracają jeden raz tylko niewykorzystaną część. Próba bez informacji o koszcie pozostaje naliczona w całości. Zadanie rozlicza się w księdze dnia przyjęcia (UTC), także gdy kończy się po północy. Błąd `budget` w trakcie zadania jest nadal możliwy, gdy dostawca przekroczy zapowiedzianą cenę i księga zostanie zablokowana. Awaria między zapisem rezerwacji a zapisem rejestru zajmuje budżet tylko do następnego uruchomienia workera, który zwraca dzisiejsze rezerwacje bez zadania i usuwa pozostawione pliki tymczasowe. Rezerwacja osierocona tuż przed północą pozostaje w księdze minionego dnia i nie zmniejsza nowego budżetu. Zmiana trybu z mock na live lub podniesienie pułapu kadru między krokami kończy pracę z błędem `policy_changed`. Limity są lokalne i wymagają niezależnego limitu wydatków u operatora przed użyciem płatnych modeli.

Rejestr pod `SW_DATA/p2queue/index.svgdoc.svg` i załączniki `input-*.svgdoc.svg` korzystają z podpisanych i szyfrowanych dokumentów `sealed`. Stany są zmieniane przez `store_update` z blokadą plikową. Pierwsze pobranie danych jest oddzielone od obliczeń i wywołań sieciowych. Anulowanie odrzuca spóźnioną odpowiedź, usuwa dane wejściowe i nie przywraca zadania. Już wysłane zapytanie może zostać rozliczone przez dostawcę. W razie przerwania procesu po 120 sekundach kolejna iteracja workera oznacza zadanie jako `worker_timeout`, bez automatycznego powtórzenia potencjalnie płatnego wywołania. 

Każdy stan końcowy usuwa dane wejściowe. Podczas tworzenia zadania i podczas iteracji workera wygasłe wpisy są usuwane z rejestru. Worker usuwa również osierocone załączniki. Harmonogram jest konieczny do fizycznego usunięcia danych po wygaśnięciu. Osobno ustal retencję kopii zapasowych i dostawcy. Rejestr jest pojedynczym dokumentem współdzielonym przez wdrożenia. Przy dużych wolumenach trzeba mierzyć czas blokady i rozmiar rejestru. Wielowęzłowa kolejka rozproszona jest poza zakresem tego pilotażu.

## Testy

Z katalogu głównego paczki uruchom `bash dsllm/jobs/test.sh`. Wymaga PHP CLI 8.4 z dostępnymi `proc_open` i `PHP_BINARY`, modułów Pleska i wolnych lokalnych portów 8413, 8414 oraz 18636. Test stawia trzy serwery PHP w trybie demo, inicjuje prywatny tymczasowy wolumen i usuwa go po zakończeniu. Wysyła kadry po pętli lokalnej do mocka OQLLM. Dane zwracane przez mock są stałe. Test nie mierzy jakości rozpoznawania zdjęć ani opłat zewnętrznego operatora.

[Wyniki testu izolowanego](check.log) obejmują 3 wdrożenia, uprawnienia, odrzucanie błędnych wejść, przetwarzanie OBJ i STL, dwa kroki wideo, budżet, zmianę konfiguracji, utratę procesu, retencję, rezerwację budżetu, dwie równoczesne instancje CLI oraz anulowanie w trakcie żądania HTTP. [e2e.php](e2e.php) wykonuje podzbiór testów w gotowym środowisku Compose z `SW_DATA`, `DSLLM_PLESK`, `OQLLM_MODE=mock` i zatrzymanym automatycznym konsumentem. Nie uruchamiaj testów na danych rzeczywistych.

`bash dsllm/jobs/test.sh frames` wymaga też Pythona 3. Buduje żądania z 2–6 kadrami w adapterze Interaction Form, wysyła je do tej samej kolejki i sprawdza wynik Geometry DSL, brakujące wymiary oraz jednokrotną rezerwację.

## Profil 300 zadań

Uruchom `bash dsllm/jobs/test.sh load`. [Wynik testu kolejki](load.log) obejmuje 30 serii po 10 właścicieli, po 100 właścicieli na sklep. To pomiar wywołań klasy kolejki przez jeden proces PHP, lokalnych podpisów i szyfrowania SVGDoc oraz ruchu HTTP do mocka OQLLM. Czas logowania, zewnętrzne żądania użytkownika, oczekiwanie na cron i opóźnienie rzeczywistego dostawcy nie wchodzą do tego pomiaru.

| Operacja | Liczba | Mediana | p95 |
|---|---:|---:|---:|
| Przyjęcie zadania | 300 | 5,57 ms | 12,77 ms |
| Analiza CAD | 180 | 7,30 ms | 16,31 ms |
| Analiza pojedynczego kadru z mockiem | 240 | 11,66 ms | 22,74 ms |
| Odczyt wyniku | 300 | 1,20 ms | 2,88 ms |

Próba trwała 7,54 s i ukończyła 90 plików OBJ, 90 STL i 120 zadań wideo z dwoma kadrami. Rejestr urósł do 60 040 bajtów przy 300 zachowanych wynikach. Kwota 6 USD to suma maksymalnych budżetów wszystkich zadań przy tym profilu. Rezerwacje routera dla odpowiedzi przy pierwszej próbie wyniosły łącznie 1,1352 USD. Przy równomiernym podziale to około 0,3784 USD na sklep. Nie wykonywano płatnych połączeń. Budżet dzienny routera nadal obowiązuje przy uruchomieniu, także w przypadku wielu równocześnie zaplanowanych prac.
