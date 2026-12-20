<?php
declare(strict_types=1);
/** CLI-only integration test with real PHP routers and local providers, in a fresh volume. */
if(PHP_SAPI!=='cli')exit(1);
putenv('SW_DATA='.sys_get_temp_dir().'/studio34-'.bin2hex(random_bytes(12)));
putenv('SW_PROFILE=local');
putenv('SW_ACCOUNTING=simulation');
putenv('SW_VERIFY_DNS=0');
require_once __DIR__.'/../src/Core.php';
set_error_handler(static function($n,$msg,$file,$line){throw new ErrorException($msg,0,$n,$file,$line);});
function verify34(bool $value,string $label):void{if(!$value)throw new RuntimeException($label);}
function refuse34(int $code,callable $fn):void{
    try{$fn();}catch(ApiError $e){if($e->status===$code)return;throw $e;}
    throw new RuntimeException('Oczekiwano odmowy '.$code);
}
function actor34(string $role,int $i=1):array{
    $sub='p0-'.$role.($i===1?'':$i);
    return ['sub'=>$sub,'email'=>$sub.'@example.test','role'=>$role,'tenant'=>'demo','reviewer'=>false,
        'representative'=>$role==='business','org_id'=>['1234563218','1234567819','1234567825'][$i-1],'step_up_at'=>time()];
}
function buy34(array $a,string $plan):string{
    putenv('SW_SITE=wdrozenia');
    $call=fn($p,$b)=>Sales::route('POST',str_starts_with($p,'/')?$p:'/api/p0/'.$p,$b,$a);
    $_SERVER['HTTP_IDEMPOTENCY_KEY']='buy-34-'.bin2hex(random_bytes(15));
    $order=$call('offers',['plan'=>$plan,'buyer'=>['name'=>'Firma '.$plan,'email'=>$a['email'],'address'=>'Warszawa 1','nip'=>$a['org_id']]]);
    unset($_SERVER['HTTP_IDEMPOTENCY_KEY']);
    $id=$order['id'];$call('offers/'.$id.'/accept',['version'=>1]);
    $proof=$call('confirm-signature',['id'=>$id,'pdf'=>false]);
    $call('contracts/'.$id.'/sign',$proof);
    $call('invoices/'.$id.'/issue',[]);
    $url=$call('invoices/'.$id.'/checkout',[])['url'];
    $call(parse_url($url,PHP_URL_PATH),['action'=>'pay']);
    verify34(Sales::active('demo',$id),'Nie potwierdzono płatności.');
    putenv('SW_SITE=application');return $id;
}
function trade34(string $slug,string $plan,array $cust,array $biz):void{
    putenv('SW_SITE=szybkawycena');$url='/api/p1/shops/'.$slug;
    $shop=fn($a,$action,$body=[])=>Studio::route('POST',$url,['action'=>$action]+$body,$a);
    $cat=Studio::route('GET',$url,[],null);
    verify34(count($cat['items'])===3&&!$cat['orders'],'Katalog i prywatność.');
    $other=actor34('customer',3);$other['sub']='inna-osoba';
    foreach($cat['items'] as $n=>$item){
        $request=['sku'=>$item['sku'],'request_id'=>bin2hex(random_bytes(12))];
        $order=$shop($cust,'order',$request);$id=['id'=>$order['id']];
        verify34($order===$shop($cust,'order',$request),'Powtórne dodanie produktu.');
        refuse34(404,fn()=>$shop($other,'checkout',$id));
        refuse34(403,fn()=>$shop($cust,'refund',$id));
        $pay=parse_url($shop($cust,'checkout',$id)['url'],PHP_URL_PATH);
        $act=fn($cmd)=>Studio::route('POST',$pay,['action'=>$cmd],$cust);
        verify34($act('pay')['status']==='paid'&&$act('replay')['status']==='paid','Potwierdzenie płatności.');
        if($n===2){
            verify34($shop($biz,'refund',$id)['status']==='refunded','Zwrot.');
            refuse34(409,fn()=>$shop($cust,'receive',$id));continue;
        }
        refuse34(409,fn()=>$shop($cust,'receive',$id));
        $shop($biz,'schedule',$id+['day'=>gmdate('Y-m-d',time()+170000)]);
        $shop($biz,'reschedule',$id+['day'=>gmdate('Y-m-d',time()+270000)]);
        if($plan==='service')$shop($biz,'perform',$id);
        else{
            $shop($biz,'produce',$id);$shop($biz,'pack',$id);
            $shop($biz,'ship',$id+['tracking'=>'TEST-INPOST-0001']);
        }
        $r=$shop($cust,'receive',$id);
        verify34($r['seller_minor']+$r['fee_minor']===$item['amount_minor']&&$r['fee_minor']===(int)round($item['amount_minor']*0.08),'Podział środków.');
        $rated=$shop($cust,'rate',$id+['stars'=>5]);
        verify34($rated['status']==='rated'&&strlen($rated['receipt'])===64,'Odbiór i ocena.');
    }
    verify34(count($shop($biz,'list')['orders'])===3&&!$shop($other,'list')['orders'],'Widok sprzedawcy i klienta.');
    putenv('SW_SITE=application');
}
$admin=actor34('admin');
foreach(['wdrozenia','application','szybkawycena'] as $site){
    putenv('SW_SITE='.$site);
    $core=fn($op,$body=[],$method='POST')=>Studio::route($method,'/api/core/'.$site.'/'.$op,$body,$admin);
    $app=fn($op)=>Studio::route('GET','/api/apps/'.$site.'/'.$op,[],null);
    $original=$core('config',[],'GET');
    verify34(isset($app('config')['tabs'])&&isset($app('openapi.json')['paths']),'Profil gościa i OpenAPI.');
    $change=$core('propose',['text'=>'Nazwa: Pracownia Łódź; kolor #154497']);
    verify34($change['draft']['color']==='#154497'&&$change['draft']['name']==='Pracownia Łódź','Zmiana NL.');
    $update=['draft'=>$change['draft'],'revision'=>1];
    $invalid=$update;$invalid['draft']['roles']['guest'][]='core.admin';
    refuse34(422,fn()=>$core('config',$invalid,'PUT'));
    $invalid=$update;$invalid['draft']['steps'][0]['requires'][]=$original['steps'][0]['id'];
    refuse34(422,fn()=>$core('config',$invalid,'PUT'));
    verify34($core('config',$update,'PUT')['revision']===2&&$app('config')['color']==='#154497','Publikacja DSL.');
    refuse34(409,fn()=>$core('config',$update,'PUT'));
    $new=$core('rollback',['revision'=>2,'target'=>1]);
    verify34($new['name']===$original['name']&&$new['revision']===3,'Powrót do poprzedniego profilu.');
    echo "PASS DSL $site · NL, cykl, eskalacja, OpenAPI, konflikt, rollback\n";
}
putenv('SW_SITE=application');$i=0;
foreach(Studio::PROFILES as $plan=>$slug){
    $i++;$biz=actor34('business',$i);$customer=actor34('customer',$i);$other=actor34('business',$i%3+1);
    $control=fn($actor,$key,$cmd,$rev=1,$body=[])=>Studio::route('POST','/api/p1/releases/'.$key.'/control',['action'=>$cmd,'revision'=>$rev]+$body,$actor);
    $row=StudioRelease::live($slug);$files=StudioPackages::nativeFiles($slug);
    $result=$control($admin,$slug,'native',1,['version'=>'34.0.0']);
    verify34(count($result['manifest']['files'])===9&&count($files)===9,'Pliki natywne.');
    $export=StudioPackages::export($row,'project',true);
    [$p,$s,$packed]=SvgDoc::unpack(SvgDoc::verify($export));
    foreach($files as $name=>$file)verify34($packed[$name]===$file,'Niezgodność instalatora '.$name);
    unset($packed,$files,$export);
    refuse34(404,fn()=>StudioRelease::inspect($other,$slug));
    refuse34(403,fn()=>$control($biz,$slug,'archive'));
    $invite=$control($biz,$slug,'transfer',1,['receiver'=>$other['sub']]);
    refuse34(403,fn()=>$control($other,$slug,'accept',1,['token'=>$invite['token']]));
    $colleague=array_replace($other,['org_id'=>$biz['org_id']]);
    $control($colleague,$slug,'accept',1,['token'=>$invite['token']]);
    verify34(StudioRelease::live($slug)['seller']===$colleague['sub'],'Przekazanie sprzedawcy.');
    $control($biz,$slug,'revoke');
    trade34($slug,$plan,$customer,$biz);
    verify34(Studio::completedCount($customer)===2,'Limit po dostawie.');
    $id=buy34($biz,$plan);$key='wl-'.$slug;
    $body=['slug'=>$key,'revision'=>0,'name'=>'Marka '.$i,'color'=>'#118850','plan'=>$plan,'offer_id'=>$id];
    $post=fn($request,$active)=>Studio::route('POST',$active?'/api/studio/projects':'/api/p1/releases',$request,$admin);
    refuse34(409,fn()=>$post($body,true));
    $approval=$post($body,false);
    refuse34(409,fn()=>$post(array_replace($body,['name'=>'Zmieniona marka']),true));
    $published=$post($body,true);
    verify34($approval['signature']===$published['signature']&&$published===$post($body,true),'Podpis potwierdzenia i powtórzenie.');
    $live=StudioRelease::live($key);
    verify34(str_contains(StudioPackages::web($live,'app.js'),"c.origin+'/shop/'+c.slug")&&str_contains(StudioPackages::web($live,'app.js'),"'/api/p1/shops/'+c.slug"),'Powiązanie katalogu z aplikacją.');
    $zip=StudioPackages::pwa($live);verify34(hash('sha256',$zip)===$approval['manifest']['files']['pwa'],'Suma PWA.');
    [$profile,,$packed]=SvgDoc::unpack(SvgDoc::verify(StudioPackages::export($live,'project',false)));
    verify34($packed[$key.'-pwa.zip']===$zip&&$profile['title']===$body['name'],'Pakiet własnej marki.');
    [,,$portable]=SvgDoc::unpack(SvgDoc::verify($packed[$key.'.svgdoc.svg']));
    verify34(str_contains($portable['offline.html'],'window.WL25_OFFLINE=true;')&&
        str_contains($portable['offline.html'],$body['name'])&&!str_contains($portable['offline.html'],'src="app.js"'),'Aplikacja offline z własną marką.');
    unset($packed,$zip,$portable);
    $body['revision']=1;$body['name'].=' druga';
    $post($body,false);$control($admin,$key,'retry',2);
    $control($admin,$key,'rollback',2,['target'=>1]);
    verify34(StudioRelease::live($key)['name']===$live['name'],'Powrót wydania.');
    $control($admin,$key,'archive',3);refuse34(404,fn()=>StudioRelease::live($key));$control($admin,$key,'restore',3);
    refuse34(422,fn()=>$control($admin,$key,'domain_challenge',3,['domain'=>'application.pl']));
    $domain=['domain'=>'sklep-'.$plan.'.example'];
    $control($admin,$key,'domain_challenge',3,$domain);
    refuse34(503,fn()=>$control($admin,$key,'domain_verify',3,$domain));
    trade34($key,$plan,$customer,$biz);
    verify34(Studio::completedCount($customer)===4&&count(StudioRelease::dashboard($biz)['projects'])===2,'Licznik i zakres właściciela.');
    putenv('SW_SITE=wdrozenia');
    Sales::route('POST','/api/p0/offers/'.$id.'/refund',[],$admin);
    putenv('SW_SITE=application');
    refuse34(404,fn()=>StudioRelease::live($key));
    echo "PASS $slug · podpisane instalatory, SVGDoc, PWA, sklep, płatność, przekazanie, cofnięcie, własna marka, 2 × 3 produkty, 4 odbiory, 2 zwroty, blokada po zwrocie B2B\n";
}
echo "PASS STUDIO · 3 portale, 3 pilotaże, 3 wdrożenia płatne, 18 koszyków w symulacji.\n";

