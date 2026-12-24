<?php
declare(strict_types=1);
// Included by check.php. It uses $body, $slug, $jpeg, must34() and the disposable volume of test.sh.
if(PHP_SAPI!=='cli'||getenv('OQLLM_MODE')!=='mock'||!getenv('SW_DATA')||
    !is_file(getenv('SW_DATA').'/.jobs36-test')||!isset($body,$slug,$jpeg))exit(2);

$policyFile=DATA_ROOT.'/budget-policy.json';
$today=gmdate('Y-m-d');
$ledgerKey='oqllm36/mock/'.$slug.'/'.$today;
$ledger=static fn(string $key='')=>store_read($key?:$ledgerKey)+['micro_usd'=>0,'attempts'=>0,'holds'=>[]];
/** One fixed-price model at 1000 micro-USD per frame, and an exact amount of free budget. */
$room=static function(int $micros,int $attempts=100)use($policyFile,$ledger):void {
    $p=json_decode(file_get_contents(APP_ROOT.'/resources/oqllm36.json'),true,20,JSON_THROW_ON_ERROR);
    $model=$p['routes']['vision']['order'][0];
    $p['routes']['vision']=array_replace($p['routes']['vision'],['order'=>[$model],'attempt_cap_usd'=>.001,'request_cap_usd'=>.001]);
    $p['models'][$model]=['enabled'=>true,'unit'=>'fixed','fixed_usd'=>.001];
    $p['daily_usd']=($ledger()['micro_usd']+$micros)/1e6;
    $p['daily_attempts']=$ledger()['attempts']+$attempts;
    file_put_contents($policyFile,json_data($p));chmod($policyFile,0600);clearstatcache();
    putenv('OQLLM_POLICY_FILE='.$policyFile);
};
$owner=static fn()=>'budget-'.bin2hex(random_bytes(6));
$submit=static fn(string $who)=>Queue36::route('POST','jobs',$body,$slug,$who);
$read=static fn(array $j,string $who)=>Queue36::route('GET','jobs/'.$j['id'],[],$slug,$who);
$cancel=static fn(array $j,string $who)=>Queue36::route('POST','jobs/'.$j['id'].'/cancel',[],$slug,$who);
$single=static fn()=>Pilot36::parse($slug,'vision',['image'=>$jpeg,'reference_mm'=>400,'consent'=>true]);
$refused=static function(callable $fn):void {
    try{$fn();}catch(ApiError $e){must34($e->status===429,'Kod odmowy');return;}
    throw new RuntimeException('Przyjęto zadanie bez budżetu');
};
$delta=static fn(array $before)=>[$ledger()['micro_usd']-$before['micro_usd'],$ledger()['attempts']-$before['attempts']];
$children=static function(int $count,string $code):array {
    $all=[];
    for($i=0;$i<$count;$i++){
        $child=proc_open([PHP_BINARY,'-r','require $argv[1];'.$code,APP_ROOT.'/src/Core.php'],[['pipe','r'],['pipe','w'],['pipe','w']],$pipes);
        $all[]=[$child,$pipes];
    }
    $out=[];
    foreach($all as [$child,$pipes]){
        fclose($pipes[0]);$text=stream_get_contents($pipes[1]);$errors=stream_get_contents($pipes[2]);
        fclose($pipes[1]);fclose($pipes[2]);
        must34(proc_close($child)===0,'Proces potomny '.$errors);
        $out[]=trim($text);
    }
    return $out;
};
try{
    // 1. A competing request cannot take the budget of an admitted job, with and without a receipt.
    foreach(['metered'=>2,''=>2000] as $fault=>$spent){
        $room(2000);$before=$ledger();$who=$owner();
        $j=$submit($who);
        must34($j['reserved_usd']===.002&&!isset($j['hold'])&&$delta($before)===[2000,2],'Koperta w dziennej księdze');
        putenv('OQLLM_TEST_FAULT='.$fault);
        must34(Queue36::once()['progress']===50,'Pierwszy kadr');
        if($fault===''){
            $rival=$single();
            must34(!$rival['ok']&&$rival['error']==='budget','Konkurent bez cudzej rezerwacji');
            $refused(fn()=>$submit($owner()));
        }
        must34(Queue36::once()['status']==='done','Drugi kadr z rezerwacji');
        must34(count($read($j,$who)['result']['frames'])===2&&$ledger()['holds']===[],'Komplet kadrów');
        must34($delta($before)===[$spent,2],'Rozliczenie znanych i nieznanych opłat');
        putenv('OQLLM_TEST_FAULT');
    }
    // 2. A job that cannot be funded is refused at admission and leaves nothing behind.
    foreach([[1999,100],[2000,1]] as [$micros,$attempts]){
        $room($micros,$attempts);$before=$ledger();$jobs=store_read('p2queue/index');
        $refused(fn()=>$submit($owner()));
        must34($ledger()===$before&&store_read('p2queue/index')===$jobs&&glob(DATA_ROOT.'/p2queue/input-*')===[],'Odmowa bez śladu');
    }
    // 3. Every way to end a job returns the unused part once.
    $ends=[
        'cancel'=>static function(array $j,string $who)use($cancel){$cancel($j,$who);$cancel($j,$who);},
        'expiry'=>static function(array $j){
            store_update('p2queue/index',static function(array &$all)use($j){$all[$j['id']]['expires']=time()-1;});Queue36::once();},
        'timeout'=>static function(array $j){
            store_update('p2queue/index',static function(array &$all)use($j){
                $all[$j['id']]['lease']='interrupted';$all[$j['id']]['deadline']=time()-1;});Queue36::once();},
        'failure'=>static function(){putenv('OQLLM_TEST_FAULT=wrong-model');must34(Queue36::once()['status']==='failed','Błąd modelu');putenv('OQLLM_TEST_FAULT');},
    ];
    foreach($ends as $name=>$end){
        foreach([0,1] as $done){
            $room(4000);$before=$ledger();$who=$owner();$j=$submit($who);
            $hold=store_read('p2queue/index')[$j['id']]['hold'];
            if($done)Queue36::once();
            $end($j,$who);
            // The mock sends no receipt, so each sent attempt stays charged in full.
            $sent=$done+($name==='failure'?1:0);
            must34($delta($before)===[1000*$sent,$sent]&&$ledger()['holds']===[],"Zwrot: $name $done");
            Oqllm36::release($slug,'mock',$hold);
            must34($delta($before)===[1000*$sent,$sent],"Jednokrotny zwrot: $name $done");
            if($name!=='expiry')must34($read($j,$who)['result']===null,"Bez wyniku: $name");
        }
    }
    // 4. After a budget failure the finished frames stay until the job expires.
    $room(4000);$who=$owner();$j=$submit($who);
    Queue36::once();
    store_update($ledgerKey,static function(array &$s){$s['blocked']=true;}); // As after a price overrun.
    must34(Queue36::once()['status']==='failed','Blokada budżetu');
    $job=$read($j,$who);
    must34($job['error']==='budget'&&$job['progress']===50&&count($job['result']['frames'])===1
        &&$job['result']['missing']===[1]&&$job['result']['production_approved']===false,'Zachowany gotowy kadr');
    must34(!str_contains(json_data($job),'base64')&&glob(DATA_ROOT.'/p2queue/input-*')===[],'Bez danych wejściowych');
    $refused(fn()=>$submit($owner()));
    store_update($ledgerKey,static function(array &$s){unset($s['blocked']);});
    store_update('p2queue/index',static function(array &$all)use($j){$all[$j['id']]['expires']=time()-1;});
    Queue36::once();
    must34(!isset(store_read('p2queue/index')[$j['id']]),'Usunięcie kadru po terminie');
    $who=$owner();$j=$submit($who);
    store_update($ledgerKey,static function(array &$s){$s['blocked']=true;});
    Queue36::once();
    must34($read($j,$who)['error']==='budget'&&$read($j,$who)['result']===null,'Brak kadrów to brak wyniku');
    store_update($ledgerKey,static function(array &$s){unset($s['blocked']);});
    // 5. A job admitted before midnight uses and settles the ledger of its own day.
    $room(2000);$who=$owner();$j=$submit($who);
    $past=gmdate('Y-m-d',time()-86400);$pastKey='oqllm36/mock/'.$slug.'/'.$past;
    $id=$j['id'];$moved=$ledger();
    store_update($pastKey,static function(array &$s)use($moved){$s=$moved;});
    store_update($ledgerKey,static function(array &$s){$s['micro_usd']-=2000;$s['attempts']-=2;$s['holds']=[];});
    store_update('p2queue/index',static function(array &$all)use($id,$past){$all[$id]['hold']['day']=$past;});
    $before=$ledger();
    Queue36::once();
    must34(Queue36::once()['status']==='done'&&$ledger()===$before&&$ledger($pastKey)['holds']===[]
        &&$ledger($pastKey)['micro_usd']===$moved['micro_usd'],'Granica doby');
    // 6. Two processes: only one job fits, then two workers finish two jobs without losing a unit.
    file_put_contents(DATA_ROOT.'/budget-body.json',json_data($body));
    $submitCode='try{Queue36::route("POST","jobs",json_decode(file_get_contents(DATA_ROOT."/budget-body.json"),true),"'.$slug
        .'","race-".getmypid());echo "ok";}catch(ApiError $e){echo $e->status;}';
    $room(2000);
    $results=$children(4,$submitCode);sort($results);
    must34($results===['429','429','429','ok'],'Wyścig o ostatni budżet '.json_data($results));
    $before=$ledger();$room(2000);
    must34($children(1,$submitCode)===['ok'],'Drugie zadanie');
    $work='for($i=0;$i<20;$i++){if(!Queue36::once())usleep(20000);}';
    $children(2,$work);
    must34($ledger()['holds']===[]&&$delta($before)===[2000,2]&&Queue36::once()===null,'Dwa procesy robocze');
    // 7. A job admitted by the previous release has no hold and still uses the daily limit.
    $room(4000);$before=$ledger();$who=$owner();$j=$submit($who);
    $hold=store_read('p2queue/index')[$j['id']]['hold'];
    store_update('p2queue/index',static function(array &$all)use($j){unset($all[$j['id']]['hold']);});
    Oqllm36::release($slug,'mock',$hold);
    Queue36::once();
    must34(Queue36::once()['status']==='done'&&$delta($before)===[2000,2],'Zadanie sprzed aktualizacji');
    // 8. A process killed during admission leaves no hold, input or temporary file after the next worker run.
    // The registry is replaced with a rename, so the last possible moment to die is just before it.
    $dieCode='store_update("p2queue/index",static function(array &$jobs){$id=bin2hex(random_bytes(16));'
        .'Oqllm36::hold("'.$slug.'","mock",$id,2000,2);'
        .'store_update("p2queue/input-".$id,static function(array &$p){$p=["frames"=>["x"]];});'
        .'file_put_contents(state_path("p2queue/index").".".bin2hex(random_bytes(12)).".tmp","partial");'
        .'echo "held";posix_kill(getmypid(),SIGKILL);});';
    $room(4000);$who=$owner();$j=$submit($who);$before=$ledger(); // A live job must keep its own hold.
    $child=proc_open([PHP_BINARY,'-r','require $argv[1];'.$dieCode,APP_ROOT.'/src/Core.php'],[['pipe','r'],['pipe','w'],['pipe','w']],$pipes);
    fclose($pipes[0]);$said=stream_get_contents($pipes[1]);fclose($pipes[1]);fclose($pipes[2]);proc_close($child);
    must34($said==='held'&&$delta($before)===[2000,2]&&count($ledger()['holds'])===2
        &&count(glob(DATA_ROOT.'/p2queue/*.tmp'))===1,'Awaria pozostawia osieroconą rezerwację');
    must34((static function()use($submit,$owner){try{$submit($owner());return false;}catch(ApiError $e){return $e->status===429;}})(),'Osierocona rezerwacja zajmuje budżet');
    must34(Queue36::once()['progress']===50,'Zadanie działa dalej');
    must34($delta($before)===[0,0]&&array_keys($ledger()['holds'])===[$j['id']]&&glob(DATA_ROOT.'/p2queue/*.tmp')===[]
        &&count(glob(DATA_ROOT.'/p2queue/input-*.svgdoc.svg'))===1,'Zwrot tylko osieroconej rezerwacji');
    must34(Queue36::once()['status']==='done'&&$delta($before)===[0,0]&&$ledger()['holds']===[],'Rozliczenie po awarii');
}finally{
    putenv('OQLLM_POLICY_FILE');putenv('OQLLM_TEST_FAULT');
    foreach([$policyFile,DATA_ROOT.'/budget-body.json'] as $file)if(is_file($file))unlink($file);
}
echo "PASS job budget held at admission, refusal without traces, single release, kept frames, day boundary, two processes, crash during admission\n";
