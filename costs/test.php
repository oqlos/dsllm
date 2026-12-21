<?php
declare(strict_types=1);
require __DIR__.'/Forecast.php';

$n=0;
function check(bool $valid,string $label): void {
    global $n;
    if (!$valid) throw new RuntimeException($label);
    $n++;
}
function near(float $a, float $b): bool { return abs($a-$b)<1e-10; }

putenv('OQLLM_MODE=live');
putenv('OQLLM_POLICY_FILE=/should/not/read/this/path');
$f=new Forecast();
check(getenv('OQLLM_MODE')==='mock' && getenv('OQLLM_POLICY_FILE')===false,'offline');
$report=$f->report([300,600,1000]);
check(count($report['scenarios'])===3,'traffic');
check(count($report['profiles'])===4,'tasks');
$sources=json_decode(file_get_contents(__DIR__.'/../gateway/evidence/catalogues.json'),true,20,JSON_THROW_ON_ERROR);
$catalogue=[];
foreach ($sources['documents'] as $doc) foreach (($doc['models']??[]) as $item) $catalogue[$item['id']]=$item['pricing'];
foreach ($report['rates'] as $model=>$rates) {
    check(isset($catalogue[$model]),$model);
    check(near($rates['input_usd_m'],$catalogue[$model]['prompt']*1e6),$model.' in');
    check(near($rates['output_usd_m'],$catalogue[$model]['completion']*1e6),$model.' out');
}
foreach ($report['profiles'] as $t=>$pair) {
    check(count($pair)===2 && $pair[0]['model']!==$pair[1]['model'],"pair $t");
    foreach ($pair as $attempt) check($attempt['reservation_micro']*1000>=$attempt['cost_nano'],"reserve $t");
}
foreach ([300,600,1000] as $i=>$count) {
    $s=$report['scenarios'][$i];
    $tenants=$s['tenants'];
    check(array_keys($tenants)===['kuchnie-poznan','cnc-lodz','serwis-gdansk'],'three tenants');
    check(array_sum(array_column($tenants,'people'))===$count,'users');
    check($s['attempts']===intdiv(176*$count,100),'retries');
    check(near($s['day_usd'],$count*0.001366277),'catalogue price regression');
    check(near($s['days30_usd'],$s['day_usd']*30),'30 days');
    check(near(array_sum(array_column($tenants,'forecast_usd')),$s['day_usd']),'sum');
    check(near($s['metered_day_usd'],$count*0.0013673),'per-attempt rounding');
    check($s['all_on_one_tenant']['fits']===($count===300),'single tenant');
    foreach ($tenants as $tenant) {
        check($tenant['metered']['fits'],'normal cap');
        check($tenant['unmetered_first_failures']['fits'],'timeouts cap');
        check($tenant['without_usage']['fits']===($count===300),'no settlement');
    }
    foreach ($s['by_task'] as $task=>$totals) {
        check($totals['calls']===$count/($task==='text'?1:5),'mix '.$task);
        check($totals['calls']===10*$totals['retries'],'10% '.$task);
    }
}
check(near($report['vision_comparison']['prices']['qwen/qwen3-vl-8b-instruct']['1000_usd'],6.25),'10k 5k');
check($report['vision_comparison']['configured_max_output']<5000,'comparison outside policy');
check(Forecast::nano($report['rates']['qwen/qwen3-asr-0.6b'],30,0)===99900,'seconds');
check(Forecast::nano(['unit'=>'fixed','fixed_usd'=>0.01],1,2)===10000000,'fixed');
$policy=['daily_usd'=>1,'daily_attempts'=>800];
check(Forecast::spare(1000000,800,$policy)['fits'],'boundary');
check(!Forecast::spare(1000001,800,$policy)['fits'],'USD guard');
check(!Forecast::spare(0,801,$policy)['fits'],'count guard');
$plan=['request_cap_usd'=>0.010,'candidates'=>[
    ['model'=>'off','skip'=>'disabled','reserve_usd'=>0],
    ['model'=>'primary','skip'=>null,'reserve_usd'=>0.006],
    ['model'=>'wide','skip'=>null,'reserve_usd'=>0.005],
    ['model'=>'last','skip'=>null,'reserve_usd'=>0.004]
]];
check(array_column(Forecast::selectPair($plan),'model')===['primary','last'],'request budget');
$plan['request_cap_usd']=0.009;
$rejected=false;
try { Forecast::selectPair($plan); } catch (RuntimeException) { $rejected=true; }
check($rejected,'missing fallback');
foreach ([0,-50,17,1000001] as $count) {
    $rejected=false;
    try { $f->scenario($count); } catch (InvalidArgumentException) { $rejected=true; }
    check($rejected,'invalid traffic');
}
echo "PASS $n checks in PHP ",PHP_VERSION,", 3 shops, 3 scenarios, 4 tasks, no paid requests\n";
