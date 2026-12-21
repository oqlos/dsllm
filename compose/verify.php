<?php
declare(strict_types=1);
// Compares a captured serial log with the current DSLLM release. No network calls.
if (PHP_SAPI!=='cli')exit(2);
$stage=dirname(__DIR__);
$log=file_get_contents($argv[1]??__DIR__.'/evidence/compose.log');
if(!$log || strlen($log)>500000)throw new RuntimeException('Nieprawidłowy zapis przebiegu');
function expect36(bool $ok,string $why):void{
    if(!$ok)throw new RuntimeException('Błąd weryfikacji. '.$why);
}
function marker36(string $line,int $count=1):void{
    global $log;
    expect36(preg_match_all('~^'.preg_quote($line,'~').'$~m',$log)===$count,$line);
}
function match36(string $regex):array{
    global $log;
    expect36(preg_match_all('~^'.$regex.'$~m',$log,$matches,PREG_SET_ORDER)===1,$regex);
    return $matches[0];
}

$files=['compose/run.sh','compose/compose.yaml','compose/vm/build.py','compose/vm/init','compose/vm/replay.sh',
         'qa-linux/http-cycle.php','gateway/mock.php','gateway/e2e.php'];
foreach(glob(__DIR__.'/runtime/*') as $f)$files[]='compose/runtime/'.basename($f);
$files=array_map(fn($rel)=>'dsllm/'.$rel,$files);
$files[]='wdrozenie/portal/test36.php';
$files[]='wdrozenie/settlement/monitor.php';
$files[]='dsllm/jobs/e2e.php';
$files[]='szybkawycena/geometry/fixtures.json';
foreach(['kuchnie-poznan','cnc-lodz','serwis-gdansk'] as $slug)$files[]="application-pl/showcase/$slug-edit.jpg";
foreach($files as $rel){
    marker36('INPUT36 '.hash_file('sha256',dirname($stage).'/'.$rel).' '.$rel);
}
expect36(substr_count($log,'INPUT36 ')===count($files),'Liczba plików wejściowych');
$layout=json_decode(file_get_contents(__DIR__.'/evidence/config.json'),true,8,JSON_THROW_ON_ERROR);
foreach(['compose.yaml','dev.yaml','dev.sh','Dockerfile','runtime/worker.sh'] as $name){
    expect36(hash_file('sha256',__DIR__.'/'.$name)===$layout['sha256'][$name],'Zmieniona konfiguracja '.$name);
}
expect36($layout['qa']['config_ok']===true && $layout['dev']['config_ok']===true &&
    $layout['qa']['loopback_ports']===[] && $layout['dev']['loopback_ports']===[8411,8412,8413,8414],
    'Niezgodna konfiguracja portów');
$manifest="$stage/plesk/SHA256SUMS.txt";
$source=hash_file('sha256',$manifest);
marker36("Manifest SHA256 $source");
$lines=file($manifest,FILE_IGNORE_NEW_LINES);
foreach($lines as $line){
    expect36(preg_match('~^([a-f0-9]{64})  ([a-zA-Z0-9_.-][a-zA-Z0-9_./-]*)$~D',$line,$m)===1,'Format manifestu');
    $f="$stage/plesk/".$m[2];
    expect36(realpath($f)===$f && hash_file('sha256',$f)===$m[1],$m[2]);
}

$engine=match36('Docker engine=([^ ]+) storage=vfs cgroups=2')[1];
$plugin=match36('Docker Compose version (\S+)')[1];
$kernel=match36('Linux (\S+)')[1];
$image=match36('IMAGE36 ([a-f0-9]{64})')[1];
$php=match36('PHP (\S+) \(cli\).*')[1];
$nginx=match36('nginx version: nginx/(\S+)')[1];
$name=match36(' Container (dsllm36qa-\d+-\d+)-php-1\s+Restarting')[1];
foreach(['php','fees','nginx','oqllm'] as $container){
    match36("$name-$container-1 +dsllm/php36:lab .+ +$container +.+ +Up .+");
    match36(" Container $name-$container-1 +Removed");
}
foreach(['orders','sockets'] as $vol)match36(" Volume ".$name."_$vol +Removed");
foreach(['wdrozenia','application','szybkawycena','personauth'] as $portal){
    marker36("PASS $portal php-fpm + Sorust, 5 paths denied, Host 421");
}
marker36('HTTP34 PASS 3/3 stores 4/4 orders total=220300 fee=17624 PLN grosz',2);
marker36('HTTP_CYCLE35 PASS');
marker36('RECHECK35 PASS 3 sales settled=180000 gr 3 stores');
match36('MOCK36 PASS [1-9]\d* models');
marker36('P2 MOCK E2E PASS 3/3');
marker36('GATEWAY36 PASS');
marker36('COHORT36 PASS');
marker36('PASS dsllm/jobs 3/3 scope and cancellation');
marker36('JOBS36 PASS');
marker36('WORKER36 PASS idle');
marker36('MONITOR36 {"ledgers":1,"orders":3,"unreadable":0,"open":0,"new":0,"queued":0}');
marker36('MONITOR36 PASS');

function load36(string $id,int $n):array {
    [, $p50,$p95,$p99,$max]=match36("PASS LOAD36 $id n=$n errors=0 p50_ms=([0-9.]+) p95_ms=([0-9.]+) p99_ms=([0-9.]+) max_ms=([0-9.]+)");
    expect36($p50>0 && $p50<=$p95 && $p95<=$p99 && $p99<=$max,'Rozkład czasów');
    return ['n'=>$n,'errors'=>0,'ms'=>array_map('floatval',compact('p50','p95','p99','max'))];
}
$shops=[];
foreach(['kuchnie-poznan'=>['stripe',60000,11992],'cnc-lodz'=>['payu',90000,3400],'serwis-gdansk'=>['p24',30000,1920]] as $slug=>[$pay,$partner,$fee]){
    marker36("PASS $slug PWA 8/8 HTTP SHA-256");
    marker36("PASS SALES_HTTP $slug $pay referral signed invoice upo settlement=$partner gr");
    marker36("PASS SHOP_HTTP wl-$slug signed release catalog=3 paid delivered fee=$fee gr rated=5");
    marker36("PASS RELOAD_HTTP $slug 1 rated order");
    $decision=['kuchnie-poznan'=>'expand','cnc-lodz'=>'revise','serwis-gdansk'=>'hold'][$slug];
    marker36("$slug PASS opt-in, withdrawal, financial import, sample / MAPE / CAC, step-up, version, 409, rollback · simulation=$decision");
    foreach(['customer','business'] as $role){
        marker36("PASS SCOPE36 $slug $role 1 own order, other shops 2 reads empty, 2 writes denied");
    }
    $quote=match36("$slug PASS mock=text,vision,stt,tts formats=7 signed=1 total_gr=([1-9][0-9]*)")[1];
    $triangles=match36($slug.' PASS OBJ \+ STL \(([1-9][0-9]*) triangles\), AABB, video 0→50→100, consent, quota = 0\.05 USD')[1];
    $shops[$slug]=['mock_payment'=>$pay,'partner_gr'=>$partner,'fee_gr'=>$fee,'geometry_quote_gr'=>(int)$quote,
        'cohort_simulation'=>$decision,'mesh_triangles'=>(int)$triangles,'mock_frames'=>2,'reads'=>load36('wl-'.$slug,100)];
}
foreach(['customer','business'] as $role){
    marker36("PASS BALANCE36 $role 3 shops gross=216400 fees=17312 seller=199088 gr");
}
marker36('ISOLATION36 PASS');
marker36('HTTP_UI36 PASS 4 pages 4 assets');
[, $seconds,$rate]=match36('LOAD36 PASS requests=300 concurrency=1 seconds=([0-9.]+) rate_rps=([0-9.]+)');
expect36(abs($seconds*$rate-300)<max(.5,$seconds*.001+$rate*.001),'Przepustowość');
$docs=match36('Zweryfikowane dokumenty SVGDoc ([1-9]\d*)\n\{[^\n]+"mode":"sorust"[^\n]+\}\nCOMPOSE36 PASS')[1];
marker36('COMPOSE36 PASS');
marker36('COMPOSE36_GUEST=0');
expect36(!preg_match('~Fatal error|Kernel panic|COMPOSE36_GUEST=[1-9]|PHP Warning|PHP Notice~i',$log),'Błąd w dzienniku');
expect36((int)$docs>=16,'Niepełny zapis SVGDoc');

echo json_encode([
   'ok'=>true,'log_sha256'=>hash('sha256',$log),'manifest_sha256'=>$source,'manifest_files'=>count($lines),
   'runtime'=>compact('kernel','engine','plugin','php','nginx')+['archive_sha256'=>$image,'machine'=>'QEMU TCG amd64','network'=>'loopback only','fees'=>'sorust'],
   'providers'=>'mock','shops'=>$shops,
   'p2_http'=>['pages'=>4,'assets'=>4,'mock_modalities'=>['text','vision','stt','tts'],'job_cancellation'=>true],
   'runtime_services'=>$layout['qa']['services'],'validated_dev_config'=>$layout['dev'],
   'settlement_monitor'=>['ledgers'=>1,'orders'=>3,'open'=>0,'pending'=>0],
   'recovered'=>['basic_orders'=>4,'white_label_orders'=>3,'partner_settlements'=>3,'verified_svgdoc'=>(int)$docs],
   'isolation'=>['empty_foreign_order_lists'=>12,'foreign_writes_denied'=>12],
   'white_label'=>['gross_gr'=>216400,'fees_gr'=>17312,'merchant_gr'=>199088,'partners_gr'=>180000],
   'catalog_get'=>load36('all',300)+['concurrency'=>1,'seconds'=>(float)$seconds,'requests_per_second'=>(float)$rate]
],JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES)."\n";

