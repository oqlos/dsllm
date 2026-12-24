# Katalog błędów (`oqlos/dsllm`)

| Kod | Objaw | Przyczyna | Rozwiązanie |
| --- | --- | --- | --- |
| `ERR-DSLLM-MANIFEST-001` | `Niezgodny manifest źródłowy dsllm/plesk` w `plesk-installer/install.php` lub `sha256sum -c SHA256SUMS.txt` | Zmiana pliku w `plesk/` (np. `plesk/src/StudioDsl.php`) po wygenerowaniu przypiętego manifestu v34.0.0 | Przeliczyć `plesk/SHA256SUMS.txt` i zaktualizować przypięty skrót w `plesk-installer/Installer.php` przed uruchomieniem instalatora |
| `ERR-DSLLM-RELEASES-002` | `503 Brakuje pliku wydania` w `StudioPackages.php` / `studio34.php` | Brak podpisanych paczek i zasobów PWA w `plesk/releases/` | Zachować lub przywrócić `plesk/releases/` ze źródła wydania (w Git dodawane przez `git add -f plesk/releases`) |
| `ERR-DSLLM-OQLLM-503` | `503 Wybierz lokalne reguły` przy `use_llm=true` w `StudioDsl.php` | Brak zmiennych `SW_OQLLM_URL` (`https://...`) lub `SW_OQLLM_TOKEN` / `SW_TELLMESH_GRANT` | Skonfigurować zmienne OQLLM/TellMesh albo wywołać `propose` bez `use_llm=true` |
| `ERR-DSLLM-LOCK-409` | `409 Inna sesja zmieniła profil` lub `409 Niespójna konfiguracja` | Optymistyczna blokada rewizji lub niezgodność sumy SHA-256 zapisanego profilu | Odświeżyć profil przed ponownym zapisem lub przywrócić poprzednią spójną rewizję przez `rollback` |
| `ERR-DSLLM-EOL-010` | `sha256sum -c SHA256SUMS.txt` zgłasza `FAILED` dla pliku, którego nikt nie zmieniał, albo instalator odrzuca świeży klon | Git zmienił końce linii pliku (`core.autocrlf`), a manifest przypina jego dokładne bajty | Dodać plik do `.gitattributes` z atrybutem `-text`, zapisać w Git wersję zgodną z manifestem i nie zmieniać sumy |
