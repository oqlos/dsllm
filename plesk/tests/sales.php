<?php
declare(strict_types=1);
/** CLI-only sandbox. Reusing the same test volume exercises restart and retrieval. */
if (PHP_SAPI!=='cli') exit(1);
if (!getenv('SW_DATA') || file_exists(getenv('SW_DATA').'/production')) {
    fwrite(STDERR,"Ustaw osobny SW_DATA do testów.\n");
    exit(2);
}
putenv('SW_SITE=wdrozenia');
putenv('SW_ACCOUNTING=simulation');
require_once __DIR__.'/../src/Core.php';
if (getenv('SW_PROFILE')==='external') exit(2);
set_error_handler(static function($n,$msg,$file,$line){throw new ErrorException($msg,0,$n,$file,$line);});
function scheck(bool $v,string $why): void {if (!$v) throw new RuntimeException($why);}
function callSale(?array $a,string $path,?array $body=null,int $expected=200,?string $key=null): array {
    $method=$body===null?'GET':'POST';
    $path=str_starts_with($path,'/')?$path:'/api/p0/'.$path;
    unset($_SERVER['HTTP_IDEMPOTENCY_KEY']);
    if ($key!==null) $_SERVER['HTTP_IDEMPOTENCY_KEY']=$key;
    try {
        $r=Sales::route($method,$path,$body??[],$a);
        scheck(is_array($r) && $expected===200,"Nieoczekiwany sukces lub brak odpowiedzi $method $path, oczekiwano $expected");
        return $r;
    } catch (ApiError $e) {
        if ($e->status!==$expected) throw new RuntimeException("$method $path oczekiwano $expected, zwrócono ".$e->status.' '.$e->getMessage(),0,$e);
        return [];
    }
}
function sactor(string $role,int $i=1): array {
    $sub=$role.($i===1?'':(string)$i);
    $id=($role==='business'?['1234563218','1234567819','1234567825']:['1234563001','1234563002','1234563003'])[$i-1];
    return ['sub'=>'p0-'.$sub,'email'=>$sub.'@example.test','role'=>$role,'tenant'=>'sales-test',
        'org_id'=>$id,'representative'=>$role==='business','reviewer'=>false,'step_up_at'=>time()];
}
$admin=sactor('admin');
$reviewer=array_replace($admin,['reviewer'=>true]);
$noStep=fn($a)=>array_replace($a,['step_up_at'=>0]);
$rows=[
    ['kitchen','stripe',246000,60000],
    ['cnc','payu',369000,90000],
    ['service','p24',123000,30000]
];
$tenant=$admin['tenant'];
$state=DATA_ROOT.'/sales/'.hash('sha256',$tenant).'/ledger.svgdoc.svg';
if (($argv[1] ?? '')==='recheck') {
    $dashboard=callSale($admin,'dashboard');
    scheck(count(Sales::paid($admin))===2,'brak opłaconych zamówień');
    scheck(array_column($dashboard['commissions'],'status')===['clawback','settled','settled'],'rozliczenia');
    $raw=file_get_contents($state);
    SvgDoc::verify($raw);
    scheck(str_contains($raw,'SDC1.') && !str_contains($raw,'@example.test'),'dane niezaszyfrowane');
    echo "PASS SALES restart · 3 firmy, 3 prowizje, 1 zwrot z korektą, 2 aktywne wdrożenia, podpisany SDC1.\n";
    exit;
}
if (($argv[1] ?? '')==='document') {
    $kind=$argv[2]??'pdf';
    $a=sactor('business');
    $offer=callSale($a,'dashboard')['offers'][0];
    $url=$kind==='pdf'?'contracts/'.$offer['id'].'/sign.pdf':'invoices/'.$offer['id'].'/upo';
    $_GET['svgdoc']='1';
    ob_start();
    register_shutdown_function(static function() use ($offer,$kind){
        $out=ob_get_clean();
        [$p,$s,$f]=SvgDoc::unpack(SvgDoc::verify($out));
        $original=$kind==='pdf'?'Umowa.pdf':'UPO.xml';
        scheck($s['fields'][1]===hash('sha256',$f[$original]),'suma załącznika');
        if ($kind==='pdf') {
            scheck(str_starts_with($f[$original],'%PDF-1.4') && hash('sha256',$f['Umowa.txt'])===$offer['contract']['sha256'],'umowa PDF');
        } else {
            scheck($offer['invoice']['ksef']['upo_sha256']===$s['fields'][1],'UPO');
        }
        echo "PASS SALES SVGDoc $original · integralność podpisu i załącznika\n";
    });
    Sales::route('GET','/api/p0/'.$url,[],$a);
    exit(1);
}
if (file_exists($state)) throw new RuntimeException('Użyj pustego SW_DATA lub uruchom recheck.');
$guest=callSale(null,'dashboard');
scheck(count($guest['plans'])===3 && !isset($guest['plans'][0]['cost_minor']),'publiczny katalog');
$path='/api/p1/providers';
$current=callSale($admin,$path);
$proposal=callSale($admin,$path.'/preview',['text'=>'Dla CNC wybierz Przelewy24']);
scheck($proposal['dsl']['plans']['cnc']==='p24','NL');
$again=callSale($admin,$path.'/preview',['dsl'=>json_data($proposal['dsl'])]);
scheck($again['dsl']===$proposal['dsl'],'DSL');
callSale($admin,$path.'/preview',['text'=>'PayU albo Stripe dla CNC'],422);
callSale($admin,$path.'/preview',['dsl'=>$proposal['dsl']+['secret'=>'zabronione']],422);
$change=['revision'=>1,'dsl'=>$proposal['dsl']];
callSale($reviewer,$path.'/publish',$change,403);
callSale($noStep($admin),$path.'/publish',$change,403);
callSale($admin,$path.'/publish',$change);
callSale($admin,$path.'/publish',$change,409);
$after=callSale($admin,$path.'/rollback',['revision'=>2,'target'=>1]);
scheck($after['dsl']===$current['dsl'] && $after['revision']===3,'rollback');
echo "PASS SALES DSL · NL, podgląd, niedozwolone pola, role, konflikt, publikacja, rollback\n";
foreach ($rows as $j=>[$plan,$provider,$price,$fee]) {
    $i=$j+1;
    $partner=sactor('partner',$i);
    $biz=sactor('business',$i);
    $other=sactor('business',$i%3+1);
    $visitor=array_replace($biz,['role'=>'guest','sub'=>'']);
    $alien=array_replace($biz,['tenant'=>'sales-other']);
    callSale($partner,$path,null,403);
    $terms=callSale($partner,'partnership');
    $sign=['sha256'=>$terms['sha256'],'accepted'=>true];
    callSale($noStep($partner),'partnership',$sign,403);
    callSale($partner,'partnership',$sign);
    $campaign=['plan'=>$plan,'campaign'=>'Sprzedaż '.$plan,'channel'=>'direct'];
    $ref=callSale($partner,'links',$campaign,200,'links-testing-34');
    scheck($ref===callSale($partner,'links',$campaign,200,'links-testing-34'),'powtórka linku');
    $code=$ref['code'];
    $visit=['code'=>$code,'session'=>'test-visit-'.$plan];
    foreach (['click','visit','interaction'] as $name) {
        $evt=$visit+['event'=>$name];
        scheck(!callSale($visitor,'events',$evt+['consent'=>false])['recorded'],'brak zgody');
        scheck(callSale($visitor,'events',$evt+['consent'=>true])['recorded'],'metryka');
        scheck(!callSale($visitor,'events',$evt+['consent'=>true])['recorded'],'powtórka');
    }
    $buyer=['plan'=>$plan,'buyer'=>['name'=>'Firma '.$i,'email'=>$biz['email'],'address'=>'Warszawa 1','nip'=>$biz['org_id']],'code'=>$code];
    $dup=$buyer;
    $dup['buyer']['email']=$partner['email'];
    callSale($biz,'offers',$dup,403);
    callSale($biz,'offers',$buyer+['amount_minor'=>1],422);
    $offer=callSale($biz,'offers',$buyer,200,'offer-testing-34');
    scheck($offer===callSale($biz,'offers',$buyer,200,'offer-testing-34'),'duplikat oferty');
    scheck($offer['provider']===$provider && $offer['amount_minor']===$price,'cena i bramka');
    $id=$offer['id'];
    $invoice='invoices/'.$id.'/';
    $cl='commissions/'.$id.'/';
    $order='offers/'.$id.'/';
    $contract='contracts/'.$id.'/';
    callSale($other,$contract.'print',null,404);
    callSale($alien,$contract.'print',null,404);
    callSale($biz,$invoice.'checkout',[],409);
    callSale($biz,$order.'accept',['version'=>0],409);
    callSale(array_replace($biz,['representative'=>false]),$order.'accept',['version'=>1],403);
    $doc=callSale($biz,$order.'accept',['version'=>1]);
    callSale($partner,$contract.'print',null,403);
    callSale($noStep($biz),'confirm-signature',['id'=>$id],403);
    $proof=callSale($biz,'confirm-signature',['id'=>$id,'pdf'=>$i===1]);
    scheck($proof['sha256']===$doc['sha256'],'podpisana wersja');
    callSale($biz,$contract.'sign',array_replace($proof,['sha256'=>str_repeat('f',64)]),403);
    if ($i===1) callSale($biz,$contract.'sign',array_replace($proof,['pdf_b64'=>'aGVsbG8=']),403);
    callSale($biz,$contract.'sign',$proof);
    if ($i===2) {
        putenv('SW_ACCOUNTING=manual');
        callSale($biz,$invoice.'issue',[],409);
        $draft=callSale($admin,'accounting/'.$id)['draft'];
        callSale($admin,'accounting/'.$id,['approval'=>'old','action'=>'approve'],409);
        callSale($admin,'accounting/'.$id,['approval'=>$draft['approval'],'action'=>'approve']);
    }
    $inv=callSale($biz,$invoice.'issue',[]);
    scheck($inv===callSale($biz,$invoice.'issue',[]) && $inv['ksef']['upo_verified'],'duplikat faktury');
    putenv('SW_ACCOUNTING=simulation');
    $checkout=callSale($biz,$invoice.'checkout',[]);
    $url=parse_url($checkout['url'], PHP_URL_PATH);
    scheck(str_starts_with($url,'/'.$provider.'/') && $checkout===callSale($biz,$invoice.'checkout',[]),'sesja płatności');
    callSale($other,$url,['action'=>'pay'],404);
    scheck(callSale($biz,$url,['action'=>'bad_signature'])['webhook_status']===403,'podpis płatności');
    scheck(callSale($biz,$url,['action'=>'wrong_amount'])['webhook_status']===409,'kwota');
    scheck(callSale($biz,$url,['action'=>'delay'])['status']==='pending' && !Sales::active($tenant,$id),'nieopłacony dostęp');
    scheck(!callSale($partner,'dashboard')['commissions'],'prowizja przed zapłatą');
    callSale($biz,$url,['action'=>$i===2?'settle':'pay']);
    callSale($biz,$url,['action'=>'replay']);
    scheck(Sales::active($tenant,$id) && Sales::paid($biz)[0]['id']===$id,'dostęp do opłaconego wdrożenia');
    $dash=callSale($partner,'dashboard');
    scheck($dash['stats']['earned_minor']===$fee && $dash['stats']['visits']===1 && count($dash['commissions'])===1 && count($dash['offers'])===1,'izolacja partnerów');
    scheck(!isset($dash['offers'][0]['buyer']) && !$dash['invoices'],'dane nabywcy');
    $ref=['reference'=>'SW34-'.$plan];
    callSale($admin,$cl.'settle',$ref,409);
    callSale($partner,$cl.'document',['number'=>'FV/'.$plan.'/34','issued_on'=>gmdate('Y-m-d')]);
    callSale($noStep($admin),$cl.'settle',$ref,403);
    callSale($admin,$cl.'settle',$ref);
    $claim=callSale($admin,$cl.'settle',$ref);
    scheck($claim['status']==='settled' && $claim['amount_minor']===$fee,'rozliczenie');
    $trend=fn()=>array_sum(array_column(callSale($partner,'/api/p1/trends')['days'],'visits'));
    scheck($trend()===1,'przed wycofaniem zgody');
    callSale($partner,'links/'.$code.'/disable',[]);
    callSale($visitor,'/api/p1/withdraw',$visit);
    scheck($trend()===0 && callSale($partner,'dashboard')['stats']['paid']===1,'cofnięcie zgody');
    callSale($biz,'offers',$buyer,404);
    echo "PASS SALES $plan $provider · oferta $price gr · rozliczona prowizja $fee gr · wycofanie zgody\n";
}
scheck(callSale($admin,'dashboard')['stats']['settled_minor']===180000,'łączna kwota');
callSale($admin,$order.'refund',[]);
callSale($biz,$url,['action'=>'replay']);
scheck(!Sales::active($tenant,$id) && !Sales::paid($biz),'wycofanie po zwrocie');
scheck(callSale($partner,'dashboard')['stats']['clawback_minor']===30000,'odzyskanie prowizji');
echo "PASS SALES 3/3 · prowizje 180000 gr · korekta 30000 gr · brak ponownej aktywacji\n";

// Separate tenant, a non-referral order and a change to the routing policy before payment.
$directAdmin = array_replace($admin,['tenant'=>'sales-direct']);
$direct = array_replace($biz,['tenant'=>'sales-direct']);
$one = callSale($direct,'offers',['plan'=>'cnc','buyer'=>$buyer['buyer'],'code'=>null]);
$oid = $one['id'];
callSale($directAdmin,$path.'/publish',$change);
scheck(Sales::provider('sales-direct','cnc')==='p24' && Sales::provider($tenant,'cnc')==='payu','oddzielne polityki');
$priceChange = ['version'=>1,'amount_minor'=>365001,'cost_minor'=>110000];
callSale($direct,'offers/'.$oid.'/price',$priceChange,403);
$two = callSale($directAdmin,'offers/'.$oid.'/price',$priceChange);
scheck($two['version']===2 && $two['amount_minor']===365001 && $two['partner_minor']===0,'zmiana ceny');
callSale($direct,'offers/'.$oid.'/accept',['version'=>1],409);
callSale($direct,'offers/'.$oid.'/accept',['version'=>2]);
$approval = callSale($direct,'confirm-signature',['id'=>$oid,'pdf'=>true]);
callSale($direct,'contracts/'.$oid.'/sign',$approval);
callSale($direct,'invoices/'.$oid.'/issue',[]);
$checkout = callSale($direct,'invoices/'.$oid.'/checkout',[]);
scheck($checkout['provider']==='payu','bramka przypisana do zamówienia');
callSale($direct,parse_url($checkout['url'], PHP_URL_PATH),['action'=>'pay']);
scheck(empty(callSale($directAdmin,'dashboard')['commissions']) && Sales::active('sales-direct',$oid),'sprzedaż bez prowizji');
echo "PASS SALES osobna firma · zmiana ceny, zachowanie wybranej bramki, brak prowizji bez polecenia\n";
