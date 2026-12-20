<?php
declare(strict_types=1);
// No use of production state. Every run gets a private data root.
if (PHP_SAPI!=='cli') exit(1);
$privateDir=rtrim(sys_get_temp_dir(),'/').'/legacy34-'.bin2hex(random_bytes(12));
if (!mkdir($privateDir,0700)) throw new RuntimeException('Nie można utworzyć folderu testu.');
putenv('SW_DATA='.$privateDir);
putenv('SW_SITE=szybkawycena');
putenv('SW_PROFILE=demo');
require_once __DIR__.'/../src/Core.php';

function verifyLegacy(bool $ok):void {
    if (!$ok) throw new RuntimeException('Warunek testu niespełniony w wierszu '.debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS,1)[0]['line']);
}
function rejectLegacy(int $status,callable $fn):void {
    try {$fn();} catch (ApiError $e) { verifyLegacy($e->status===$status); return; }
    throw new RuntimeException('Brak odmowy '.$status);
}

try {
    $owners=['kuchnie-poznan'=>'1234563218','cnc-lodz'=>'1234567819','serwis-gdansk'=>'1234567825'];
    $user=['role'=>'customer','sub'=>'sample','tenant'=>'demo','email'=>'client@example.invalid'];
    $get=static fn(string $op,?array $actor=null)=>Legacy::route('GET','/api/v1/'.$op,[],$actor);
    $submit=static fn(array $b,?array $a=null)=>Legacy::route('POST','/api/v1/stats/events',$b,$a);
    $event=static fn(string $e)=>['consent'=>true,'revision'=>1,'event'=>$e];
    $estimate=static fn(array $data)=>Legacy::route('POST','/api/v1/estimate',$data,null);
    // Frozen results of app22.engine.quote with default sample warehouses, no pricing overrides.
    // For each material, collect the responses at default, minimum and maximum parameter values.
    // Each line is a compact JSON response or its rejected HTTP status followed by LF.
    $expected=[
        'auto'=>'6225ab22cd2f66394676ea80768dc134d0fac920c68fd75318a6f13ef508bd59',
        'cabinet'=>'bbbec7afcb29455328f6af1749a15f29e6d50e385c3b50044d87bfa2622e782a',
        'cnc'=>'b9accb755fe92ad7ed8d9d9a2b4fdc9b39baffa2f917714c7acab85a7c19bad3',
        'laser'=>'eff80f3b47b2d402c7d4616e3bf840404825bd29e3d679c924d6b9ea37c73ab8',
        'pallet'=>'46d9a9c13e270e04ab6e6c37fb6612d8f11865534a9033142cd3e04dd67e1620',
        'panel'=>'a64d99614f4a9d636c64dbeb8efec5d494439b108164ca1bef2449fa394dc6bc',
        'tyres'=>'cb2082e32ab179e56f1aa634de520ccb6945ff70f1be716315f028925de9cf18',
        'washer'=>'9782155255938fdd44e1a83fb5ba1352acea5ea29f5d3119c6c4c714800e9d54',
    ];
    $cases=0;$denied=0;
    $_GET=[];
    $_SERVER['CONTENT_TYPE']='application/json; charset=utf-8';
    $_SERVER['HTTP_ORIGIN']=origin();
    $_SERVER['HTTP_X_TENANT']='cnc-lodz';
    unset($_SERVER['HTTP_X_SW21']);
    rejectLegacy(403,fn()=>$get('experience'));
    $_SERVER['HTTP_X_SW21']='1';
    $_SERVER['HTTP_X_TENANT']='missing';
    rejectLegacy(404,fn()=>$get('experience'));
    foreach ($owners as $slug=>$org) {
        $_SERVER['HTTP_X_TENANT']=$slug;
        $business=['role'=>'business','sub'=>'owner-'.$slug,'tenant'=>'demo','org_id'=>$org,'email'=>'vendor@example.invalid'];
        $profile=$get('experience');
        verifyLegacy($profile['revision']===1 && $profile['visible_ids']===array_column($get('templates')['items'],'id'));
        $default=['template_id'=>$profile['visible_ids'][0]];
        $quote=$estimate($default);
        verifyLegacy($quote['demo']===true && count($quote['offers'])===3 &&
            array_sum(array_column($quote['lines'],'amount_minor'))===$quote['offers'][0]['amount_minor']);
        rejectLegacy(403,fn()=>$estimate(['template_id'=>$slug==='serwis-gdansk'?'washer':'tyres']));
        rejectLegacy(422,fn()=>$estimate($default+['amount_minor'=>1]));
        rejectLegacy(422,fn()=>$estimate($default+['params'=>['qty'=>'2']]));
        rejectLegacy(422,fn()=>$estimate($default+['params'=>['qty'=>null]]));
        rejectLegacy(422,fn()=>$estimate($default+['params'=>null]));
        rejectLegacy(422,fn()=>$estimate($default+['material'=>'missing']));
        foreach ($get('templates')['items'] as $item) {
            $id=$item['id'];
            verifyLegacy(!isset($item['base_minor']) && !isset($item['materials'][0]['unit_minor']));
            if (!isset($expected[$id])) continue;
            $out='';
            foreach ($item['materials'] as $material) {
                foreach (['value','min','max'] as $bound) {
                    $params=$bound==='value'?[]:array_column($item['fields'],$bound,'key');
                    try { $value=$estimate(['template_id'=>$id,'params'=>$params,'material'=>$material['id']]); }
                    catch (ApiError $e) { $value=$e->status;$denied++; }
                    $out.=json_data($value)."\n";
                    $cases++;
                }
            }
            verifyLegacy(hash('sha256',$out)===$expected[$id]);
            unset($expected[$id]);
        }
        verifyLegacy($get('health')['mocks'] && $get('customer/providers')['local']===false);
        verifyLegacy(!$get('ask/status')['model'] && !$get('speech/status')['enabled'] && $get('integration/experience')['offers']==='off');
        verifyLegacy($get('customer/session',$user)===['id'=>$user['sub'],'email'=>$user['email'],'verified'=>false]);
        verifyLegacy($get('session',$business)['slug']===$slug);
        rejectLegacy(401,fn()=>$get('customer/session'));
        rejectLegacy(403,fn()=>$get('session',$user));
        rejectLegacy(403,fn()=>$get('customer/session',$business));
        rejectLegacy(403,fn()=>$get('session',['org_id'=>'999']+$business));
        rejectLegacy(410,fn()=>Legacy::route('POST','/api/v1/customer/login',[],$user));
        rejectLegacy(410,fn()=>$get('orders',$user));
        rejectLegacy(401,fn()=>$get('stats/report'));
        rejectLegacy(403,fn()=>$get('stats/report',['tenant'=>'other']+$business));
        rejectLegacy(403,fn()=>$get('stats/report',['org_id'=>'999']+$business));
        verifyLegacy($get('stats/report',$business)['daily']===[]);
        rejectLegacy(422,fn()=>$submit($event('visit')+['email'=>'injected@example.invalid']));
        rejectLegacy(422,fn()=>$submit(['consent'=>false]+$event('visit')));
        rejectLegacy(422,fn()=>$submit($event('admin-old')));
        rejectLegacy(409,fn()=>$submit(['revision'=>2]+$event('visit')));
        rejectLegacy(403,fn()=>$submit($event('admin'),$user));
        rejectLegacy(403,fn()=>$submit($event('admin'),['org_id'=>'999']+$business));
        $_SERVER['HTTP_ORIGIN']='https://example.invalid';
        rejectLegacy(403,fn()=>$submit($event('visit')));
        $_SERVER['HTTP_ORIGIN']=origin();
        $_GET=['days'=>'91'];
        rejectLegacy(400,fn()=>$submit($event('visit')));
        rejectLegacy(422,fn()=>$get('stats/report',$business));
        $_GET=['through'=>'2025-02-29'];
        rejectLegacy(422,fn()=>$get('stats/report',$business));
        $_GET=[];
        $submit($event('quote'));
        $submit($event('visit'));
        $submit($event('edit'));
        $submit($event('quote'));
        $submit($event('quote'));
        $submit($event('publish'),$business);
        $data=$get('stats/report',$business);
        $rows=$data['daily'];
        verifyLegacy(count($rows)===1 && $rows[0]['counts']===['visit'=>1,'edit'=>1,'quote'=>1,'publish'=>1]);
        verifyLegacy($data['variants'][0]['percent_of_visits']['quote']==100);
        $contents=file_get_contents(state_path('legacy/demo/'.$slug.'/stats'));
        verifyLegacy(!str_contains($contents,'owner-'.$slug) && !str_contains($contents,'example.invalid'));
        echo "PASS $slug profiles, sessions, opt-in and reporting, tenant isolation\n";
    }
    verifyLegacy(!$expected && $cases===72 && $denied===14);
    echo "PASS 72 v22 quote parity cases across 8 templates, including 14 rejected combinations\n";
    putenv('SW_SITE=application');
    verifyLegacy($get('health')===null);
} finally {
    $files=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($privateDir,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($files as $item) {
        if ($item->isDir()&&!$item->isLink()) rmdir($item->getPathname());
        else unlink($item->getPathname());
    }
    rmdir($privateDir);
}
