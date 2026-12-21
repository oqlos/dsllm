<?php
declare(strict_types=1);
// Isolated demo integration with mock AI and no background consumers.
if(PHP_SAPI!=='cli'||getenv('OQLLM_MODE')!=='mock'||!getenv('SW_DATA'))exit(2);
require (getenv('DSLLM_PLESK')?:__DIR__.'/../plesk').'/tests/http.php';
function upload36(string $kind,string $raw):array {
    return ['kind'=>'cad','format'=>$kind,'file'=>'data:application/octet-stream;base64,'.base64_encode($raw)];
}
function tick36(string $expected):void {
    $spec=[['pipe','r'],['pipe','w'],['pipe','w']];
    $child=proc_open([PHP_BINARY,APP_ROOT.'/bin/worker36.php','--once'],$spec,$pipes);
    fclose($pipes[0]);$result=stream_get_contents($pipes[1]);$errors=stream_get_contents($pipes[2]);
    fclose($pipes[1]);fclose($pipes[2]);
    must34(proc_close($child)===0&&($s=json_decode($result,true))&&$s['status']===$expected,'worker '.$expected.' '.$result.$errors);
}
function job36(Web34 $w,string $path,array $body):string {
    $j=$w->api($path,$body);
    must34($j['status']==='queued'&&$j['progress']===0&&$j['result']===null,'Stan początkowy');
    return $path.'/'.$j['id'];
}
$f=__DIR__.'/../../szybkawycena/geometry/fixtures.json';
$fixtures=is_file($f)?json_decode(file_get_contents($f),true):[];
// Standalone Compose mount includes a synthetic JPEG test panel.
$sample='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/wAALCAD6AZABAREA/8QAGQABAAIDAAAAAAAAAAAAAAAAAAYHAgQI/8QAJRABAAEEAQIGAwAAAAAAAAAAAAECAwQFERIhBgcTMVFxQUJh/9oACAEBAAA/AMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASby70Vjf+JLeNmczjW6JvXKYq4muI4jp5+5jn+cra33gbSZ2pu2cbBsYuRRbn0b1qOiaavx1T+0fPPPZz+AAAAAAAAAAAAAAADf0W1ytJtLOfg1UxetT7VRzTVE9piY+JhMt55n5+x1dzDx8O1iVXaJou3YrmuZiffpjiOnt9q+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB//Z';
$owners=[];
foreach(['kuchnie-poznan'=>'customer','cnc-lodz'=>'customer2','serwis-gdansk'=>'customer3'] as $slug=>$login){
    $w=new Web34();$path='/api/p2/'.$slug.'/jobs';
    must34($w->api('/api/p2/'.$slug.'/config')['mode']==='mock'&&$w->api('/healthz')['environment']==='demo','Test wymaga środowiska demonstracyjnego i OQLLM mock');
    $w->api($path,[],401);
    $w->login($login,'?p2='.$slug);
    $owners[$slug]=$w;
    $d=$fixtures[$slug]??['type'=>'plate','units'=>'mm','width'=>400,'reference_mm'=>400,'height'=>250,
        'thickness'=>18,'material'=>'plywood','holes'=>[['x'=>50,'y'=>60,'diameter'=>10]]];
    $files=Geometry36::build($d)['files'];
    $triangles=null;
    foreach(['obj','stl'] as $format){
        $url=job36($w,$path,upload36($format,$files[$format]));
        tick36('done');
        $job=$w->api($url);
        $r=$job['result'];
        must34($r['format']===$format&&$job['progress']===100&&$job['reserved_usd']==0,'Wynik CAD');
        $triangles??=$r['triangles'];
        must34($r['triangles']>0&&$triangles===$r['triangles'],'Liczba trójkątów');
        foreach(['width','height','thickness'] as $i=>$dim)
            must34(abs($r['aabb']['size_mm'][$i]-$d[$dim])<0.001,'Wymiary CAD');
        $w->api($url.'/cancel',[],409);
    }
    $image=__DIR__.'/../../application-pl/showcase/'.$slug.'-edit.jpg';
    $jpeg='data:image/jpeg;base64,'.(is_file($image)?base64_encode(file_get_contents($image)):$sample);
    $body=['kind'=>'video','frames'=>[$jpeg,$jpeg],'duration'=>4,'reference_mm'=>400,'consent'=>true];
    $w->api($path,array_replace($body,['consent'=>false]),403);
    $w->api($path,array_replace($body,['frames'=>[$jpeg]]),422);
    $w->api($path,array_replace($body,['frames'=>array_fill(0,7,$jpeg)]),422);
    $url=job36($w,$path,$body);
    tick36('running');
    $j=$w->api($url);
    must34($j['progress']===50&&$j['result']===null&&$j['reserved_usd']===0.05,'Postęp pierwszego kadru');
    tick36('done');
    $j=$w->api($url);
    $frames=$j['result']['frames']??[];
    must34(count($frames)===2&&$frames[1]['dsl']['width']==400&&$frames[0]['index']===0&&$frames[1]['index']===1,'Dwa zwalidowane kadry');
    must34(!str_contains(json_data($j),'base64')&&!str_contains(json_data($j),'owner'),'Brak wejścia w wyniku');
    echo "$slug PASS OBJ + STL ($triangles triangles), AABB, video 0→50→100, consent, quota = 0.05 USD\n";
}
$other=$owners['cnc-lodz'];
$other->api($url,null,404);
$other->api($url.'/cancel',[],404);
$w->api(str_replace($slug,'cnc-lodz',$url),null,404);
$cancelled=job36($w,$path,$body);
must34($w->api($cancelled.'/cancel',[])['status']==='cancelled','Anulowanie przed wykonaniem');
tick36('idle');
echo "PASS dsllm/jobs 3/3 scope and cancellation
";
