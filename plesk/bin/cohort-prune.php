<?php
declare(strict_types=1);
// Independent of the media queue. Run daily as the owner of the SVGDoc volume.
if(PHP_SAPI!=='cli')exit(1);
require __DIR__.'/../src/Core.php';
if(!$argc||$argc!==2||$argv[1]!=='--expired'||!is_file(DATA_ROOT.'/.initialized'))exit(2);
$removed=0;
foreach(glob(DATA_ROOT.'/p2/cohorts/*',GLOB_ONLYDIR) as $dir){
    $tenant=basename($dir);
    if(is_link($dir)||realpath($dir)!==$dir||!preg_match('/^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/D',$tenant))continue;
    foreach(Studio::PROFILES as $slug){
        $key='p2/cohorts/'.$tenant.'/'.$slug;
        if(!is_file(state_path($key)))continue;
        $removed+=store_update($key,static function(&$db){
            $size=static fn(array $db)=>count($db['visits']??[])+count($db['import']??[]);
            $total=$size($db);Cohort36::prune($db,time());return $total-$size($db);
        });
    }
}
echo json_data(['expired'=>$removed]),"\n";
