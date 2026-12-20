<?php
declare(strict_types=1);

/** Offline tenant settings. API input is limited to plan/operator names. */
trait SalesPolicy
{
    private static function config(string $name): array
    {
        static $config = [];
        return $config[$name] ??= json_decode(file_get_contents(APP_ROOT."/resources/sales/$name.dsl.json"), true, 16, JSON_THROW_ON_ERROR);
    }

    private static function plans(): array
    {
        return array_column(self::config('commercial')['plans'], null, 'id');
    }

    private static function terms(): array
    {
        $p = self::config('commercial');
        $text = [];
        foreach ($p['clauses'] as $i => &$c) {
            $c['text'] = str_replace('{udział}', (string) ($p['partner_bps']/100), $c['text']);
            $text[] = ($i+1).'. '.$c['title']."\n".$c['text'];
        }
        unset($c);
        $t = [
            'version'=>'p0-'.$p['version'], 'currency'=>'PLN', 'partner_bps'=>$p['partner_bps'],
            'clauses'=>$p['clauses'], 'text'=>implode("\n\n", $text),
            'prices'=>array_map(fn($plan)=>self::subset($plan, 'id title amount_minor cost_minor'), $p['plans']),
        ];
        return $t+['sha256'=>self::digest($t)];
    }

    private static function pricing(int $amount, int $cost, int $bps): array
    {
        $net = intdiv($amount * 100 + 61, 123);  // Catalog prices include 23% demo VAT.
        self::check($amount >= 200 && $amount <= 99999999 && $cost >= 0 && $net >= $cost && $bps >= 0 && $bps <= 10000, 422, 'Zweryfikuj kwotę brutto i koszt netto.');
        $profit = $net - $cost;
        $share = fees($profit, $bps)['fee_grosz'];
        // Partner terms round every fractional grosz upwards, while fees() rounds half up.
        $remainder = $profit * $bps % 10000;
        if ($remainder > 0 && $remainder < 5000) ++$share;
        return [
            'amount_minor'=>$amount,'net_minor'=>$net, 'cost_minor'=>$cost,
            'profit_minor'=>$profit, 'partner_bps'=>$bps, 'partner_minor'=>$share,
            'platform_minor'=>$profit - $share,
        ];
    }

    private static function validateDsl(mixed $dsl): array
    {
        if (is_string($dsl)) {
            self::check(strlen($dsl) <= 4096, 422);
            $dsl = json_decode($dsl, true, 8);
        }
        self::check(is_array($dsl) && ($dsl['schema'] ?? null) === 'wdrozenie/payments.v1'
            && ($dsl['currency'] ?? null) === 'PLN' && count($dsl) === 3 && is_array($dsl['plans'] ?? null)
            && count($dsl['plans']) === count(self::plans()), 422, 'Nieprawidłowa konfiguracja bramek.');
        $plans = [];
        foreach (array_keys(self::plans()) as $key) {
            $operator = $dsl['plans'][$key] ?? null;
            self::check(in_array($operator, ['stripe','payu','p24'], true), 422, 'Wybierz operatora dla każdego planu.');
            $plans[$key] = $operator;
        }
        return ['schema'=>$dsl['schema'],'currency'=>'PLN','plans'=>$plans];
    }

    private static function interpret(mixed $text, array $dsl): array
    {
        self::label($text, 3, 300, true);
        $text = strtolower(strtr(trim($text, " \t\r\n."), [
            'Ć'=>'c','Ł'=>'l','Ą'=>'a','Ę'=>'e','Ś'=>'s','Ź'=>'z','Ż'=>'z','Ó'=>'o','Ń'=>'n',
            'ć'=>'c','ł'=>'l','ą'=>'a','ę'=>'e','ś'=>'s','ź'=>'z','ż'=>'z','ó'=>'o','ń'=>'n',
        ]));
        $names = ['kuchni'=>'kitchen','kuchnie'=>'kitchen','kuchnia'=>'kitchen','kitchen'=>'kitchen',
                  'serwis'=>'service','serwisu'=>'service','service'=>'service','cnc'=>'cnc',
                  'wszystkich'=>'all','wszystkie'=>'all','wszyscy'=>'all','wszedzie'=>'all'];
        $providers = ['przelewy24'=>'p24','p24'=>'p24','stripe'=>'stripe','payu'=>'payu'];
        $ignore = explode(' ', 'dla ustaw wybierz przypisz w zmien na uzyj planow planu plan operatora operator bramke platnosci przez wdrozen do');
        $changed = [];
        foreach (preg_split('/[,;\n]|\s+i\s+/', $text) as $part) {
            $words = array_diff(preg_split('/\s+/', str_replace('przelewy 24','przelewy24',trim($part))), $ignore);
            $plans = array_values(array_intersect($words, array_keys($names)));
            $ops = array_values(array_intersect($words, array_keys($providers)));
            self::check(count($words) === 2 && count($plans) === 1 && count($ops) === 1, 422, 'Podaj jeden plan i jedną bramkę, np. PayU dla CNC.');
            $plan = $names[$plans[0]];
            foreach ($plan === 'all' ? array_keys($dsl['plans']) : [$plan] as $key) {
                self::check(!isset($changed[$key]), 422, 'Powtórzony plan.');
                $changed[$key] = $providers[$ops[0]];
            }
        }
        $dsl['plans'] = array_replace($dsl['plans'], $changed);
        return self::validateDsl($dsl);
    }

    private static function routes(array $db): array
    {
        $history = $db['providers'] ?? [];
        $latest = end($history);
        $dsl = self::validateDsl(self::config('payments'));
        if ($latest) $dsl['plans']=$latest['plans'];
        return ['revision'=>count($history)+1,'dsl'=>$dsl,'mode'=>'local','operators'=>['stripe','payu','p24'],
                'history'=>array_slice(array_reverse(array_merge([['revision'=>1,'at'=>0,'source'=>'file','plans'=>$db['seed'] ?? self::config('payments')['plans']]],$history)),0,25)];
    }

    public static function provider(string $tenant, string $plan): string
    {
        $routes = self::routes(store_read(self::key($tenant)));
        return $routes['dsl']['plans'][$plan] ?? fail(404, 'Nie ma takiego planu.');
    }

    private static function routing(array &$db, array $actor, string $action, array $input): array
    {
        self::authorize($actor,['admin'],'core.admin',in_array($action, ['publish','rollback'],true));
        $current = self::routes($db);
        if ($action === '') return $current;
        if ($action === 'preview') {
            self::check(count($input) === 1, 422);
            $dsl = isset($input['text']) ? self::interpret($input['text'], $current['dsl']) : self::validateDsl($input['dsl'] ?? null);
            $changes = [];
            foreach ($dsl['plans'] as $plan=>$v) {
                $was = $current['dsl']['plans'][$plan];
                if ($v !== $was) $changes[$plan] = ['before'=>$was,'after'=>$v];
            }
            return ['revision'=>$current['revision'],'dsl'=>$dsl,'changes'=>(object)$changes];
        }
        self::check(count($input) === 2 && is_int($input['revision'] ?? null), 422);
        self::check($input['revision'] === $current['revision'], 409, 'Wersja zmieniona. Odśwież ustawienia.');
        $source = 'publish';
        if ($action === 'rollback') {
            $target = $input['target'] ?? 0;
            self::check(is_int($target) && $target >= 1 && $target < $current['revision'],422);
            $source = 'rollback/'.$target;
            $dsl = $current['dsl'];
            $dsl['plans'] = $target === 1 ? $db['seed'] : $db['providers'][$target-2]['plans'];
        } else {
            $dsl = self::validateDsl($input['dsl'] ?? null);
        }
        if ($dsl['plans'] !== $current['dsl']['plans']) {
            $db['seed'] ??= $current['dsl']['plans'];
            $db['providers'][] = ['revision'=>$current['revision']+1,'at'=>time(),'source'=>$source,'plans'=>$dsl['plans']];
            self::event($db, $actor['sub'], '', 'providers');
        }
        return self::routes($db);
    }
}
