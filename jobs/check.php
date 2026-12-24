<?php
declare(strict_types=1);
// Only the private, disposable installation created by test.sh may run these destructive fixtures.
if(PHP_SAPI!=='cli'||getenv('OQLLM_MODE')!=='mock'||!getenv('SW_DATA')||
    !is_file(getenv('SW_DATA').'/.jobs36-test'))exit(2);
require __DIR__.'/e2e.php';
$w->api($path,upload36('obj',str_repeat('X',4194305)),413);
$w->api($path,['kind'=>'cad','format'=>'stl','file'=>'file:///tmp/anything'],422);
$w->api($path,$body+['model'=>'injected'],422);
$short=upload36('obj',"v 0 0 0\nv 2 0 0\nv 2 3 0\nv 0 3 0\nv 15 0 0\nf -5 -4 -3 -2");
$wait=[];
for($i=0;$i<4;$i++)$wait[]=job36($w,$path,$short);
$w->api($path,$short,429);
foreach($wait as $url){
    must34($w->api($url.'/cancel',[])['status']==='cancelled','Anulowanie');
    $w->api($url.'/cancel',[]);
}
tick36('idle');
$url=job36($w,$path,$body);
$cad=job36($w,$path,$short);
tick36('running');
tick36('done');
$mesh=$w->api($cad)['result'];
must34($mesh['triangles']===2&&$mesh['aabb']['size_mm']===[2,3,0],'Ujemne indeksy OBJ i nieużywany wierzchołek');
must34($w->api($url.'/cancel',[])['status']==='cancelled','Anulowanie pomiędzy kadrami');
tick36('idle');
must34($w->api($url)['result']===null,'Brak wznowienia po anulowaniu');
$ascii="solid abc\nfacet normal 0 0 1\nouter loop\nvertex -2 0 0\nvertex 3 0 0\nvertex 0 1 4\nendloop\nendfacet\nendsolid abc\n";
$url=job36($w,$path,upload36('stl',$ascii));
tick36('done');
must34($w->api($url)['result']['aabb']['size_mm']===[5,1,4],'ASCII STL');
foreach([upload36('obj',"v 0 0 0\nf 1 2 3"),upload36('obj',"v 1e500 2 3\nf 1 1 1"),
        upload36('stl',substr($ascii,0,-13)),upload36('stl',str_repeat('x',80).pack('V',2).str_repeat("\0",50))] as $bad){
    $url=job36($w,$path,$bad);
    tick36('failed');
    must34($w->api($url)['error']==='invalid_mesh','Odrzuć uszkodzony plik');
}
echo "PASS ACL per owner and deployment, pending limit, cancellation, round-robin, invalid meshes, ASCII STL, negative OBJ\n";
$url=job36($w,$path,$body);
$policy=json_decode(file_get_contents(APP_ROOT.'/resources/oqllm36.json'),true);
$policy['routes']['vision']['request_cap_usd']=0.2;
$policyFile=DATA_ROOT.'/test-policy.json';
file_put_contents($policyFile,json_data($policy));
putenv('OQLLM_POLICY_FILE='.$policyFile);
tick36('failed');
must34($w->api($url)['error']==='policy_changed','Stop przed podwyżką limitu');
try{
    Queue36::route('POST','jobs',$body,$slug,'test');
    throw new RuntimeException('Przekroczony koszt');
}catch(ApiError $e){must34($e->status===422&&str_contains($e->getMessage(),'kosztu'),'Koszt zadania');}
putenv('OQLLM_POLICY_FILE');
unlink($policyFile);
$url=job36($w,$path,$body);
$id=basename($url);
$inputs=glob(DATA_ROOT.'/p2queue/input-*.svgdoc.svg');
must34(count($inputs)===1,'Retencja wejść');
foreach([$inputs[0],state_path('p2queue/index')] as $file){
    $svg=file_get_contents($file);
    must34(str_contains($svg,'<svg')&&!str_contains($svg,substr($jpeg,50,80))&&!str_contains($svg,'"status":"queued"'),'Zapieczętowany SVGDoc');
}
store_update('p2queue/index',static function(array &$jobs)use($id){
    $jobs[$id]['lease']='interrupted';$jobs[$id]['deadline']=time()-1;
});
tick36('idle');
must34($w->api($url)['error']==='worker_timeout','Nie ponawiaj przerwanej operacji');
$url=job36($w,$path,$body);$id=basename($url);
store_update('p2queue/index',static function(array &$jobs)use($id){$jobs[$id]['expires']=time()-1;});
$w->api($url,null,404);
tick36('idle');
must34(!isset(store_read('p2queue/index')[$id])&&glob(DATA_ROOT.'/p2queue/input-*')===[],'Usuwanie plików i wyników po upływie TTL');
echo "PASS ceiling changed, cost rejected, worker timeout, sealed SVGDoc, immediate input purge, TTL\n";
// Real concurrent processes. Hold the provider response and let another worker try to claim the step.
$url=job36($w,$path,$body);
putenv('OQLLM_TEST_FAULT=pause');
$child=proc_open([PHP_BINARY,APP_ROOT.'/bin/worker36.php','--once'],[['pipe','r'],['pipe','w'],['pipe','w']],$pipes);
fclose($pipes[0]);putenv('OQLLM_TEST_FAULT');
$marker=DATA_ROOT.'/.pause';
for($i=0;$i<400&&!is_file($marker);$i++){usleep(10000);clearstatcache(true,$marker);}
must34(is_file($marker),'Bariera testu równoległego');
tick36('idle');
must34($w->api($url.'/cancel',[])['status']==='cancelled','Odwołanie w trakcie analizy');
unlink($marker);
$response=stream_get_contents($pipes[1]);fclose($pipes[1]);fclose($pipes[2]);
must34(proc_close($child)===0&&json_decode($response,true)['status']==='cancelled','Bez przywrócenia zakończonego zadania');
$after=$w->api($url);
must34($after['status']==='cancelled'&&$after['progress']===0&&$after['result']===null,'Porzucona odpowiedź');
tick36('idle');
echo "PASS two CLI workers, exclusive step lease, cancellation during OQLLM HTTP call, late result rejected\n";
require __DIR__.'/budget.php';
