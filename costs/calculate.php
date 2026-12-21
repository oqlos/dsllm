<?php
declare(strict_types=1);
require __DIR__.'/Forecast.php';

try {
    $args = array_slice($argv,1);
    $format = $args[0]??'--markdown';
    if (!in_array($format,['--json','--markdown'],true)) throw new InvalidArgumentException('Format');
    $values = array_slice($args,1) ?: ['300','600','1000'];
    if (count($values)>20) throw new InvalidArgumentException('Za dużo scenariuszy.');
    foreach ($values as $v) {
        if (!preg_match('/^[1-9][0-9]{0,6}$/D',$v)) throw new InvalidArgumentException('Liczba klientów');
    }
    $report = (new Forecast)->report(array_map('intval',$values));
    if ($format==='--json') {
        echo json_encode($report,JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES),"\n";
        exit(0);
    }
    function num(int|float $v,int $places=6): string {
        return number_format($v,$places,',',' ');
    }
    echo "# Prognoza kosztu modeli dla trzech wdrożeń\n\n";
    echo "Polityka z ",$report['rates_date'],". Wartości w USD dla pełnego zapotrzebowania przed odrzuceniem nadmiarowych prób. Brak płatnych zapytań.\n\n";
    echo "| Osób dziennie | Prób | Dzień | 30 dni | Dzień po zaokrągleniu każdej próby | Suma rezerw bez danych kosztowych |\n";
    echo "|---:|---:|---:|---:|---:|---:|\n";
    foreach ($report['scenarios'] as $s) {
        echo '| ',$s['people'],' | ',$s['attempts'],' | ',num($s['day_usd'],7),' | ',num($s['days30_usd'],2),
            ' | ',num($s['metered_day_usd']),' | ',num($s['without_usage_day_usd']),' |',"\n";
    }
    echo "\n## Obciążenie poszczególnych wdrożeń\n\n";
    echo "Każde wdrożenie ma osobny limit ",num($report['per_tenant']['daily_usd'],2)," USD oraz ",
        $report['per_tenant']['daily_attempts']," prób dziennie. Ujemna wartość wskazuje brakujący budżet. Rezerwacja jest tymczasowym obciążeniem limitu.\n\n";
    echo "| Łącznie osób | Wdrożenie | Osób | Prób | Zapas prób | Zapas USD z raportem kosztu | Zapas USD bez kosztu przy błędzie | Zapas USD przy utrzymaniu rezerw |\n";
    echo "|---:|---|---:|---:|---:|---:|---:|---:|\n";
    foreach ($report['scenarios'] as $s) foreach ($s['tenants'] as $slug=>$b) {
        echo '| ',$s['people'],' | ',$slug,' | ',$b['people'],' | ',$b['attempts'],' | ',$b['metered']['remaining_attempts'],
            ' | ',num($b['metered']['remaining_usd']),' | ',num($b['unmetered_first_failures']['remaining_usd']),' | ',num($b['without_usage']['remaining_usd']),' |',"\n";
    }
    echo "\n## Koszt według zadania\n\n";
    echo "| Osób | Zadanie | Zleceń | Ponowień | Pierwsze próby USD | Ponowienia USD |\n|---:|---|---:|---:|---:|---:|\n";
    foreach ($report['scenarios'] as $s) foreach ($s['by_task'] as $task=>$item) {
        echo '| ',$s['people'],' | ',$task,' | ',$item['calls'],' | ',$item['retries'],' | ',num($item['primary_usd'],7),
            ' | ',num($item['retry_usd'],7),' |',"\n";
    }
    echo "\n## Kolejność i stawki\n\n";
    echo "Każde zadanie ma dwie pozycje w kolejności prób. Ceny wejścia i wyjścia są podane za milion tokenów. Dla STT jednostką wejścia jest milion sekund. Kolumna rezerwy odtwarza lokalne planowanie na próbkach opisanych w README.md.\n\n";
    echo "| Zadanie | Model | Wejście | Wyjście | Próba USD | Rezerwa USD |\n|---|---|---:|---:|---:|---:|\n";
    foreach ($report['profiles'] as $task=>$steps) foreach ($steps as $step) {
        $m = $report['rates'][$step['model']];
        $prices = $m['unit']==='fixed'?'stała | stała':num($m['input_usd_m'],3).' | '.num($m['output_usd_m'],3);
        echo '| ',$task,' | ',$step['model'],' | ',$prices,' | ',num($step['cost_nano']/1e9,9),
            ' | ',num($step['reservation_micro']/1e6),' |',"\n";
    }
    $vision=$report['vision_comparison'];
    echo "\n## Osobny wariant CAD z grafiki\n\n";
    echo "Wyłącznie porównanie cenowe dla 10 000 tokenów wejścia i 5000 wyjścia. Skonfigurowany limit wyjścia wynosi ",
        $vision['configured_max_output']," tokenów. Wariant nie jest dodawany do powyższych sum. Bez ponowień.\n\n";
    echo "| Model | Jeden projekt | 100 projektów | 1000 projektów |\n|---|---:|---:|---:|\n";
    foreach ($vision['prices'] as $model=>$v) {
        echo '| ',$model,' | ',num($v['one_usd']),' | ',num($v['100_usd'],3),' | ',num($v['1000_usd'],2),' |',"\n";
    }
    echo "\nSposób przeliczenia, źródła i ograniczenia podaje [README.md](README.md).\n";
} catch (Throwable $e) {
    fwrite(STDERR,$e->getMessage()."\nphp calculate.php [--markdown|--json] [300 600 1000]\n");
    exit(2);
}
