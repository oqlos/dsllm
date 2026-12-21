<?php
declare(strict_types=1);
// Only started by check.sh in a temporary volume.
if(PHP_SAPI!=='cli'||getenv('OQLLM_MODE')!=='mock'||!getenv('SW_DATA')||!getenv('OQLLM_MOCK_BASE')
    ||!is_file(dirname(getenv('SW_DATA')).'/.disposable-gateway'))exit(2);
require (getenv('DSLLM_PLESK')?:__DIR__.'/../plesk').'/src/Core.php';
if(($argv[1]??null)==='--worker'){
    $result=Oqllm36::run('locked','text',['prompt'=>'płyta']);
    echo $result['ok']?'accepted':$result['error'];
    exit;
}
$passed=0;
function check36(bool $ok,string $label):void{
    global $passed;
    if(!$ok){fwrite(STDERR,"FAIL $label\n");exit(1);}
    echo "PASS $label\n";$passed++;
}
function config36(array $policy):void{
    $file=dirname(DATA_ROOT).'/policy.json';
    file_put_contents($file,json_data($policy));chmod($file,0600);
    putenv('OQLLM_POLICY_FILE='.$file);
    clearstatcache();
}
function run36(string $tenant,string $task='text',string $fault=''):array{
    global $input;
    putenv('OQLLM_TEST_FAULT='.$fault);
    return Pilot36::parse($tenant,$task,$input[$task]+['consent'=>true]);
}
$p=json_decode(file_get_contents(APP_ROOT.'/resources/oqllm36.json'),true,20,JSON_THROW_ON_ERROR);
$png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
$input=['vision'=>['reference_mm'=>400,'image'=>$png],
    'text'=>['text'=>'Podaj cenę płyty ze sklejki.'],'tts'=>['text'=>'Pokaż wycenę płyty']];
$plan=Oqllm36::plan('dry','vision',Pilot36::request('vision',$input['vision']));
check36($plan['ok']&&$plan['dry_run']&&$plan['candidates'][0]['reserve_usd']>0&&!file_exists(DATA_ROOT),'dry run without storage or network');
check36(Oqllm36::status()['configured'],'mock configured');
putenv('OQLLM_MODE=off');
check36(run36('off')['error']==='disabled'&&!file_exists(DATA_ROOT),'off is fail closed');
putenv('OQLLM_MODE=live');
putenv('OQLLM_API_KEY_FILE');
putenv('OQLLM_BASE_URL=https://example.com/v1');
check36(run36('unsafe')['error']==='unsafe_endpoint','reject foreign gateway');
putenv('OQLLM_BASE_URL');
check36(run36('unsafe')['error']==='review_required','live requires private operator policy');
$q=$p;$q['operator_cap_confirmed']=true;$q['reviewed_until']=gmdate('Y-m-d',time()+86400);config36($q);
check36(run36('unsafe')['error']==='key_unavailable','no credentials means no provider call');
$dry=Oqllm36::plan('live','text',['prompt'=>'płyta']);
check36($dry['ok']&&$dry['candidates'][0]['skip']==='no_confirmed_price','operator cap required per model');
$q['models']['oqlos/system-one-router']=['enabled'=>true,'unit'=>'fixed','fixed_usd'=>0.001,'hard_cap_usd'=>0.002,'upstream_bounded'=>true];
$q['routes']['text']['order']=['oqlos/system-one-router'];config36($q);
$dry=Oqllm36::plan('live','text',['prompt'=>'płyta']);
check36($dry['candidates'][0]['reserve_usd']===0.002&&$dry['candidates'][0]['skip']===null,'approved fixed-price alias dry run');
putenv('OQLLM_MODE=mock');
check36(run36('alias','text','only-alias')['model']==='oqlos/system-one-router','explicit operator alias using mock');
$q['routes']['text']['order']=['poa/v1'];config36($q);
check36(run36('poa')['error']==='policy','no POA dispatch');
putenv('OQLLM_POLICY_FILE');
$base=getenv('OQLLM_MOCK_BASE');putenv('OQLLM_MOCK_BASE=http://example.com:18636/api/v1');
check36(run36('unsafe')['error']==='unsafe_endpoint','mock stays local');
putenv('OQLLM_MOCK_BASE='.$base);
check36(run36('../outside')['error']==='invalid_tenant','reject path traversal in tenant');
check36(Oqllm36::run('bad','vision',['prompt'=>'test','image'=>'https://example.com/a.png'])['error']==='invalid_media','no remote image URLs');
check36(Oqllm36::run('bad','stt',['audio'=>'data:audio/wav;base64,YQ=='])['error']==='invalid_wav','check audio structure and duration');
foreach(['oqllm','openrouter_compatible'] as $protocol){
    $q=$p;$q['protocol']=$protocol;config36($q);
    $r=run36('demo','text');
    check36($r['ok']&&$r['data']['intent']==='quote'&&$r['charged_usd']===null,"$protocol text JSON");
    $r=run36('demo','vision');
    check36($r['ok']&&$r['data']['width']==400&&count($r['data']['holes'])===1,"$protocol vision geometry validator");
    $r=run36('demo','tts');
    check36($r['ok']&&str_starts_with($r['data']['audio'],'data:audio/wav;base64,'),"$protocol TTS WAV test tone");
    $input['stt']=$r['data'];
    $r=run36('demo','stt');
    check36($r['ok']&&$r['data']['text']==='Pokaż wycenę płyty',"$protocol STT Polish fixture");
}
$q=$p;
foreach(['stt'=>'mesh/pl-stt','tts'=>'mesh/pl-gosia'] as $task=>$id){
    $q['models'][$id]=['enabled'=>true,'unit'=>'fixed','fixed_usd'=>0.001];
    $q['routes'][$task]['order']=[$id];config36($q);
    check36(run36('local-'.$task,$task,'voice-caps')['model']===$id,"voice capabilities authorize $task");
}
$q['routes']['stt']['order']=['mesh/pl-gosia'];config36($q);
check36(run36('local-roles','stt','voice-caps')['error']==='unavailable','mismatched voice role blocked');
$q=$p;$q['routes']['text']['timeout_ms']=260;config36($q);
foreach(['429'=>'http_429','503'=>'http_503','404'=>'http_404','schema'=>'schema','broken'=>'invalid_json',
    'duplicates'=>'schema','timeout'=>'timeout'] as $fault=>$status){
    $r=run36('case-'.$fault,'text',(string)$fault);
    check36($r['ok']&&count($r['attempts'])===2&&$r['attempts'][0]['status']===$status&&
        $r['attempts'][1]['model']!==$r['attempts'][0]['model']&&$r['reserved_usd']>$r['attempts'][0]['reserved_usd'],"fallback after $fault");
}
$r=run36('case-429');
check36($r['ok']&&$r['attempts'][0]['status']==='cooldown'&&!$r['attempts'][0]['sent'],'temporary model cooldown');
check36(run36('other')['attempts'][0]['status']==='ok','cooldown isolated per tenant');
foreach(['400'=>'http_400','403'=>'http_403','wrong-model'=>'model_mismatch','redirect'=>'http_302'] as $fault=>$status){
    $r=run36('error-'.$fault,'text',(string)$fault);
    check36(!$r['ok']&&$r['error']===$status&&count($r['attempts'])===1,"stop on $status");
}
foreach(['changed-price'=>'price','offline'=>'unavailable','missing'=>'unavailable'] as $fault=>$status){
    $r=run36('cost-'.$fault,'vision',$fault);
    check36($r['ok']&&$r['attempts'][0]['status']===$status&&!$r['attempts'][0]['sent']&&$r['model']===$p['routes']['vision']['order'][1],"switch before upload on $fault");
}
$r=run36('alias-missing','vision','only-alias');
check36(!$r['ok']&&$r['error']==='unavailable'&&$r['reserved_usd']==0,'no automatic alias substitution');
$r=run36('catalog','vision','catalog-denied');
check36(!$r['ok']&&$r['error']==='http_401'&&!$r['attempts'],'catalog authorization before upload');
$r=run36('all-fail','vision','all-fail');
check36(!$r['ok']&&count($r['attempts'])===3&&$r['error']==='http_503','no fabricated output on provider outage');
$q=$p;$q['models'][$q['routes']['vision']['order'][0]]['input_usd_m']=100;config36($q);
$r=run36('price','vision');
check36($r['ok']&&$r['attempts'][0]['status']==='price'&&!$r['attempts'][0]['sent'],'do not call expensive route');
$q=$p;$q['routes']['text']['request_cap_usd']=0.00025;config36($q);
$r=run36('budget','text','503');
check36(!$r['ok']&&$r['attempts'][1]['status']==='request_cap'&&!$r['attempts'][1]['sent'],'uncertain charges count toward total request cap');
$q=$p;$q['daily_usd']=0.00025;config36($q);
check36(run36('billing')['ok']&&run36('billing')['error']==='budget'&&run36('billing2')['ok'],'per-tenant daily USD budget');
$r=run36('meter','text','metered');
check36($r['charged_usd']===0.000001&&run36('meter')['ok'],'settle known cost and release remainder');
$r=run36('over','text','overrun');
check36(!$r['ok']&&$r['error']==='price_overrun'&&run36('over')['error']==='budget','block further attempts after unexpected charge');
$q=$p;$q['daily_attempts']=3;config36($q);
$children=[];
for($i=0;$i<12;$i++){
    $proc=proc_open([PHP_BINARY,__FILE__,'--worker'],[1=>['pipe','w']],$pipes);
    if(!is_resource($proc))throw new RuntimeException('worker');
    $children[]=[$proc,$pipes[1]];
}
$answers=[];
foreach($children as [$proc,$pipe]){
    $answers[]=stream_get_contents($pipe);fclose($pipe);
    if(proc_close($proc)!==0)throw new RuntimeException('worker exit');
}
$key='oqllm36/mock/locked/'.gmdate('Y-m-d');
$counts=array_count_values($answers);
check36(($counts['accepted']??0)===3&&($counts['budget']??0)===9&&store_read($key)['attempts']===3,'12 concurrent clients, only 3 authorized attempts');
check36(!str_contains(json_data(store_read($key)),'płyta')&&is_file(state_path($key)),'SVGDoc budget contains no prompts');
$q=$p;$q['routes']['text']['deadline_ms']=170;config36($q);
$r=run36('deadline','text','timeout');
check36(!$r['ok']&&in_array($r['error'],['deadline','timeout'],true)&&$r['elapsed_ms']<350,'global deadline');
echo "GATEWAY PASS $passed checks, loopback only, live calls 0\n";
