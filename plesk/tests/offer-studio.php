<?php
declare(strict_types=1);
/** Pinned offer-studio profile and its use in Sales. Mock only: a separate SW_DATA, no network. */
if (PHP_SAPI!=='cli') exit(1);
if (!getenv('SW_DATA') || file_exists(getenv('SW_DATA').'/production')) {
    fwrite(STDERR,"Ustaw osobny SW_DATA do testów.\n");
    exit(2);
}
putenv('SW_SITE=wdrozenia');
putenv('SW_ACCOUNTING=simulation');
require_once __DIR__.'/../src/Core.php';
function ok(bool $v,string $why): void {if (!$v) throw new RuntimeException($why);}
function refused(callable $f,int $status,string $why): void {
    try {$f();} catch (ApiError $e) {ok($e->status===$status,"$why: zwrócono ".$e->status);return;}
    throw new RuntimeException($why.': przyjęto');
}

$fixture=json_decode(file_get_contents(__DIR__.'/offer-studio.json'),true,8,JSON_THROW_ON_ERROR);
ok($fixture['source']===OfferStudio::SOURCE,'inne źródło profilu');
$names=['client_data_confirmed','staging_ready','capacity_confirmed'];
$base=['schema'=>'offer.studio/request/v1','offer_id'=>'offer-1','current_revision'=>'sha256:'.str_repeat('a',64),'approved_revision'=>null];
foreach ($fixture['vectors'] as [$a,$b,$c,$approved,$sha]) {
    $d=OfferStudio::decide(array_replace($base,['approved_revision'=>$approved])+['facts'=>array_combine($names,[$a,$b,$c])]);
    ok(hash('sha256',json_data($d))===$sha,'inna decyzja niż wzorzec: '.json_data($d['input']));
}
ok(count($fixture['vectors'])===81,'niepełna macierz');
$good=$base+['facts'=>array_fill_keys($names,true)];
foreach ([
    'nieznane pole'=>$good+['publish'=>true],
    'brak pola'=>array_diff_key($good,['approved_revision'=>0]),
    'nieznany fakt'=>array_replace($good,['facts'=>$good['facts']+['paid'=>true]]),
    'brak faktu'=>array_replace($good,['facts'=>['staging_ready'=>true]]),
    'fakt jako tekst'=>array_replace($good,['facts'=>array_replace($good['facts'],['staging_ready'=>'true'])]),
    'fakt jako liczba'=>array_replace($good,['facts'=>array_replace($good['facts'],['staging_ready'=>0])]),
    'pusta rewizja'=>array_replace($good,['approved_revision'=>'']),
    'zły format'=>array_replace($good,['schema'=>'offer.studio/request/v2']),
    'to nie obiekt'=>null,
] as $why=>$bad) refused(fn()=>OfferStudio::decide($bad),422,$why);
echo "PASS OFFER STUDIO 81/81 zgodnych decyzji · 9 odrzuconych żądań\n";

$actor=fn(string $role,string $org)=>['sub'=>'os-'.$role,'email'=>$role.'@example.test','role'=>$role,'tenant'=>'offer-studio',
    'org_id'=>$org,'representative'=>$role==='business','reviewer'=>false,'step_up_at'=>time()];
$admin=$actor('admin','1234563001');
$biz=$actor('business','1234563218');
$post=fn(array $a,string $path,array $body)=>Sales::route('POST','/api/p0/'.$path,$body,$a);
$state=fn()=>store_read('sales/'.hash('sha256','offer-studio').'/ledger');
$offer=$post($biz,'offers',['plan'=>'cnc','buyer'=>['name'=>'Firma testowa','nip'=>'1234563218','email'=>'biz@example.test','address'=>'Testowa 1, Łódź']]);
$path='offers/'.$offer['id'].'/';
$review=fn(?string $approved,array $facts=[])=>$post($admin,$path.'review',
    ['approved_revision'=>$approved,'facts'=>array_replace($good['facts'],$facts)]);
$before=$state();
$first=$review(null);
$old=$first['input']['current_revision'];
ok($first['offer']['status']==='READY_FOR_HUMAN_REVIEW' && $first['approval']['status']==='NOT_APPROVED','gotowa oferta');
ok($review(null,['staging_ready'=>null,'capacity_confirmed'=>false])['offer']['status']==='WAITING_INPUT','brak informacji');
ok($review(null,['capacity_confirmed'=>false])['offer']['status']==='BLOCKED','blokada');
ok($review($old)['approval']['status']==='CURRENT','ta sama rewizja');
refused(fn()=>$post($biz,$path.'review',['approved_revision'=>null,'facts'=>$good['facts']]),403,'ocena przez klienta');
refused(fn()=>$post($admin,$path.'review',['approved_revision'=>null,'facts'=>$good['facts'],'current_revision'=>$old]),422,'własna rewizja');
ok($state()===$before,'ocena zmieniła zapis sprzedaży');

$price=fn(int $version,int $amount)=>$post($admin,$path.'price',['version'=>$version,'amount_minor'=>$amount,'cost_minor'=>90000]);
$price(1,$offer['amount_minor']+100);
$changed=$review($old);
ok($changed['approval']['status']==='REAPPROVAL_REQUIRED' && $changed['input']['current_revision']!==$old,'nowa cena');
$price(2,$offer['amount_minor']);
ok($review($old)['approval']['status']==='REAPPROVAL_REQUIRED','powrót do starej ceny to nowa rewizja');
refused(fn()=>$post($biz,$path.'accept',['version'=>1]),409,'zgoda na starą wersję');
$post($biz,$path.'accept',['version'=>3]);
ok($review($review(null)['input']['current_revision'])['approval']['status']==='CURRENT','zgoda na nową rewizję');
echo "PASS OFFER STUDIO sprzedaż · ocena bez skutków, zmiana ceny wymaga nowej zgody\n";
