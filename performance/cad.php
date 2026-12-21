<?php
declare(strict_types=1);
// Only job inputs generated here. Never run on an existing production worker.
if (PHP_SAPI!=='cli' || getenv('SW_PROFILE')!=='demo' ||
    !str_starts_with(basename(getenv('SW_DATA')), 'qa36-cad-') ||
    !is_file(getenv('SW_DATA').'/.benchmark36')) exit(1);
require __DIR__.'/../plesk/src/Core.php';
function guard36(bool $ok): void {
    if (!$ok) throw new RuntimeException('Niespójna kolejka CAD');
}
$n=(int)($argv[2]??0);
guard36(in_array($n,[30,60,100],true));
$slugs=array_values(Studio::PROFILES);
guard36(count($slugs)===3);
function owner36(int $i,string $slug): string {
    return Pilot36::owner(['sub'=>'fixture-'.$i,'tenant'=>'demo','role'=>'customer'],$slug);
}
if ($argv[1]==='seed') {
    // Surface patch. Changing the X dimension makes cross-job swaps visible.
    guard36(store_read('p2queue/index')===[]);
    $times=[];
    $bytes=0;
    for ($i=0;$i<$n;$i++) {
        $slug=$slugs[$i%3];
        $obj='';
        for ($y=0;$y<=20;$y++) for ($x=0;$x<=20;$x++) {
            $obj.=sprintf("v %d %d %d\n",$x*($i+1),$y,($x+$y)%3);
        }
        for ($y=0;$y<20;$y++) for ($x=0;$x<20;$x++) {
            $a=1+$y*21+$x;
            $obj.=sprintf("f %d %d %d\nf %d %d %d\n",$a,$a+1,$a+22,$a,$a+22,$a+21);
        }
        $bytes+=strlen($obj);
        $body=['kind'=>'cad','format'=>'obj','file'=>'data:application/octet-stream;base64,'.base64_encode($obj)];
        $owner=owner36($i,$slug);
        $start=hrtime(true);
        $row=Queue36::route('POST','jobs',$body,$slug,$owner);
        $times[]=hrtime(true)-$start;
        guard36($row['status']==='queued' && (float)$row['reserved_usd']===0.0);
    }
    guard36(count(glob(DATA_ROOT.'/p2queue/input-*.svgdoc.svg'))===$n);
    echo json_data(['submit_ns'=>$times,'input_bytes'=>$bytes]);
} elseif ($argv[1]==='worker') {
    $times=[];
    while (true) {
        $start=hrtime(true);
        $step=Queue36::once();
        if (!$step) break;
        $times[]=hrtime(true)-$start;
        guard36($step===['status'=>'done','kind'=>'cad','progress'=>100]);
    }
    echo json_data($times);
} elseif ($argv[1]==='check') {
    $all=store_read('p2queue/index');
    guard36(count($all)===$n && glob(DATA_ROOT.'/p2queue/input-*')===[]);
    $counts=array_fill_keys($slugs,0);
    $expected=[];
    for ($i=0;$i<$n;$i++) {
        $slug=$slugs[$i%3];
        $expected[owner36($i,$slug)]=[$slug,20*($i+1)];
    }
    foreach ($all as $row) {
        $v=$row['result'];
        [$slug,$x]=$expected[$row['owner']];
        unset($expected[$row['owner']]);
        guard36($row['slug']===$slug && $row['status']==='done' && $row['progress']===100 &&
            $v['triangles']===800 && $v['production_approved']===false &&
            $v['aabb']['size_mm']==[$x,20,2]);
        $counts[$slug]++;
    }
    guard36(!$expected);
    echo json_data($counts);
} else exit(1);
