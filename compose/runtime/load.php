<?php
declare(strict_types=1);
// 300 fresh cookie jars through nginx + FPM. No claim of 300 concurrent sessions.
if(PHP_SAPI!=='cli'||getenv('DSLLM_QA_DISPOSABLE')!=='1'||!getenv('SW_DATA'))exit(2);
require getcwd().'/tests/http.php';

function report36(string $slug,array $durations):void {
    sort($durations,SORT_NUMERIC);
    $n=count($durations);
    $ms=static fn(float $p):float=>$durations[(int)ceil($n*$p)-1]/1e6;
    printf("PASS LOAD36 %s n=%d errors=0 p50_ms=%.3f p95_ms=%.3f p99_ms=%.3f max_ms=%.3f\n",
       $slug,$n,$ms(.50),$ms(.95),$ms(.99),$ms(1));
}

$stores=['wl-kuchnie-poznan'=>149900,'wl-cnc-lodz'=>42500,'wl-serwis-gdansk'=>24000];
$durations=[];
$begin=hrtime(true);
for($i=0;$i<100;$i++){
    foreach($stores as $slug=>$amount){
        $guest=new Web34('szybkawycena');
        $start=hrtime(true);
        $catalog=$guest->api('/api/p1/shops/'.$slug);
        $durations[$slug][]=hrtime(true)-$start;
        must34($catalog['role']==='visitor' && $catalog['orders']===[] && $catalog['slug']===$slug
            && count($catalog['items'])===3 && $catalog['items'][0]['amount_minor']===$amount,
            'Invalid guest catalog for '.$slug);
    }
}
$seconds=(hrtime(true)-$begin)/1e9;
foreach($durations as $slug=>$row)report36($slug,$row);
report36('all',array_merge(...array_values($durations)));
printf("LOAD36 PASS requests=300 concurrency=1 seconds=%.3f rate_rps=%.3f\n",$seconds,300/$seconds);

