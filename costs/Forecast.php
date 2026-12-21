<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('APP_ROOT', realpath(__DIR__.'/../plesk'));
require_once APP_ROOT.'/src/Oqllm36.php';
require_once APP_ROOT.'/src/Pilot36.php';

/** Read-only capacity forecast. No dispatch, storage, credentials or user media. */
final class Forecast {
    private const SHAPES = [
        // users per request, input tokens (STT seconds), output tokens (TTS audio)
        'text'   => [1, 1000, 256],
        'vision' => [5, 10000, 1200],
        'stt'    => [5, 30, 0],
        'tts'    => [5, 100, 15*25],
    ];
    private const POLICY = APP_ROOT.'/resources/oqllm36.json';
    private array $policy;
    private array $tenants;
    private array $steps = [];

    public function __construct() {
        // Use the packaged policy even on a workstation with OQLLM live credentials.
        putenv('OQLLM_MODE=mock');
        putenv('OQLLM_POLICY_FILE');
        $this->policy = json_decode(file_get_contents(self::POLICY), true, 20, JSON_THROW_ON_ERROR);
        $this->tenants = array_keys(Pilot36::config()['shops']);
        if (!$this->tenants) throw new RuntimeException('Brak wdrożeń.');
        foreach (self::SHAPES as $task=>[$interval,$input,$output]) {
            $data = Pilot36::request($task, self::sample($task));
            $route = $this->policy['routes'][$task];
            if ($output > ($route['max_output_tokens']??0))
                throw new RuntimeException('Profil przekracza limit odpowiedzi '.$task);
            foreach ($this->tenants as $slug) {
                $plan = Oqllm36::plan($slug,$task,$data);
                if (!$plan['ok'] || !$plan['dry_run'] || $plan['mode']!=='mock')
                    throw new RuntimeException("Błąd planu $slug/$task ".($plan['error']??''));
                $pair = self::selectPair($plan);
                $steps = [];
                foreach ($pair as $candidate) {
                    $id = $candidate['model'];
                    $model = $this->policy['models'][$id];
                    $steps[] = [
                        'model'=>$id,
                        'cost_nano'=>self::nano($model,$input,$output),
                        'reservation_micro'=>(int) round($candidate['reserve_usd']*1e6),
                    ];
                }
                if (isset($this->steps[$task]) && $this->steps[$task]!==$steps)
                    throw new RuntimeException("Oddzielna polityka cen dla $slug");
                $this->steps[$task] = $steps;
            }
        }
    }

    private static function sample(string $task): array {
        if ($task==='stt') {
            $n = 30*8000*2;
            $pcm = 'RIFF'.pack('V',36+$n).'WAVEfmt '.pack('VvvVVvv',16,1,1,8000,16000,2,16)
                 .'data'.pack('V',$n).str_repeat("\0",$n);
            return ['audio'=>'data:audio/wav;base64,'.base64_encode($pcm)];
        }
        if ($task==='vision') {
            return ['reference_mm'=>600, 'image'=>'data:image/png;base64,'.
                'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='];
        }
        return ['text'=>str_repeat('Projekt. ',$task==='text' ? 100 : 25)];
    }

    /** The second model must fit the remaining request cap after the first attempt. */
    public static function selectPair(array $plan): array {
        $remaining = (int) floor($plan['request_cap_usd']*1e6+1e-8);
        $pair = [];
        foreach ($plan['candidates'] as $candidate) {
            $reservation = (int) round($candidate['reserve_usd']*1e6);
            if ($candidate['skip']!==null || $reservation>$remaining) continue;
            $pair[] = $candidate;
            $remaining -= $reservation;
            if (count($pair)===2) return $pair;
        }
        throw new RuntimeException('Brak dwóch dostępnych modeli w limicie żądania.');
    }

    /** Nano-USD for catalogue comparisons. Round once per attempt up to a micro-USD in the ledger. */
    public static function nano(array $model, int $input, int $output): int {
        if ($input<0 || $output<0) throw new InvalidArgumentException('Ujemne zużycie.');
        if ($model['unit']==='fixed') return (int) round($model['fixed_usd']*1e9);
        if (!in_array($model['unit'],['tokens','seconds'],true))
            throw new InvalidArgumentException('Nieznana jednostka.');
        return (int) round(($input*$model['input_usd_m']+$output*$model['output_usd_m'])*1000);
    }

    public static function spare(int $usedMicro, int $attempts, array $policy): array {
        $funds = (int)floor($policy['daily_usd']*1e6+1e-8)-$usedMicro;
        $count = $policy['daily_attempts']-$attempts;
        return ['remaining_usd'=>$funds/1e6,'remaining_attempts'=>$count,'fits'=>$funds>=0 && $count>=0];
    }

    public function scenario(int $people): array {
        if ($people<50 || $people>1000000 || $people%50)
            throw new InvalidArgumentException('Ruch od 50 do 1 000 000, wielokrotność 50.');
        $buckets = array_fill_keys($this->tenants, [
            'people'=>0, 'attempts'=>0,'forecast_nano'=>0,'rounded_micro'=>0,'held_micro'=>0,'unmetered_first_delta'=>0
        ]);
        $byTask = [];
        foreach (self::SHAPES as $task=>[$interval,$input,$output]) {
            [$first,$retry] = $this->steps[$task];
            $total = intdiv($people,$interval);
            $extra = intdiv($total,10);
            $byTask[$task] = [
                'calls'=>$total, 'retries'=>$extra,
                'primary_usd'=>$total*$first['cost_nano']/1e9,
                'retry_usd'=>$extra*$retry['cost_nano']/1e9,
            ];
            // Distribute each task evenly. A retry stays within the same tenant.
            $count = count($buckets);
            $calls = $retries = array_fill(0,$count,0);
            for ($i=0; $i<$total; ++$i) {
                ++$calls[$i%$count];
                if ($i%10===9) ++$retries[$i%$count];
            }
            foreach ($this->tenants as $j=>$tenant) {
                if ($task==='text') $buckets[$tenant]['people']=$calls[$j];
                // A failed first attempt may keep its full reservation if the provider returns no cost.
                $buckets[$tenant]['unmetered_first_delta'] += $retries[$j]*
                    ($first['reservation_micro']-intdiv($first['cost_nano']+999,1000));
                foreach ([[$calls[$j],$first],[$retries[$j],$retry]] as [$times,$step]) {
                    $buckets[$tenant]['attempts'] += $times;
                    $buckets[$tenant]['forecast_nano'] += $times*$step['cost_nano'];
                    $buckets[$tenant]['rounded_micro'] += $times*intdiv($step['cost_nano']+999,1000);
                    $buckets[$tenant]['held_micro'] += $times*$step['reservation_micro'];
                }
            }
        }
        $tenantRows = [];
        foreach ($buckets as $tenant=>$b) {
            $tenantRows[$tenant] = [
                'people'=>$b['people'], 'attempts'=>$b['attempts'],
                'forecast_usd'=>$b['forecast_nano']/1e9,
                'metered_usd'=>$b['rounded_micro']/1e6,
                'without_usage_usd'=>$b['held_micro']/1e6,
                'metered'=>self::spare($b['rounded_micro'],$b['attempts'],$this->policy),
                'unmetered_first_failures'=>self::spare($b['rounded_micro']+$b['unmetered_first_delta'],$b['attempts'],$this->policy),
                'without_usage'=>self::spare($b['held_micro'],$b['attempts'],$this->policy),
            ];
        }
        $cost = array_sum(array_column($buckets,'forecast_nano'));
        $attempts = array_sum(array_column($buckets,'attempts'));
        return [
            'people'=>$people,'by_task'=>$byTask,'attempts'=>$attempts,
            'day_usd'=>$cost/1e9,'days30_usd'=>30*$cost/1e9,
            'metered_day_usd'=>array_sum(array_column($buckets,'rounded_micro'))/1e6,
            'failures_unmetered_day_usd'=>(array_sum(array_column($buckets,'rounded_micro'))+array_sum(array_column($buckets,'unmetered_first_delta')))/1e6,
            'without_usage_day_usd'=>array_sum(array_column($buckets,'held_micro'))/1e6,
            'all_on_one_tenant'=>self::spare(array_sum(array_column($buckets,'rounded_micro')),$attempts,$this->policy),
            'tenants'=>$tenantRows,
        ];
    }

    public function report(array $traffic): array {
        $p=$this->policy;
        $models=[];
        foreach ($p['models'] as $id=>$model) {
            if (!$model['enabled']) continue;
            $models[$id]=array_intersect_key($model,array_flip(['unit','input_usd_m','output_usd_m','fixed_usd']));
        }
        $vision=[];
        foreach ($p['routes']['vision']['order'] as $id) {
            if (!isset($models[$id])) continue;
            $nano=self::nano($models[$id],10000,5000);
            $vision[$id]=['one_usd'=>$nano/1e9,'100_usd'=>$nano/1e7,'1000_usd'=>$nano/1e6];
        }
        return [
            'schema'=>'dsllm.costs/v1','rates_date'=>$p['rates_date'],
            'policy_sha256'=>hash_file('sha256',self::POLICY),
            'operator_cap_confirmed'=>$p['operator_cap_confirmed'],
            'per_tenant'=>['daily_usd'=>$p['daily_usd'],'daily_attempts'=>$p['daily_attempts']],
            'rates'=>$models,'profiles'=>$this->steps,
            'scenarios'=>array_map(fn(int $n)=>$this->scenario($n),$traffic),
            'vision_comparison'=>[
                'only_arithmetic'=>true,'input'=>10000,'output'=>5000,
                'configured_max_output'=>$p['routes']['vision']['max_output_tokens'],'prices'=>$vision,
            ]
        ];
    }
}
