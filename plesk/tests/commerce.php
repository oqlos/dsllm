<?php
declare(strict_types=1);
/** Isolated PHP CLI regression. Run from anywhere. No server, network or real funds. */
if (PHP_SAPI!=='cli') exit(1);
$privateDir = rtrim(sys_get_temp_dir(),'/').'/commerce34-'.bin2hex(random_bytes(12));
if (!mkdir($privateDir,0700)) throw new RuntimeException('Nie można utworzyć katalogu próby.');
putenv('SW_DATA='.$privateDir);
putenv('SW_SITE=szybkawycena');
putenv('SW_PROFILE=demo');
require_once __DIR__.'/../src/Core.php';

function ok(bool $condition, string $label): void
{
    if (!$condition) throw new RuntimeException('Błąd próby '.$label);
}
function denied(int $code, callable $fn): void
{
    try {
        $fn();
    } catch (ApiError|CommerceProviderError $e) {
        ok($e->getCode()===$code, 'oczekiwano '.$code.', otrzymano '.$e->getCode().' '.$e->getMessage());
        return;
    }
    throw new RuntimeException('Brak odmowy '.$code);
}
function callShop(string $slug,string $path,?array $actor=null,?array $body=null): array
{
    return Commerce::route($body===null?'GET':'POST','/api/p1/commerce/'.$slug.'/'.$path,$body??[],$actor);
}
function clean(string $dir): void
{
    foreach (new FilesystemIterator($dir) as $file) {
        if ($file->isDir() && !$file->isLink()) clean($file->getPathname());
        else unlink($file->getPathname());
    }
    rmdir($dir);
}

$cases=[
    ['kuchnie-poznan','korpus',149900,'',['assembly'=>true,'slot'=>'12:00'],'pay ship deliver approve finish receive'],
    ['cnc-lodz','panel',42500,'2',['revision'=>'corrected'],'pay ship deliver receive'],
    ['cnc-lodz','uchwyt',3900,'2',['point'=>'LOD01A'],'pay ship deliver receive'],
    ['serwis-gdansk','opony',24000,'3',['slot'=>'09:00'],'pay finish receive'],
];
$rules=json_decode(file_get_contents(APP_ROOT.'/resources/commerce/purchase33.dsl.json'),true,32,JSON_THROW_ON_ERROR);
$day=(new DateTimeImmutable('now',new DateTimeZone('Europe/Warsaw')))->modify('+4 days')->format('Y-m-d');
try {
    ok(DATA_ROOT===$privateDir,'Oddzielny wolumen');
    $cnc='cnc-lodz';
    $k='kuchnie-poznan';
    $s='serwis-gdansk';
    $p=new CommerceProvider($cnc,[],$rules['stores'][$cnc]['items']);
    ok($p->orders()[0]['source']==='von_halsky','Import');
    denied(409, fn()=>$p->pay('VH-332-1','uchwyt',3900));
    denied(409, fn()=>$p->addOrder('VH-332-1','uchwyt',3900));
    denied(409, fn()=>$p->shipment('VH-332-1','uchwyt','LOD01A'));
    denied(422, fn()=>$p->pay('../bad','panel',42500));
    denied(422, fn()=>$p->shipment('a','uchwyt','INNY'));
    denied(409, fn()=>$p->pay('a','panel',5));
    [$event,$headers]=$p->checkout('a','panel',42500);
    $verify=fn(string $body,array $h)=>$p->verifyPayment('a','panel',42500,$body,$h);
    ok($verify($event,$headers)['verified'],'Podpis płatności');
    denied(401, fn()=>$verify($event.' ',$headers));
    denied(401, fn()=>$verify($event,['x-signature-timestamp'=>'2000-01-01T00:00:00Z']+$headers));
    denied(401, fn()=>$verify($event,['x-public-key-hash'=>'inna']+$headers));
    denied(409, fn()=>$p->verifyPayment('b','panel',42500,$event,$headers));
    denied(409, fn()=>$p->verifyPayment('a','uchwyt',3900,$event,$headers));
    $p2=new CommerceProvider($cnc,$p->state(),$rules['stores'][$cnc]['items']);
    ok($p2->pay('a','panel',42500)['payment_id']===$verify($event,$headers)['payment_id'],'Ponowienie płatności');
    ok($p2->addOrder('a','panel',42500)===$p2->addOrder('a','panel',42500),'Jedna sprzedaż');
    ok($p2->catalog()[0]['stock']===29,'Jeden rozchód');
    $tracking=$p2->shipment('a','panel')['tracking_id'];
    ok($p2->shipment('a','panel')['tracking_id']===$tracking,'Jedna przesyłka');
    ok($p2->deliver($tracking)===$p2->deliver($tracking),'Jedno doręczenie');
    for ($i=0;$i<29;++$i) $p2->addOrder('m'.$i,'panel',42500);
    denied(409,fn()=>$p2->addOrder('extra','panel',42500));
    ok($p2->catalog()[0]['stock']===0,'Brak zapasu');
    echo "PASS dostawcy PHP, RSA, zgodność płatności, Von Halsky, ponowienia, stan magazynu\n";
    if (($argv[1]??null)==='--providers-only') return;
    denied(404, fn()=>callShop('inne','health'));
    $no=callShop($k,'plan',null,['text'=>'szafka BEZ MONTAŻU'])['plan'];
    ok(!$no['assembly'] && $no['decision']==='suggest','Rezygnacja z montażu');
    $yes=callShop($k,'plan',null,['text'=>'szafka Z MONTAŻEM'])['plan'];
    ok($yes['assembly'] && $yes['decision']==='hold','Montaż wymaga terminu');
    ok(callShop($s,'plan',null,['day'=>'2013-01-01','slot'=>'09:00'])['plan']['decision']==='hold','Data miniona');
    ok(callShop($cnc,'plan',null,['text'=>'UCHWYT'])['plan']['item_id']==='uchwyt','Dobór z opisu');
    ok(callShop($cnc,'plan',null,['text'=>'panel'])['plan']['decision']==='hold','Błędny DXF');
    foreach ($cases as [$slug,$sku,$price,$suffix,$extra,$steps]) {
        $customer=['role'=>'customer','tenant'=>'demo','sub'=>'p0-customer'.$suffix];
        $company=['role'=>'business','tenant'=>'demo','sub'=>'p0-business'.$suffix,'org_id'=>$rules['stores'][$slug]['org']];
        $stranger=['sub'=>'other']+$customer;
        $query=['text'=>'Próba '.$sku,'item_id'=>$sku]+$extra;
        if (isset($query['slot'])) $query['day']=$day;
        $body=$query+['request_id'=>'dsllm-acceptance-33-'.$sku];
        $count=Commerce::completedCount($customer);
        ok(callShop($slug,'health')['status']==='ok','Stan');
        $plan=callShop($slug,'plan',null,$query)['plan'];
        ok($plan['price_grosz']===$price && $plan['decision']==='suggest','Plan');
        denied(401,fn()=>callShop($slug,'orders'));
        denied(403,fn()=>callShop($slug,'orders',['tenant'=>'inna']+$customer));
        denied(403,fn()=>callShop($slug,'marketplace',$customer));
        denied(404,fn()=>callShop($slug,'marketplace',['org_id'=>'inna']+$company));
        denied(422,fn()=>callShop($slug,'orders',$customer,$body+['price_grosz'=>1]));
        denied(422,fn()=>callShop($slug,'orders',$customer,['assembly'=>42]+$body));
        denied(403,fn()=>callShop($slug,'orders',$company,$body));
        $o=callShop($slug,'orders',$customer,$body);
        ok($o===callShop($slug,'orders',$customer,$body),'Powtórne utworzenie');
        denied(409,fn()=>callShop($slug,'orders',$customer,['text'=>'inna']+$body));
        if (isset($query['slot'])) denied(409,fn()=>callShop($slug,'orders',$stranger,$body));
        $path='orders/'.$o['id'];
        denied(404,fn()=>callShop($slug,$path.'/file',$stranger));
        denied(409,fn()=>callShop($slug,$path,$company,['action'=>'pay']));
        denied(409,fn()=>callShop($slug,$path,$customer,['action'=>'receive']));
        denied(403,fn()=>callShop($slug,$path,['reviewer'=>true]+$customer,['action'=>'pay']));
        foreach (explode(' ',$steps) as $act) {
            $actor=in_array($act,['pay','receive'],true)?$customer:$company;
            $o=callShop($slug,$path,$actor,['action'=>$act]);
            if ($act==='pay') denied(409,fn()=>callShop($slug,$path,$customer,['action'=>'pay']));
            if ($act!=='receive') ok($o['seller_grosz']===0 && $o['fee_grosz']===0,'Wstrzymanie wypłaty');
        }
        ok($o['stage']==='received' && $o['fee_grosz']===intdiv(8*$price+50,100) && $o['seller_grosz']+$o['fee_grosz']===$price,'Wypłata');
        ok(Commerce::completedCount($customer)===$count+1,'Odblokowanie projektów');
        ok(callShop($slug,'orders',$customer,$body)['stage']==='received','Odzyskanie');
        $row=array_column(callShop($slug,'marketplace',$company)['orders'],null,'order_id')[$o['id']];
        ok($row['price_grosz']===$price && $row['item_id']===$sku,'Odczyt w Base');
        ok(callShop($slug,'orders',$stranger)['orders']===[],'Izolacja');
        ok(array_column(callShop($slug,'catalog')['items'],null,'id')[$sku]['stock']===29,'Zapas');
        $data=store_read('commerce/'.$slug);
        $stored=file_get_contents(state_path('commerce/'.$slug));
        ok(str_contains($stored,'SDC1.') && !str_contains($stored,$customer['sub']),'Ochrona pliku');
        $svg=(new ReflectionMethod(Commerce::class,'document'))->invoke(null,$data['orders'][$o['id']],$rules['stores'][$slug]);
        [,,$files]=SvgDoc::unpack(SvgDoc::verify($svg));
        $copy=json_decode($files['Zamowienie.json'],true,32,JSON_THROW_ON_ERROR);
        ok($copy['events']===$o['events'] && !isset($copy['owner']),'Eksport SVGDoc');
        if ($sku==='panel') ok(hash('sha256',$files['Panel.dxf'])===$o['sha256'],'DXF zgodny ze skrótem');
        echo "PASS $slug $sku received, podział kwoty, podpis, SVGDoc\n";
    }
    if (function_exists('pcntl_fork')) {
        $request=['request_id'=>'concurrent-order','item_id'=>'uchwyt','point'=>'LOD02A'];
        $id=callShop($cnc,'orders',$customer,$request)['id'];
        $children=[];
        for ($i=0;$i<6;++$i) {
            $pid=pcntl_fork();
            if ($pid===-1) throw new RuntimeException('fork');
            if (!$pid) {
                try {
                    $paid=callShop($cnc,'orders/'.$id,$customer,['action'=>'pay']);
                    exit($paid['stage']==='paid'?0:2);
                } catch(ApiError $e) {
                    exit($e->status===409?1:3);
                } catch(Throwable) {
                    exit(4);
                }
            }
            $children[]=$pid;
        }
        $out=[];
        foreach ($children as $pid) {
            pcntl_waitpid($pid,$status);
            ok(pcntl_wifexited($status),'Proces potomny');
            $out[]=pcntl_wexitstatus($status);
        }
        sort($out);
        ok($out===[0,1,1,1,1,1],'Blokada');
        ok(array_column(callShop($cnc,'catalog')['items'],null,'id')['uchwyt']['stock']===28,'Jedna rezerwacja');
        echo "PASS 6 procesów PHP, 1 zatwierdzenie płatności, 5 konfliktów\n";
    } else {
        echo "SKIP brak opcjonalnego pcntl dla próby współbieżności\n";
    }
} finally {
    clean($privateDir);
}
