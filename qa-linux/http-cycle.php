<?php
declare(strict_types=1);
// Only the disposable lab on loopback. Current working directory must be the installed release.
if(PHP_SAPI!=='cli'||getenv('DSLLM_QA_DISPOSABLE')!=='1'||!getenv('SW_DATA'))exit(2);
require getcwd().'/tests/http.php';

function account35(string $site,string $user,bool $confirm=false): Web34 {
    $actor=new Web34($site);
    $actor->login($user);
    if($confirm)$actor->login($user,'?step_up=1');
    return $actor;
}

function pilot35(int $i,string $slug,string $plan,string $gateway,int $fee):void {
    $suffix=$i===1?'':(string)$i;
    $name='business'.$suffix;
    $p0='/api/p0/';
    $partner=account35('wdrozenia','partner'.$suffix,true);
    $terms=$partner->api($p0.'partnership');
    $partner->api($p0.'partnership',['sha256'=>$terms['sha256'],'accepted'=>true]);
    $code=$partner->api($p0.'links',['plan'=>$plan,'campaign'=>'QA '.$plan,'channel'=>'direct'])['code'];
    $buyer=new Web34('wdrozenia');
    [, $next]=$buyer->open('/r/'.$code,null,303);
    must34($next==='/?ref='.$code.'&plan='.$plan.'#offers','Referral');
    foreach(['click','visit','interaction'] as $event){
        $ack=$buyer->api($p0.'events',['code'=>$code,'session'=>'test-visit-'.$plan,'event'=>$event,'consent'=>true]);
        must34($ack['recorded'],'Statystyki');
    }
    $a=$buyer->login($name,'?ref='.$code.'&plan='.$plan);
    $offer=$buyer->api($p0.'offers',['plan'=>$plan,'code'=>$code,'buyer'=>[
        'name'=>'Firma '.$i,'email'=>$a['email'],'address'=>'Warszawa 1','nip'=>$a['org_id']]]);
    must34($offer['provider']===$gateway,'Bramka');
    $id=$offer['id'];
    $buyer->api($p0.'offers/'.$id.'/accept',['version'=>1]);
    $buyer->login($name,'?step_up=1');
    $proof=$buyer->api($p0.'confirm-signature',['id'=>$id,'pdf'=>false]);
    $buyer->api($p0.'contracts/'.$id.'/sign',$proof);
    $invoice=$p0.'invoices/'.$id.'/';
    $bill=$buyer->api($invoice.'issue',[]);
    must34($bill['ksef']['upo_verified']===true,'UPO');
    $path=parse_url($buyer->api($invoice.'checkout',[])['url'],PHP_URL_PATH);
    must34(str_starts_with($path,'/'.$gateway.'/'),'Redirect');
    must34(!$partner->api($p0.'dashboard')['commissions'],'Przedwczesna wypłata');
    $buyer->api($path,['action'=>'pay']);
    $claim=$p0.'commissions/'.$id.'/';
    $partner->api($claim.'document',['number'=>'FV/'.$plan.'/35','issued_on'=>gmdate('Y-m-d')]);
    $admin=account35('wdrozenia','admin',true);
    $result=$admin->api($claim.'settle',['reference'=>'SW35-'.$plan]);
    must34($result['status']==='settled'&&$result['amount_minor']===$fee,'Prowizja');
    $stats=$partner->api($p0.'dashboard')['stats'];
    must34($stats['paid']===1&&$stats['visits']===1&&$stats['interactions']===1&&$stats['clicks']===1,'Statystyki');
    echo "PASS SALES_HTTP $slug $gateway referral signed invoice upo settlement=$fee gr\n";

    $admin=account35('application','admin',true);
    $key='wl-'.$slug;
    $body=['slug'=>$key,'revision'=>0,'name'=>'Marka '.$i,'color'=>'#118850','plan'=>$plan,'offer_id'=>$id];
    $approval=$admin->api('/api/p1/releases',$body);
    $done=$admin->api('/api/studio/projects',$body);
    must34($done['signature']===$approval['signature']&&$done['status']==='delivered','Publikacja');
    $store=account35('szybkawycena',$name);
    $customer=account35('szybkawycena','customer'.$suffix);
    $url='/api/p1/shops/'.$key;
    $catalog=$customer->api($url);
    must34(count($catalog['items'])===3&&$catalog['provider']===$gateway,'Katalog marki');
    $item=$catalog['items'][0];
    $product=$customer->api($url,['action'=>'order','sku'=>$item['sku'],'request_id'=>'test-order-'.$plan]);
    $ref=['id'=>$product['id']];
    $cart=$customer->api($url,['action'=>'checkout']+$ref);
    $paid=$customer->api(parse_url($cart['url'],PHP_URL_PATH),['action'=>'pay']);
    must34($paid['status']==='paid','Kasa');
    $customer->api($url,['action'=>'receive']+$ref,409);
    $store->api($url,['action'=>'schedule','day'=>gmdate('Y-m-d',time()+170000)]+$ref);
    if($plan==='service')$store->api($url,['action'=>'perform']+$ref);
    else{
        $store->api($url,['action'=>'produce']+$ref);
        $store->api($url,['action'=>'pack']+$ref);
        $store->api($url,['action'=>'ship','tracking'=>'TEST-INPOST-0001']+$ref);
    }
    $out=$customer->api($url,['action'=>'receive']+$ref);
    must34($out['seller_minor']+$out['fee_minor']===$item['amount_minor']&&$out['fee_minor']===(int)round($item['amount_minor']*.08),'Odbiór');
    must34($customer->api($url,['action'=>'rate','stars'=>5]+$ref)['status']==='rated','Ocena');
    echo "PASS SHOP_HTTP $key signed release catalog=3 paid delivered fee=".$out['fee_minor']." gr rated=5\n";
}
if (($argv[1]??'')==='--recheck') {
    $record=account35('wdrozenia','admin')->api('/api/p0/dashboard');
    must34($record['stats']['settled_minor']===180000,'Łączna prowizja');
    foreach(['kuchnie-poznan','cnc-lodz','serwis-gdansk'] as $i=>$slug) {
        $site=account35('szybkawycena','customer'.($i===0?'':($i+1)));
        $orders=$site->api('/api/p1/shops/wl-'.$slug)['orders'];
        must34(count($orders)===1&&$orders[0]['status']==='rated'&&$orders[0]['stars']===5,'Przywrócenie realizacji');
        echo "PASS RELOAD_HTTP $slug 1 rated order\n";
    }
    echo "RECHECK35 PASS 3 sales settled=180000 gr 3 stores\n";
    exit;
}
pilot35(1,'kuchnie-poznan','kitchen','stripe',60000);
pilot35(2,'cnc-lodz','cnc','payu',90000);
pilot35(3,'serwis-gdansk','service','p24',30000);
echo "HTTP_CYCLE35 PASS\n";
