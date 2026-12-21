<?php
declare(strict_types=1);
/** CLI-only. Default: local dry run. Passing --live requests a real, possibly paid text inference. */
if(PHP_SAPI!=='cli')exit(2);
require (getenv('DSLLM_PLESK')?:__DIR__.'/../plesk').'/src/Core.php';
$action=$argv[1]??'--plan';
if(!in_array($action,['--plan','--live'],true)){
    fwrite(STDERR,"php smoke.php [--plan | --live] [tenant]\n");exit(2);
}
$tenant=$argv[2]??'smoke';
$input=['text'=>'Proszę o wycenę jednej płyty ze sklejki.'];
$status=Oqllm36::status();
if($action==='--plan'){
    $result=Oqllm36::plan($tenant,'text',Pilot36::request('text',$input));
    echo json_data(['status'=>$status,'plan'=>$result])."\n";
    exit($result['ok']?0:1);
}
if($status['mode']!=='live'||!$status['configured']){
    fwrite(STDERR,json_data(['skip'=>'live_configuration_required','status'=>$status])."\n");exit(2);
}
$result=Pilot36::parse($tenant,'text',$input+['consent'=>true]);
// Never dump generated output, credentials, or raw HTTP bodies to CI.
unset($result['data']);
echo json_data($result)."\n";
exit($result['ok']?0:1);
