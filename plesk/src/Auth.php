<?php
declare(strict_types=1);
/** Opaque one-time authorization tickets held in encrypted SVGDoc. */
final class Auth {
    private const USERS=[
      'customer'=>['Klient','customer','customer-1'],'customer2'=>['Drugi klient','customer','customer-2'],'customer3'=>['Trzeci klient','customer','customer-3'],
      'business'=>['Firma','business','1234563218'],'business2'=>['Druga firma','business','1234567819'],'business3'=>['Trzecia firma','business','1234567825'],
      'partner'=>['Partner','partner','partner-1'],'partner2'=>['Drugi partner','partner','partner-2'],'partner3'=>['Trzeci partner','partner','partner-3'],
      'admin'=>['Operator','admin','platform'],'auditor'=>['Kontroler','admin','platform'],'accountant'=>['Drugi operator rozliczeń','admin','platform'],'new'=>['Nowe konto','customer','']
    ];
    private static function normal():bool{return (getenv('SW_PROFILE')?:'demo')==='demo';}
    private static function check(bool $ok,int $code=403):void{if(!$ok)fail($code,'Weryfikacja sesji nie powiodła się. Zaloguj się ponownie.');}
    public static function code():string{return substr(bin2hex(secret('local demo login 34')),0,24);}
    public static function nonce():string{return rtrim(strtr(base64_encode(random_bytes(48)),'+/','-_'),'=');}
    public static function challenge(string $s):string{return rtrim(strtr(base64_encode(hash('sha256',$s,true)),'+/','-_'),'=');}
    private static function key():string{return 'identity/'.(self::normal()?'demo':'external');}
    public static function epoch(string $sub):int{return (int)(store_read(self::key())['epoch'][$sub]??0);}
    public static function actor():?array{
        $bearer=$_SERVER['HTTP_AUTHORIZATION']??'';
        if($bearer!==''){
            if(!self::normal()||!str_starts_with($bearer,'Bearer ')||!class_exists('Device'))return null;
            return Device::actor(substr($bearer,7));
        }
        $a=$_SESSION['actor']??null;
        if(!$a||($_SESSION['valid']??0)<time()||($_SESSION['scope']??'')!==self::key()||($_SESSION['origin']??'')!==origin())return null;
        $data=store_read(self::key());
        if(($data['epoch'][$a['sub']]??0)!==$_SESSION['epoch']||!empty($data['revoked'][$a['sub']]))return null;
        if(!self::normal())External::active($a);
        return $a;
    }
    private static function login(array $q,?array $actor):never{
        $step=($q['step_up']??'0')==='1';
        if($step)self::check(self::normal()&&$actor!==null);
        $context=[];
        foreach(['ref','plan'] as $k)if(isset($q[$k])&&is_string($q[$k])&&preg_match('/^[a-zA-Z0-9_-]{1,96}$/D',$q[$k]))$context[$k]=$q[$k];
        $back=$context?'/?'.http_build_query($context).'#offers':'/?signed=1';
        if(isset($q['p2'])){
            self::check(self::normal()&&is_string($q['p2']),400);
            if(site()==='wdrozenia'&&$q['p2']==='wyniki')$back='/wyniki';
            elseif(site()==='szybkawycena'&&in_array($q['p2'],Studio::PROFILES,true))$back='/projekt/'.$q['p2'];
            else fail(400,'Nieznana strona powrotu.');
        }
        if(isset($q['shop'])){
            self::check(self::normal());
            self::check(site()==='szybkawycena'&&in_array($q['shop'],['kuchnie-poznan','cnc-lodz','serwis-gdansk'],true),400);
            $back='/zakupy/'.$q['shop'];
        }
        $flow=['state'=>self::nonce(),'verifier'=>self::nonce(),'target'=>site(),'return'=>$back,'step'=>$step?($actor['sub']??''):'',
             'invite'=>is_string($q['invite']??null)?$q['invite']:'','exp'=>time()+300,'profile'=>self::key()];
        $_SESSION['flow']=$flow;
        if(!self::normal())External::start($flow);
        $params=['client_id'=>'dsllm-'.site(),'redirect_uri'=>origin().'/auth/callback','state'=>$flow['state'],'response_type'=>'code','code_challenge'=>self::challenge($flow['verifier']),'code_challenge_method'=>'S256'];
        redirect(origin('personauth').'/authorize?'.http_build_query($params),302);
    }
    private static function issuer(string $method,string $path,array $b):never{
        self::check(self::normal()&&$path==='/authorize',404);
        if($method==='GET'){
            $q=$_GET; $client=$q['client_id']??'';
            self::check(is_string($client)&&in_array($client,['dsllm-application','dsllm-wdrozenia','dsllm-szybkawycena'],true));
            $target=substr($client,6);
            self::check(($q['redirect_uri']??'')===origin($target).'/auth/callback'&&($q['response_type']??'')==='code'
                &&($q['code_challenge_method']??'')==='S256'&&is_string($q['code_challenge']??null)&&is_string($q['state']??null)
                &&preg_match('/^[a-zA-Z0-9_-]{43}$/D',$q['code_challenge'])&&preg_match('/^[a-zA-Z0-9_-]{64}$/D',$q['state']));
            $ticket=self::nonce();$_SESSION['ticket']=[$ticket,$target,$q['code_challenge'],$q['state'],time()+300];
            $options='';
            foreach(self::USERS as $name=>[$title,$role,$org]){
                if($name==='accountant'&&getenv('SW_ACCOUNTING')!=='manual')continue;
                $options.='<button type="submit" name="user" value="'.h($name).'">'.h($title).'</button>';
            }
            $ui=file_get_contents(APP_ROOT.'/resources/ui/identity.html');
            $hosts=implode(' ',array_values(origins()));
            header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self' $hosts; base-uri 'none'");
            respond(strtr($ui,['{{csrf}}'=>h(csrf()),'{{ticket}}'=>h($ticket),'{{roles}}'=>$options,'{{target}}'=>h(parse_url(origin($target),PHP_URL_HOST).':'.(parse_url(origin($target),PHP_URL_PORT)?:443))]),'text/html; charset=utf-8');
        }
        self::check($method==='POST'&&isset($_SESSION['ticket']));
        [$ticket,$target,$challenge,$state,$exp]=$_SESSION['ticket'];
        self::check(is_string($b['ticket']??null)&&hash_equals($ticket,$b['ticket'])&&$exp>=time());
        $user=$b['user']??null; $pass=$b['password']??null;
        self::check(is_string($user)&&isset(self::USERS[$user])&&is_string($pass)&&hash_equals(self::code(),trim($pass)));
        if($user==='accountant')self::check(getenv('SW_ACCOUNTING')==='manual');
        unset($_SESSION['ticket']);
        $code=self::nonce();$id=hash('sha256',$code);
        store_update('identity/grants',static function(&$d)use($target,$user,$id,$challenge){
            $d=array_filter($d,fn($v)=>$v['exp']>time());
            self::check(count($d)<256,429);
            $d[$id]=['exp'=>time()+90,'target'=>$target,'user'=>$user,'challenge'=>$challenge];
        });
        header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'; form-action 'self' ".origin($target));
        redirect(origin($target).'/auth/callback?'.http_build_query(['code'=>$code,'state'=>$state,'iss'=>origin('personauth')]));
    }
    private static function finish(array $q):never{
        $flow=$_SESSION['flow']??[];unset($_SESSION['flow']);
        self::check(isset($flow['state'])&&is_string($q['state']??null)&&hash_equals($flow['state'],$q['state'])&&$flow['exp']>=time()&&$flow['profile']===self::key()&&$flow['target']===site());
        self::check(!isset($q['error'])&&is_string($q['code']??null)&&strlen($q['code'])<=2048);
        if(self::normal()){
            self::check(($q['iss']??null)===origin('personauth'));
            $id=hash('sha256',$q['code']);
            $user=store_update('identity/grants',static function(&$d)use($id,$flow){
                $row=$d[$id]??null;
                self::check($row&&$row['exp']>=time()&&$row['target']===site()&&hash_equals($row['challenge'],self::challenge($flow['verifier'])));
                unset($d[$id]);return $row['user'];
            });
            [$name,$role,$org]=self::USERS[$user];
            $a=['sub'=>'p0-'.$user,'email'=>$user.'@example.invalid','name'=>$name,'tenant'=>'demo','org_id'=>$org,'role'=>$role,'reviewer'=>$user==='auditor','representative'=>$role==='business'];
        }else $a=External::finish($flow,$q);
        $sub=$a['sub'];$tenant=$a['tenant'];
        $a+=['provider'=>'personauth','tenants'=>[$tenant],'signed_at'=>time(),'auth_time'=>time(),'step_up_at'=>0];
        if($flow['step']!==''){
            self::check($flow['step']===$sub&&((self::actor()['sub']??null)===$sub));
            $a['step_up_at']=time();
        }
        $epoch=store_update(self::key(),static function(&$d)use($flow,$sub,$tenant,&$a){
            if($flow['invite']!==''){
                self::check(self::normal());
                $hash=hash('sha256',$flow['invite']);$invite=$d['invites'][$hash]??null;
                self::check($invite&&$invite['exp']>time()&&$invite['sub']===$sub&&$invite['tenant']===$tenant);
                $d['members'][$sub]=$invite;
                unset($d['invites'][$hash],$d['revoked'][$sub]);
            }
            self::check(empty($d['revoked'][$sub]));
            if(isset($d['members'][$sub])){
                $m=$d['members'][$sub];self::check($m['tenant']===$tenant);
                $a['role']=$m['role'];$a['org_id']=$m['org_id'];$a['representative']=false;
            }
            self::check($a['org_id']!=='');
            return $d['epoch'][$sub]??0;
        });
        session_regenerate_id(true);
        $_SESSION=['site'=>site(),'actor'=>$a,'epoch'=>$epoch,'valid'=>time()+7200,'origin'=>origin(),'scope'=>self::key()];
        redirect($flow['return']);
    }
    public static function route(string $method,string $path,array $b):mixed{
        if(site()==='personauth')self::issuer($method,$path,$b);
        $a=self::actor();
        if($method==='GET'&&$path==='/auth/me')return [
            'actor'=>$a??['sub'=>'guest','role'=>'guest','org_id'=>'','reviewer'=>false,'representative'=>false,'email'=>'','step_up_at'=>0,'tenant'=>'demo','provider'=>'none','signed_at'=>0,'tenants'=>['demo']],
            'platform'=>site(),'urls'=>array_diff_key(origins(),['personauth'=>true]),'personauth'=>true,'p1'=>true,'lab'=>self::normal(),
            'step_up_method'=>self::normal()?'reauth':'totp','account_center'=>!self::normal(),'idcard_required'=>!self::normal()&&getenv('SW_IDCARD')==='1'];
        if($method==='GET'&&$path==='/auth/start')self::login($_GET,$a);
        if($method==='GET'&&$path==='/auth/callback')self::finish($_GET);
        if($method==='POST'&&$path==='/auth/logout'){
            if($a)store_update(self::key(),static function(&$d)use($a){$d['epoch'][$a['sub']]=($d['epoch'][$a['sub']]??0)+1;});
            $_SESSION=[];session_destroy();return ['ok'=>true];
        }
        if($method==='POST'&&$path==='/auth/step-up'&&!self::normal())return External::step(require_actor($a),$b);
        if($method==='POST'&&in_array($path,['/auth/revoke','/auth/invitations'],true)){
            $a=require_actor($a,'admin');Studio::recent($a);
            $sub=$b['sub']??''; self::check(is_string($sub)&&preg_match('/^[a-zA-Z0-9@._:-]{1,128}$/D',$sub)&&$sub!==$a['sub']&&!in_array($sub,['p0-admin','p0-auditor','p0-accountant'],true));
            self::check(self::normal()&&array_key_exists(substr($sub,3),self::USERS)&&str_starts_with($sub,'p0-'));
            return store_update(self::key(),static function(&$d)use($path,$a,$sub,$b){
                if($path==='/auth/revoke'){
                    $d['revoked'][$sub]=true;$d['epoch'][$sub]=($d['epoch'][$sub]??0)+1;
                    foreach($d['invites']??[] as $h=>$i)if($i['sub']===$sub)unset($d['invites'][$h]);
                    return ['revoked'=>true];
                }
                self::check(($sub==='p0-new'&&!isset($d['members'][$sub]))||!empty($d['revoked'][$sub]),409);
                $role=$b['role']??'customer';$org=$b['org_id']??('org-'.bin2hex(random_bytes(8)));
                self::check(in_array($role,['customer','business','partner'],true)&&is_string($org)&&preg_match('/^[a-z0-9_-]{1,64}$/D',$org));
                $t=self::nonce();$exp=time()+86400;
                $d['invites'][hash('sha256',$t)]=['sub'=>$sub,'tenant'=>$a['tenant'],'role'=>$role,'org_id'=>$org,'exp'=>$exp];
                return ['token'=>$t,'expires_at'=>$exp];
            });
        }
        if(str_starts_with($path,'/auth/device')&&self::normal()&&class_exists('Device'))return Device::route($method,$path,$b,$a);
        return null;
    }
}
