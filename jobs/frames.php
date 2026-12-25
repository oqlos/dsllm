<?php
declare(strict_types=1);
// Interaction Form adapter -> HTTP API -> Queue36 -> PHP worker, with the mock model and no paid call.
if(PHP_SAPI!=='cli'||getenv('OQLLM_MODE')!=='mock'||!getenv('SW_DATA')||
    !is_file(getenv('SW_DATA').'/.jobs36-test'))exit(2);
require __DIR__.'/e2e.php';
$adapter=<<<'PY'
import json, pathlib, sys
sys.path.insert(0, sys.argv[1])
from dsllm.interaction_form_adapter import adapt_interaction_form_to_queue36 as adapt, queue36_request
image, out = pathlib.Path(sys.argv[2]).read_bytes(), []
for count in range(2, 7):
    frame = {"image": "form/frame.jpg", "reference_mm": 400, "consent": True, "size_bytes": len(image)}
    form = adapt(pinned_revision="40f611d", customer_id="customer3", frames=[frame] * count,
                 geometry={"width_mm": 400, "height_mm": 250}, reserved_usd_micros=25000 * count)
    out.append({"missing": form["missing_dimensions"], "body": queue36_request(form, [image] * count, 4)})
print(json.dumps(out))
PY;
$file=DATA_ROOT.'/frame.jpg';
file_put_contents($file,base64_decode(substr($jpeg,strlen('data:image/jpeg;base64,'))));
$child=proc_open(['python3','-B','-c',$adapter,__DIR__.'/../core',$file],[['pipe','r'],['pipe','w'],STDERR],$pipes);
fclose($pipes[0]);$text=stream_get_contents($pipes[1]);fclose($pipes[1]);
must34(proc_close($child)===0,'Adapter Interaction Form');
$key='oqllm36/mock/'.$slug.'/'.gmdate('Y-m-d');
$spent=static fn()=>array_map(static fn($name)=>store_read($key)[$name]??0,['micro_usd','attempts']);
foreach(json_decode($text,true,8,JSON_THROW_ON_ERROR) as $form){
    $request=$form['body'];$count=count($request['frames']);
    must34($form['missing']===['thickness_mm','depth_mm'],'Brakujące wymiary');
    $before=$spent();
    $url=job36($w,$path,$request);
    $held=$spent();
    must34($held[0]-$before[0]===25000*$count,'Rezerwacja '.$count);
    must34($w->api($path,$request)['id']===basename($url)&&$spent()===$held,'Powtórzenie w kolejce');
    for($i=1;$i<$count;$i++)tick36('running');
    tick36('done');
    $done=$spent();
    $job=$w->api($path,$request);
    must34($job['id']===basename($url)&&$job['status']==='done'&&$spent()===$done,'Powtórzenie po zakończeniu');
    must34(array_column($job['result']['frames'],'index')===range(0,$count-1)&&$job['result']['production_approved']===false,'Komplet kadrów');
    foreach($job['result']['frames'] as $frame)Geometry36::build($frame['dsl']);
    tick36('idle');
    $w->api($path,array_replace($request,['duration'=>5]),409);
}
$w->api($path,array_replace($request,['request_key'=>'x']),422);
// The key belongs to one customer in one shop.
$foreign=Queue36::route('POST','jobs',$request,$slug,'another-customer');
must34($foreign['id']!==$job['id']&&$foreign['status']==='queued','Klucz innego klienta');
Queue36::route('POST','jobs/'.$foreign['id'].'/cancel',[],$slug,'another-customer');
// A draft without a dimension is refused, never completed with a default.
$draft=$job['result']['frames'][0]['dsl'];unset($draft['thickness']);
try{Geometry36::build($draft);$refused=false;}catch(Throwable){$refused=true;}
must34($refused,'Brak grubości');
echo "PASS Interaction Form 2-6 frames, Geometry DSL, explicit missing dimensions, repeated request charged once\n";
