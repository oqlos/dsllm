<?php
declare(strict_types=1);
/** HTTP and CLI test. Start tests/serve.sh first in an isolated local volume. */
if (PHP_SAPI!=='cli') exit(1);
require __DIR__.'/http.php';

function runDevice(array $args,string $input='',?callable $approve=null,int $expected=0):string
{
    $command=[PHP_BINARY,APP_ROOT.'/bin/device.php',...$args];
    $proc=proc_open($command,[['pipe','r'],['pipe','w'],['pipe','w']],$pipes);
    if (!$proc) throw new RuntimeException('Nie można uruchomić CLI.');
    $done=false;
    try {
        fwrite($pipes[0],$input);
        fclose($pipes[0]);
        stream_set_timeout($pipes[1],25);
        if ($approve) {
            $uri=fgets($pipes[1]);
            $pin=fgets($pipes[1]);
            must34($uri!==false && str_contains($uri,'/auth/device') &&
                preg_match('/([A-Z0-9]{4}-[A-Z0-9]{4})/',$pin?:'',$m)===1,'Brak kodu weryfikacyjnego.');
            $approve($m[1]);
        }
        $out=stream_get_contents($pipes[1]);
        must34(!stream_get_meta_data($pipes[1])['timed_out'],'Terminal nie potwierdził decyzji w terminie.');
        fclose($pipes[1]);
        $err=stream_get_contents($pipes[2]);
        fclose($pipes[2]);
        $rc=proc_close($proc);
        $done=true;
        must34($rc===$expected,'Kod wyjścia klienta '.$rc.'. '.substr((string)$err,0,180));
        must34(!str_contains($out.$err,'dc_'),'Terminal wyświetlił token.');
        return $out;
    } finally {
        if (!$done) {
            proc_terminate($proc);
            foreach ($pipes as $pipe) if (is_resource($pipe)) fclose($pipe);
            proc_close($proc);
        }
    }
}

if (getenv('SW_PROFILE')==='external' || !getenv('SW_DATA')) throw new RuntimeException('Ustaw SW_DATA na osobny wolumen testowy.');
$dir=rtrim(sys_get_temp_dir(),'/').'/device34-'.bin2hex(random_bytes(12));
must34(mkdir($dir,0700),'Brak katalogu tymczasowego.');
putenv('DSLLM_DEVICE_HOME='.$dir);
try {
    foreach (['wdrozenia'=>'partner','application'=>'business2','szybkawycena'=>'customer3'] as $site=>$user) {
        $base=origin($site);
        $web=new Web34($site);
        $start=$web->api('/auth/device/start',['client_id'=>'dsllm-cli']);
        must34($start['expires_in']===300 && $start['interval']===3 && $start['verification_uri']===$base.'/auth/device','Parametry');
        $poll=['client_id'=>'dsllm-cli','grant_type'=>'urn:ietf:params:oauth:grant-type:device_code','device_code'=>$start['device_code']];
        must34($web->api('/auth/device/token',$poll,400)['error']==='slow_down','Ograniczenie częstotliwości');
        $request=['user_code'=>$start['user_code'],'allow'=>false];
        $web->open('/auth/device/approve',$request,401);
        $web->login($user);
        $web->open('/auth/device/approve',$request,403);
        $web->login($user,'?step_up=1');
        must34(str_contains($web->open('/auth/device')[0],'id="code"'),'Formularz');
        must34(str_contains($web->open('/auth/device.js')[0],'/auth/device/approve'),'Źródło skryptu');
        must34($web->api('/auth/device/approve',$request)['accepted']===false,'Odmowa');
        must34($web->api('/auth/device/approve',$request,400)['error']==='invalid_user_code','Jednorazowy kod');
        $url='--url='.$base;
        runDevice([$url,'login'],'',static function(string $pin) use ($web):void {
            must34($web->api('/auth/device/approve',['user_code'=>$pin,'allow'=>true])['accepted']===true,'Zatwierdzenie');
        });
        $status=json_decode(runDevice([$url,'status']),true,16,JSON_THROW_ON_ERROR);
        must34($status['sub']==='p0-'.$user && $status['exp']>time() && $status['exp']<=time()+900,'Konto');
        $cfg=json_decode(runDevice([$url,'get','/api/apps/'.$site.'/config']),true,64,JSON_THROW_ON_ERROR);
        must34($cfg['platform']===$site,'API');
        $file=$dir.'/'.hash('sha256',$base).'.session';
        must34((fileperms($file)&0777)===0600,'Prawa do pliku');
        $token=json_decode(file_get_contents($file),true,4,JSON_THROW_ON_ERROR)['token'];
        $device=static function(string $target)use($token):array{
            $raw=file_get_contents(origin($target).'/auth/me',false,stream_context_create(['http'=>[
                'header'=>"Authorization: Bearer $token\r\nConnection: close",'timeout'=>10,'follow_location'=>0,
            ]]));
            return json_decode($raw,true,32,JSON_THROW_ON_ERROR)['actor'];
        };
        must34($device($site==='wdrozenia'?'szybkawycena':'wdrozenia')['role']==='guest','Odrębne domeny');
        if ($site==='szybkawycena') {
            $plan=json_decode(runDevice([$url,'post','/api/p1/commerce/cnc-lodz/plan'],'{"text":"uchwyt","point":"LOD01A"}'),true,32,JSON_THROW_ON_ERROR);
            must34($plan['plan']['item_id']==='uchwyt' && $plan['plan']['decision']==='suggest','Plan zakupu');
            $web->api('/auth/logout',[]);
            runDevice([$url,'status'],'',null,1);
        }
        runDevice([$url,'logout']);
        clearstatcache(true,$file);
        must34(!file_exists($file) && $device($site)['role']==='guest','Odwołanie');
        if ($site==='application') {
            $check=new Web34($site);
            $check->login('partner');
            $check->login('partner','?step_up=1');
            for ($i=0;$i<6;++$i) {
                must34($check->api('/auth/device/approve',$request,400)['error']==='invalid_user_code','Błędny kod');
            }
            must34($check->api('/auth/device/approve',$request,429)['error']==='temporarily_unavailable','Limit prób');
        }
        echo 'PASS Device PHP '.$site." · potwierdzenie, autoryzacja, ograniczenie do domeny, API i wylogowanie\n";
    }
} finally {
    foreach (glob($dir.'/*.session') as $file) unlink($file);
    rmdir($dir);
}
