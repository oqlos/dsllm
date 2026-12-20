<?php
declare(strict_types=1);
/** PersonAuth OAuth UserInfo adapter. Rights come only from the local provisioning directory. */
final class External {
    private const ISS='https://personauth.com';
    private static function check(bool $ok,int $status=403):void{if(!$ok)fail($status,'Nie udało się potwierdzić tożsamości lub członkostwa.');}
    private static function credentials():array{
        $cfg=store_read('identity/directory')['clients'][site()]??[];
        self::check(isset($cfg['id'],$cfg['secret'],$cfg['callback'])&&$cfg['callback']===origin().'/auth/callback'&&str_starts_with(origin(),'https://'),503);
        return ['client_id'=>$cfg['id'],'client_secret'=>$cfg['secret']];
    }
    private static function fetch(string $url,?array $form=null,?string $token=null):array{
        self::check(str_starts_with($url,self::ISS.'/')&&extension_loaded('curl'),503);
        $c=curl_init($url);$data='';$headers=['Accept: application/json'];
        if($token!==null)$headers[]='Authorization: Bearer '.$token;
        curl_setopt_array($c,[CURLOPT_TIMEOUT=>10,CURLOPT_CONNECTTIMEOUT=>4,CURLOPT_FOLLOWLOCATION=>false,CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS,
            CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_PROXY=>'',CURLOPT_HTTPHEADER=>$headers,
            CURLOPT_WRITEFUNCTION=>static function($c,string $s)use(&$data){if(strlen($data)+strlen($s)>131072)return 0;$data.=$s;return strlen($s);}]);
        if($form!==null)curl_setopt($c,CURLOPT_POSTFIELDS,http_build_query($form));
        $ok=curl_exec($c);$status=curl_getinfo($c,CURLINFO_RESPONSE_CODE);
        self::check($ok!==false&&in_array($status,[200,204],true),502);
        if($url===self::ISS.'/oauth/revoke')return [];
        $result=json_decode($data,true,16);self::check(is_array($result),502);return $result;
    }
    public static function discovery(array $meta):void{
        self::check(($meta['issuer']??'')===self::ISS&&!isset($meta['jwks_uri'])&&!isset($meta['id_token_signing_alg_values_supported']),502);
        foreach(['authorization'=>'authorize','token'=>'token','userinfo'=>'userinfo','revocation'=>'revoke'] as $name=>$slug)
            self::check(($meta[$name.'_endpoint']??'')===self::ISS.'/oauth/'.$slug,502);
        foreach(['response_types_supported'=>['code'],'grant_types_supported'=>['authorization_code'],'token_endpoint_auth_methods_supported'=>['client_secret_post'],
           'code_challenge_methods_supported'=>['S256'],'scopes_supported'=>['openid','email']] as $name=>$list)
            self::check(is_array($meta[$name]??null)&&!array_diff($list,$meta[$name]),502);
    }
    public static function start(array $flow):never{
        $client=self::credentials();self::discovery(self::fetch(self::ISS.'/.well-known/openid-configuration'));
        redirect(self::ISS.'/oauth/authorize?'.http_build_query(['client_id'=>$client['client_id'],'redirect_uri'=>origin().'/auth/callback',
          'response_type'=>'code','scope'=>'openid email','state'=>$flow['state'],'code_challenge'=>Auth::challenge($flow['verifier']),'code_challenge_method'=>'S256']),302);
    }
    public static function identity(array $info,string $clientId):array{
        $sub=$info['sub']??''; $email=$info['email']??'';
        self::check(($info['iss']??self::ISS)===self::ISS&&($info['client_id']??'')===$clientId&&is_string($sub)&&preg_match('/^[!-~]{1,255}$/D',$sub)
          &&is_string($email)&&filter_var($email,FILTER_VALIDATE_EMAIL)&&($info['email_verified']??false)===true&&is_int($info['exp']??null)&&$info['exp']>time()
          &&is_string($info['scope']??null)&&!array_diff(['openid','email'],explode(' ',$info['scope'])));
        $directory=store_read('identity/directory');$m=$directory['members'][$sub]??null;
        self::check(is_array($m)&&($m['active']??false)===true&&in_array(site(),$m['sites']??[],true));
        $idcard=getenv('SW_IDCARD')==='1';
        if($idcard)self::check(!empty($m['idcard'])&&($directory['idcard'][$m['idcard']]??'')===$sub);
        return ['sub'=>$sub,'email'=>strtolower($email),'idcard'=>$idcard,'name'=>$m['name']??$email,'org_id'=>$m['org_id'],'tenant'=>$m['tenant'],
            'role'=>$m['role'],'representative'=>$m['representative']??false,'reviewer'=>$m['reviewer']??false,'generation'=>$directory['generation']];
    }
    public static function active(array $actor):void{
        $dir=store_read('identity/directory');
        self::check(($dir['generation']??null)===$actor['generation']&&($dir['members'][$actor['sub']]['active']??false)===true,401);
    }
    public static function finish(array $flow,array $q):array{
        self::check(($q['iss']??self::ISS)===self::ISS&&preg_match('/^[!-~]{1,2048}$/D',$q['code']));
        $client=self::credentials();
        $token=self::fetch(self::ISS.'/oauth/token',$client+['grant_type'=>'authorization_code','code'=>$q['code'],'redirect_uri'=>origin().'/auth/callback','code_verifier'=>$flow['verifier']]);
        try{
            self::check(!isset($token['id_token'])&&strtolower($token['token_type']??'')==='bearer'&&is_string($token['access_token']??null)&&preg_match('|^[A-Za-z0-9._~+/-]{1,8192}=*$|D',$token['access_token']),502);
            return self::identity(self::fetch(self::ISS.'/oauth/userinfo',null,$token['access_token']),$client['client_id']);
        }finally{
            foreach(['access_token','refresh_token'] as $name)
                if(is_string($token[$name]??null))self::fetch(self::ISS.'/oauth/revoke',$client+['token'=>$token[$name],'token_type_hint'=>$name]);
        }
    }
    public static function provision(array $cfg):void{
        self::check(PHP_SAPI==='cli'&&!empty($cfg['clients'])&&!empty($cfg['members']));
        foreach($cfg['clients'] as $s=>$client){
            self::check(in_array($s,['application','szybkawycena','wdrozenia'],true)&&is_string($client['id']??null)&&$client['id']!==''&&is_string($client['secret']??null)
                &&strlen($client['secret'])>=24&&($client['callback']??'')===origin($s).'/auth/callback'&&str_starts_with(origin($s),'https://'));
        }
        foreach($cfg['members'] as $sub=>$m){
            self::check(preg_match('/^[!-~]{1,255}$/D',(string)$sub)&&in_array($m['role']??'',['customer','business','admin','partner'],true)
                &&preg_match('/^[a-z0-9-]{1,63}$/D',$m['tenant']??'')&&preg_match('/^[A-Za-z0-9_-]{1,64}$/D',$m['org_id']??'')
                &&is_bool($m['active']??null)&&is_array($m['sites']??null)&&!array_diff($m['sites'],array_keys($cfg['clients']))
                &&preg_match('/^[a-f0-9]{40,128}$/D',$m['totp_hex']??'')&&strlen($m['totp_hex'])%2===0);
        }
        store_update('identity/directory',static function(&$v)use($cfg){$v=['generation'=>Auth::nonce()]+$cfg;});
    }
    public static function step(array $a,array $b):array{
        self::check(!isset($_SERVER['HTTP_AUTHORIZATION'])&&is_string($b['code']??null)&&preg_match('/^[0-9]{6}$/D',$b['code']));
        $secret=hex2bin(store_read('identity/directory')['members'][$a['sub']]['totp_hex']);
        $ok=store_update('identity/factors',static function(&$db)use($a,$secret,$b){
            $entry=&$db[$a['sub']];
            if(($entry['end']??0)<time())$entry=['end'=>time()+300,'tries'=>0,'last'=>$entry['last']??0];
            if($entry['tries']>=5)return false;
            $entry['tries']++;
            $k=intdiv(time(),30);
            for($i=$k-1;$i<=$k+1;$i++){
                $mac=hash_hmac('sha1',pack('N2',0,$i),$secret,true);
                $part=unpack('N',substr($mac,ord($mac[19])&15,4))[1]&0x7fffffff;
                if($i>$entry['last']&&hash_equals(sprintf('%06d',$part%1000000),$b['code'])){
                    $entry['last']=$i;$entry['tries']=0;return true;
                }
            }
            return false;
        });
        self::check($ok);
        if(session_status()===PHP_SESSION_ACTIVE)session_regenerate_id(true);
        $_SESSION['actor']['step_up_at']=time();
        return ['confirmed_until'=>time()+300];
    }
}
