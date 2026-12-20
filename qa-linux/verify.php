<?php
declare(strict_types=1);
// Independent comparison of a test log against this exact installer and source distribution.
if(PHP_SAPI!=='cli')exit(2);
$log=file_get_contents($argv[1]??(__DIR__.'/evidence/linux.log'));
function ensure35(bool $ok,string $label):void{
    if(!$ok){fwrite(STDERR,"Mismatch: $label\n");exit(1);}
}
$markers=['INSTALL35 PASS non-root UID 10001','WORKER_RESTART35 PASS','NO_DOCKER_NO_PYTHON OK','sorust PASS 259 values','COMMERCE34 PASS','MODULES34 PASS','STUDIO35 PASS','PROBE35 PASS','WEB34 PASS','HTTP_CYCLE35 PASS','RECHECK35 PASS 3 sales settled=180000 gr 3 stores','RESTART34 PASS','TERMINAL35 PASS','DATA35 PASS','HARNESS34 PASS','GUEST_STATUS=0'];
$markers[]='manifest sha256='.hash_file('sha256',__DIR__.'/../plesk/SHA256SUMS.txt');
foreach(['install.php','Installer.php'] as $name)$markers[]='Installer '.$name.' sha256='.hash_file('sha256',__DIR__.'/../plesk-installer/'.$name);
foreach($markers as $marker)ensure35(str_contains($log,$marker),$marker);
ensure35(!preg_match('/\b(FAIL|Fatal error|Warning|PHP Warning)\b/i',$log),'Unexpected failure or warning');
foreach([8411,8412,8413,8414] as $port)ensure35(str_contains($log,"PASS http://127.0.0.1:$port/healthz"),'portal');
$shops=[];
foreach([['kuchnie-poznan','stripe',60000,11992],['cnc-lodz','payu',90000,3400],['serwis-gdansk','p24',30000,1920]] as [$slug,$provider,$commission,$fee]){
    ensure35(str_contains($log,"PASS SALES_HTTP $slug $provider referral signed invoice upo settlement=$commission gr"),$slug);
    ensure35(str_contains($log,"PASS SHOP_HTTP wl-$slug signed release catalog=3 paid delivered fee=$fee gr rated=5"),$slug);
    ensure35(str_contains($log,"PASS RELOAD_HTTP $slug 1 rated order"),$slug);
    ensure35(str_contains($log,"PASS $slug PWA 8/8 HTTP SHA-256"),$slug);
    $shops[$slug]=['mock_payment'=>$provider,'partner_grosz'=>$commission,'additional_shop_fee_grosz'=>$fee,'pwa_assets'=>8,'rating'=>5];
}
foreach(['wdrozenia','application','szybkawycena'] as $platform)ensure35(str_contains($log,"PASS Device PHP $platform "),'terminal');
$orders=[];
foreach(['CHECKOUT','READ'] as $mode){
    preg_match_all("/^$mode ([a-z-]+) ([a-z]+) (\\d+) SVGDoc PASS$/m",$log,$rows,PREG_SET_ORDER);
    ensure35(count($rows)===4,$mode);
    foreach($rows as [, $store,$item,$price]){
        ensure35(isset($shops[$store]),$store);
        $orders[$mode][$item]=(int)$price;
    }
}
ensure35($orders['CHECKOUT']===$orders['READ'] && count($orders['CHECKOUT'])===4 && array_sum($orders['READ'])===220300,'order recovery');
ensure35(substr_count($log,"HTTP34 PASS 3/3 stores 4/4 orders total=220300 fee=17624 PLN grosz")===2,'fee');
echo json_encode(['schema'=>'dsllm.qa-linux/35','result'=>'PASS','log_sha256'=>hash('sha256',$log),'test_only'=>true,'vm'=>'QEMU Linux 512 MiB','plesk_panel_tested'=>false,'live_providers'=>false,'shops'=>$shops,'orders_grosz'=>$orders['READ'],'orders_fee_grosz'=>17624],JSON_UNESCAPED_SLASHES|JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR)."\n";
