<?php
declare(strict_types=1);
// Only reads the disposable white-label orders. Never print identities or cookies.
if(PHP_SAPI!=='cli'||getenv('DSLLM_QA_DISPOSABLE')!=='1'||!getenv('SW_DATA'))exit(2);
require getcwd().'/tests/http.php';
$stores=['kuchnie-poznan','cnc-lodz','serwis-gdansk'];
$expected=[149900,42500,24000];
foreach(['szybkawycena'=>array_map(fn($slug)=>'/projekt/'.$slug,$stores),'wdrozenia'=>['/wyniki']] as $site=>$pages){
    $browser=new Web34($site);
    must34($browser->api('/healthz')['lab_release']===36,'Lab release');
    foreach(array_fill_keys($pages,'p2.html')+['/p2.js'=>'p2.js','/p2.css'=>'p2.css'] as $path=>$file){
        [$body]=$browser->open($path);
        must34(strlen($body)>250 && hash('sha256',$body)===hash_file('sha256',APP_ROOT.'/resources/ui/'.$file),'P2 asset '.$site.$path);
    }
}
echo "HTTP_UI36 PASS 4 pages 4 assets\n";
foreach(['customer','business'] as $name){
    $total=$fees=$merchant=0;
    $sessions=$orders=[];
    foreach($stores as $i=>$slug){
        $who=new Web34('szybkawycena');
        $who->login($name.($i===0?'':(string)($i+1)));
        $mine='/api/p1/shops/wl-'.$slug;
        $owned=$who->api($mine);
        must34(count($owned['orders'])===1 && count($owned['items'])===3,'Owned order and SKU count');
        must34($owned['role']===($name==='business'?'seller':'customer'),'Role mismatch');
        $o=$owned['orders'][0];
        must34($o['amount_minor']===$expected[$i] && $o['status']==='rated' && $o['stars']===5,'Readback of paid order');
        $sessions[$i]=$who;
        $orders[$i]=$o;
        $total+=$o['amount_minor'];
        $fees+=$o['fee_minor'];
        $merchant+=$o['seller_minor'];
    }
    foreach($sessions as $i=>$who) {
        foreach($stores as $j=>$other){
            if($i===$j)continue;
            $target='/api/p1/shops/wl-'.$other;
            $catalog=$who->api($target);
            must34($catalog['orders']===[] && $catalog['role']!=='seller','Other shop reads');
            $action=$name==='business'?'schedule':'checkout';
            $input=['id'=>$orders[$j]['id'],'action'=>$action];
            if($action==='schedule')$input['day']=gmdate('Y-m-d',time()+170000);
            [$json]=$who->open($target,$input,$name==='business'?403:404);
            must34(!str_contains($json,$orders[$j]['id']),'Cross-shop disclosure');
        }
        echo "PASS SCOPE36 {$stores[$i]} $name 1 own order, other shops 2 reads empty, 2 writes denied\n";
    }
    must34([$total,$fees,$merchant]===[216400,17312,199088],'Settlement mismatch');
    echo "PASS BALANCE36 $name 3 shops gross=$total fees=$fees seller=$merchant gr\n";
}
echo "ISOLATION36 PASS\n";
