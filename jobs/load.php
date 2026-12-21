<?php
declare(strict_types=1);
// A disposable local volume and test mode are mandatory. Never read or modify deployment data.
if(PHP_SAPI!=='cli'||getenv('OQLLM_MODE')!=='mock'||!getenv('SW_DATA')||
    !is_file(getenv('SW_DATA').'/.jobs36-test'))exit(2);
require __DIR__.'/../plesk/src/Core.php';
function ensureLoad36(bool $b):void{if(!$b)throw new RuntimeException('Unexpected result during queue benchmark');}
function elapsed36(int $t):float{return (hrtime(true)-$t)/1e6;}
function series36(string $name,array $values):void{
    sort($values,SORT_NUMERIC);$n=count($values);
    $p=fn(int $percent)=>$values[(int)ceil($n*$percent/100)-1];
    printf("%s n=%d p50=%.3f ms p95=%.3f ms p99=%.3f ms max=%.3f ms\n",$name,$n,$p(50),$p(95),$p(99),$p(100));
}
$slugs=['kuchnie-poznan','cnc-lodz','serwis-gdansk'];
$all=json_decode(file_get_contents(__DIR__.'/../../szybkawycena/geometry/fixtures.json'),true);
$body=[];
foreach($slugs as $slug){
    $files=Geometry36::build($all[$slug])['files'];
    foreach(['obj','stl'] as $f)$body[$slug][$f]=['kind'=>'cad','format'=>$f,'file'=>'data:application/octet-stream;base64,'.base64_encode($files[$f])];
    $jpeg='data:image/jpeg;base64,'.base64_encode(file_get_contents(__DIR__.'/../../application-pl/showcase/'.$slug.'-edit.jpg'));
    $body[$slug]['video']=['kind'=>'video','frames'=>[$jpeg,$jpeg],'duration'=>4,'reference_mm'=>400,'consent'=>true];
}
volume();
ensureLoad36(store_read('p2queue/index')===[]);
$create=[];$read=[];$mesh=[];$vision=[];$saved=[];$count=['video'=>0,'obj'=>0,'stl'=>0];
$jobCap=$routerReserve=0;
echo 'PHP ',PHP_VERSION," single process, local HTTP mock OQLLM, sealed SVGDoc, 30 bursts of 10 owners\n";
$t0=hrtime(true);
for($burst=0;$burst<30;$burst++){
    $steps=0;$urls=[];
    for($i=0;$i<10;$i++){
        $number=$burst*10+$i;
        $slug=$slugs[$number%3];$kind=['video','obj','stl','video','obj','video','obj','stl','video','stl'][$i];
        $owner=hash('sha256','test-'.$slug.'-'.$number);
        $start=hrtime(true);
        $j=Queue36::route('POST','jobs',$body[$slug][$kind],$slug,$owner);
        $create[]=elapsed36($start);
        ensureLoad36($j['status']==='queued');
        $jobCap+=$j['reserved_usd'];
        $count[$kind]++;$steps+=$kind==='video'?2:1;
        $urls[]=[$j['id'],$slug,$owner,$kind];
    }
    for($i=0;$i<$steps;$i++){
        $start=hrtime(true);$step=Queue36::once();$ms=elapsed36($start);
        ensureLoad36(in_array($step['status'],['running','done'],true));
        if($step['kind']==='cad')$mesh[]=$ms;else $vision[]=$ms;
    }
    foreach($urls as [$id,$slug,$owner,$kind]){
        $start=hrtime(true);
        $j=Queue36::route('GET','jobs/'.$id,[],$slug,$owner);
        $read[]=elapsed36($start);
        ensureLoad36($j['status']==='done'&&$j['progress']===100);
        if($kind==='video'){
            $frames=$j['result']['frames'];
            ensureLoad36(count($frames)===2&&$frames[1]['dsl']['width']==400);
            foreach($frames as $frame)$routerReserve+=$frame['reserved_usd'];
        }else ensureLoad36($j['result']['format']===$kind&&$j['result']['triangles']>0);
    }
    if(in_array($burst,[0,9,19,29],true))$saved[($burst+1)*10]=filesize(state_path('p2queue/index'));
}
$duration=elapsed36($t0)/1000;
ensureLoad36(Queue36::once()===null&&glob(DATA_ROOT.'/p2queue/input-*')===[]&&count(store_read('p2queue/index'))===300);
printf("PASS 300 owners / 3 shops / %s / %.3fs / %.2f jobs per second\n",json_data($count),$duration,300/$duration);
series36('submit',$create);series36('CAD',$mesh);series36('Vision frame',$vision);series36('read',$read);
printf("sealed registry bytes per retained count %s, PHP peak %d B\n",json_data($saved),memory_get_peak_usage());
printf("Sum of job ceilings %.6f USD, mock router reservation %.6f USD, actual provider requests 0\n",$jobCap,$routerReserve);
