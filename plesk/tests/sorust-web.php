<?php
declare(strict_types=1);
// Only local test ports. Run in isolated guest. No tracking cookies or tokens are printed.
if (PHP_SAPI !== 'cli') exit(2);
function assert34(bool $ok, string $test):void {
    if (!$ok) throw new RuntimeException($test);
}
function get34(int $port,string $path,?array $body=null,int $want=200,bool $json=true,
               ?string $host=null, bool $sendGuard=true):mixed {
    $headers=['Host: '.($host??"127.0.0.1:$port"),'Connection: close'];
    $options=['method'=>$body===null?'GET':'POST','follow_location'=>0,'ignore_errors'=>true,'timeout'=>25];
    if ($body!==null) {
        $headers[]='Content-Type: application/json';
        if ($sendGuard) $headers[]='X-DSLLM: 1';
        $headers[]='Origin: http://127.0.0.1:'.$port;
        $options['content']=json_encode($body,JSON_THROW_ON_ERROR);
    }
    $options['header']=implode("\r\n",$headers);
    $res=file_get_contents("http://127.0.0.1:$port$path",false,stream_context_create(['http'=>$options]));
    assert34($res!==false && str_contains($http_response_header[0]??'', " $want "),
        "Unexpected status $port $path ".($http_response_header[0]??'?'));
    return $json ? json_decode($res,true,64,JSON_THROW_ON_ERROR) : $res;
}
foreach ([8411=>'wdrozenia',8412=>'application',8413=>'szybkawycena',8414=>'personauth'] as $port=>$site) {
    $h=get34($port,'/healthz');
    assert34($h['test_fee_grosz']===800 && $h['runtime']==='php' && $h['fees']==='sorust' &&
        $h['platform']===$site && $h['version']===34 && $h['ok']===true,"Invalid $site health");
    foreach (['/src/Core.php','/var/.volume','/config/local.php','/sorust/worker.rs','/tests/sorust-check.php'] as $path) {
        get34($port,$path,null,404,false);
    }
    get34($port,'/healthz',null,421,true,'bad.invalid');
    echo "PASS $site php-fpm + Sorust, 5 paths denied, Host 421\n";
}
foreach ([8411=>'wdrozenia',8412=>'application',8413=>'szybkawycena'] as $port=>$site) {
    foreach (['/','/p0.js','/p0.css'] as $path) assert34(strlen(get34($port,$path,null,200,false))>250,$site.$path);
    get34($port,'/auth/me');
    get34($port,"/api/apps/$site/config");
    echo "PASS $site HTML JS CSS /auth/me config\n";
}
foreach ([
    ['kuchnie-poznan','korpus',149900,'oversize',[]],
    ['cnc-lodz','panel',42500,'courier',['revision'=>'corrected']],
    ['cnc-lodz','uchwyt',3900,'locker',['point'=>'LOD01A']],
    ['serwis-gdansk','opony',24000,'service',['day'=>date('Y-m-d',time()+2*86400),'slot'=>'12:00']]
] as [$slug,$sku,$price,$mode,$extra]) {
    $base='/api/p1/commerce/'.$slug;
    assert34(strlen(get34(8413,'/zakupy/'.$slug,null,200,false))>200,$slug.' page');
    $items=array_column(get34(8413,$base.'/catalog')['items'],null,'id');
    assert34($items[$sku]['price_grosz']===$price,$sku.' price');
    $input=['item_id'=>$sku]+$extra;
    $plan=get34(8413,$base.'/plan',$input)['plan'];
    assert34($plan['decision']==='suggest' && $plan['price_grosz']===$price && $plan['delivery']===$mode,$sku.' plan');
    get34(8413,$base.'/plan',$input,403,true,null,false);
    echo "PASS $slug $sku $mode $price page /catalog /plan guard 403\n";
}
$integrity=json_decode(file_get_contents(__DIR__.'/../resources/studio/pwa-integrity.json'),true,32,JSON_THROW_ON_ERROR);
foreach (['kuchnie-poznan','cnc-lodz','serwis-gdansk'] as $slug) {
    assert34(count($integrity[$slug])===8,$slug.' asset count');
    foreach ($integrity[$slug] as $name=>$digest) {
        $asset=get34(8413,'/s/'.$slug.'/app/'.($name==='index.html'?'':$name),null,200,false);
        assert34(hash('sha256',$asset)===$digest,$slug.' mismatched PWA content '.$name);
    }
    echo "PASS $slug PWA 8/8 HTTP SHA-256\n";
}
