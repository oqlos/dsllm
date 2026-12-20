<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit(1);
putenv('SW_DATA='.sys_get_temp_dir().'/identity34-'.bin2hex(random_bytes(15)));
putenv('SW_PROFILE=external');
putenv('SW_SITE=application');
putenv('SW_APPLICATION_URL=https://application.test');
putenv('SW_IDCARD=1');
require __DIR__.'/../src/Core.php';
function ensure34(bool $ok):void{if(!$ok)throw new RuntimeException('Identity check failed');}
function rejected34(callable $fn,int $status):void {
    try{$fn();}catch(ApiError $e){ensure34($e->status===$status);return;}
    throw new RuntimeException('Expected denial');
}
$cfg=json_decode(file_get_contents(APP_ROOT.'/config/directory.example.json'),true);
$cfg['clients']['application']['id']='app';
$cfg['clients']['application']['secret']=bin2hex(random_bytes(32));
$cfg['members']=['s1'=>reset($cfg['members'])];
$seed=random_bytes(20);
$cfg['members']['s1']['totp_hex']=bin2hex($seed);
$cfg['members']['s1']['active']=true;
$cfg['members']['s1']['idcard']='testid';
$info=['sub'=>'s1','email'=>'m@example.test','email_verified'=>true,'exp'=>time()+120,'scope'=>'openid email','client_id'=>'app'];
External::provision($cfg);
rejected34(fn()=>External::identity($info,'app'),403);
$cfg['idcard']['testid']='s1';
External::provision($cfg);
$a=External::identity($info,'app');
ensure34($a['idcard']&&$a['role']==='business');
foreach([['email_verified'=>false],['exp'=>time()-1],['sub'=>'s2'],['scope'=>'openid'],['client_id'=>'wrong']] as $change)rejected34(fn()=>External::identity($change+$info,'app'),403);
$_SESSION=['actor'=>$a,'scope'=>'identity/external','origin'=>origin(),'valid'=>time()+120,'epoch'=>0];
ensure34(Auth::actor()===$a);
$mac=hash_hmac('sha1',pack('N2',0,intdiv(time(),30)),$seed,true);
$val=unpack('N',substr($mac,ord($mac[19])&15,4))[1]&0x7fffffff;
$body=['code'=>sprintf('%06d',$val%1000000)];
External::step($a,$body);
rejected34(fn()=>External::step($a,$body),403);
$cfg['members']['s1']['active']=false;
External::provision($cfg);
rejected34(fn()=>Auth::actor(),401);
rejected34(fn()=>External::identity($info,'app'),403);
$raw=file_get_contents(state_path('identity/directory'));
ensure34(str_contains($raw,'SDC1.')&&!str_contains($raw,bin2hex($seed))&&!str_contains($raw,$cfg['clients']['application']['secret']));
SvgDoc::verify($raw);
$raw[strpos($raw,'SDC1.')+12]=($raw[strpos($raw,'SDC1.')+12]==='Z'?'Q':'Z');
rejected34(fn()=>SvgDoc::verify($raw),422);
echo "PASS external local directory, UserInfo fixture, IDCard mapping, TOTP replay, session revocation, SDC1 + signature tamper\n";
