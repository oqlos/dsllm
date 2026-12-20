<?php
declare(strict_types=1);

/** Single writer for deployments. A delivery always consumes an approved, signed draft. */
final class StudioRelease {
    private const KEY='studio/deployments';
    private const VIEW=['slug','name','color','plan','offer_id','revision'];
    private const DEFAULTS=['archived'=>false,'domain'=>'','events'=>[],'versions'=>[]];
    private static function pilots():array {
        $items=[];$i=0;
        foreach(Studio::PROFILES as $plan=>$slug){
            $cfg=StudioPackages::shipped($slug);
            $owner='p0-business'.(++$i===1?'':$i);
            $row=['tenant'=>'demo','slug'=>$slug,'plan'=>$plan,'name'=>$cfg['name'],'color'=>$cfg['color'],
                'offer_id'=>substr(hash('sha256','demo:'.$slug),0,32),'origin'=>$cfg['origin'],'owner'=>$owner,
                'revision'=>1,'pilot'=>true,'amount_minor'=>0,'at'=>'2026-12-20T00:00:00Z','native'=>true];
            $items[$slug]=['versions'=>[1=>$row],'seller'=>$owner,'owner'=>$owner,'tenant'=>'demo']+self::DEFAULTS;
        }
        return $items;
    }
    private static function projects():array {
        return (store_read(self::KEY)['projects']??[])+self::pilots();
    }
    private static function latest(array $project):array {
        return $project['versions'][array_key_last($project['versions'])]??[];
    }
    private static function url(string $slug):string {
        return origin('szybkawycena').'/s/'.$slug.'/app/';
    }
    private static function current(array $project):bool {
        $row=self::latest($project);
        return $row&&(!empty($row['pilot'])||Sales::active($row['tenant'],$row['offer_id']));
    }
    private static function visible(array $project,array $actor):bool {
        return $project&&$project['tenant']===Studio::tenant($actor)&&
            ($actor['role']==='admin'||$actor['sub']===$project['owner']);
    }
    public static function live(string $slug):array {
        $p=self::projects()[$slug]??[];
        Studio::check($p&&!$p['archived']&&self::current($p),404,'Wdrożenie jest niedostępne.');
        return self::latest($p)+['seller'=>$p['seller']];
    }
    public static function asset(string $slug,string $name):never {
        Studio::check(isset(StudioPackages::MIMES[$name]),404);
        $bytes=StudioPackages::web(self::live($slug),$name);
        respond($bytes,StudioPackages::MIMES[$name],null,200,[
            'Cache-Control'=>'no-cache','X-Checksum-SHA256'=>hash('sha256',$bytes)]);
    }
    public static function dashboard(?array $actor):array {
        $a=require_actor($actor,'admin','business');
        Studio::guard($a,'deployments.read');
        $read=Studio::can($a,'versions.read');
        $offers=Sales::paid($a);$projects=[];
        foreach(self::projects() as $slug=>$p){
            if(!self::visible($p,$a)||!self::current($p))continue;
            $row=self::latest($p);
            if(!empty($row['pilot']))$offers[]=['id'=>$row['offer_id'],'plan'=>$row['plan'],'buyer'=>['name'=>$row['name']],
                'title'=>'Wdrożenie demonstracyjne','amount_minor'=>0,'simulation'=>true,'status'=>'demo'];
            $versions=[];
            if($read&&!$p['archived'])foreach(array_reverse($p['versions']) as $v){
                $base='/api/studio/projects/'.$slug.'/versions/'.$v['revision'].'/';
                $versions[]=['revision'=>$v['revision'],'at'=>$v['at'],'name'=>$v['name'],'color'=>$v['color'],
                    'dsl'=>$base.'dsl','pwa'=>$base.'pwa','svgdoc'=>$base.'svgdoc','project'=>$base.'project',
                    'native'=>$v['native']?$base.'project?native=true':null];
            }
            $projects[]=array_intersect_key($row,array_flip(self::VIEW))+['url'=>self::url($slug),
                'versions'=>$versions,'archived'=>$p['archived'],'simulation'=>!empty($row['pilot'])];
        }
        foreach($offers as &$o)unset($o['business_sub']);
        return ['offers'=>$offers,'projects'=>$projects];
    }
    public static function download(?array $actor,string $slug,int $rev,string $kind):never {
        $a=require_actor($actor,'admin','business');
        Studio::guard($a,'deployments.read','versions.read');
        $p=self::projects()[$slug]??[];
        Studio::check(self::visible($p,$a)&&!$p['archived']&&self::current($p)&&isset($p['versions'][$rev]),404,'Brak wersji.');
        $native=in_array($_GET['native']??'',['true','1'],true);
        Studio::check(!$native||$kind==='project');
        [$suffix,$mime]=match($kind){
            'dsl'=>['dsl.json','application/json'],'pwa'=>['pwa.zip','application/zip'],
            'svgdoc'=>['aplikacja.svgdoc.svg','image/svg+xml'],
            'project'=>[$native?'instalatory.svgdoc.svg':'projekt.svgdoc.svg','image/svg+xml'],
            default=>fail(404,'Brak zasobu.')
        };
        $bytes=StudioPackages::export($p['versions'][$rev],$kind,$native);
        respond($bytes,$mime,"$slug-r$rev-$suffix",200,['Cache-Control'=>'private, no-store','X-Checksum-SHA256'=>hash('sha256',$bytes)]);
    }
    private static function event(array &$project,array $actor,string $action,int $revision):void {
        $project['events'][]=['action'=>$action,'revision'=>$revision,'at'=>gmdate('c'),'by'=>$actor['sub']];
    }
    private static function manifest(array $row):array {
        $files=['dsl'=>hash('sha256',StudioPackages::web($row,'config.json')),
            'pwa'=>hash('sha256',StudioPackages::pwa($row))];
        return ['schema'=>'application.approval/34']+array_diff_key($row,array_flip(['approval','native']))+['files'=>$files];
    }
    private static function keypair():string {
        return sodium_crypto_sign_seed_keypair(secret('sign:release:34'));
    }
    private static function approve(array $row):array {
        $m=self::manifest($row);$kp=self::keypair();
        return ['manifest'=>$m,'signature'=>base64_encode(sodium_crypto_sign_detached(json_data($m),sodium_crypto_sign_secretkey($kp))),
            'public_key'=>base64_encode(sodium_crypto_sign_publickey($kp))];
    }
    private static function activate(array &$p,array $actor):array {
        $row=$p['pending'];
        Studio::check(self::approve($row)===$row['approval'],409,'Zmieniono pakiet. Wymaga ponownego zatwierdzenia.');
        Studio::check(Sales::active($row['tenant'],$row['offer_id']),409,'Wdrożenie nie jest opłacone.');
        $p['versions'][$row['revision']]=$row;unset($p['pending']);
        self::event($p,$actor,'delivered',$row['revision']);
        return self::receipt($row);
    }
    private static function receipt(array $row):array {
        return ['status'=>'delivered','slug'=>$row['slug'],'revision'=>$row['revision'],'url'=>self::url($row['slug'])]+$row['approval'];
    }
    public static function publish(?array $actor,array $body,bool $deliver):array {
        $a=require_actor($actor,'admin');Studio::recent($a);
        Studio::guard($a,'deployments.write');
        Studio::params($body,self::VIEW);
        $slug=Studio::text($body['slug'],32);
        Studio::check((bool)preg_match('/^'.Studio::SLUG.'$/D',$slug)&&!str_contains($slug,'--')&&
            !in_array($slug,['api','www','admin','shop','app','static','personauth','portal','auth','cdn','mail','login'],true));
        Studio::check(!in_array($slug,Studio::PROFILES,true),409,'Ta nazwa jest zarezerwowana dla pilotażu.');
        $name=Studio::text($body['name'],64);$color=Studio::text($body['color'],7);
        Studio::check(preg_match('/^#[a-fA-F0-9]{6}$/D',$color) && preg_match('/^.{2,}$/uD',$name));
        // The name is also an SVGDoc title. Reject names that cannot be exported cross-platform.
        Studio::check(!preg_match('~[/:*?"|\\\\\x{2028}-\x{202e}]|[.]$|^(con|nul|prn|aux|com\d|lpt\d)(\.|$)~iuD',$name),
            422,'Użyj krótkiej nazwy bez znaków specjalnych i kropki na końcu.');
        Studio::check(is_string($body['plan'])&&isset(Studio::PROFILES[$body['plan']])&&is_string($body['offer_id']));
        Studio::check(is_int($body['revision'])&&$body['revision']>=0&&$body['revision']<999999);
        $sale=array_column(Sales::paid($a),null,'id')[$body['offer_id']]??[];
        Studio::check($sale&&$sale['plan']===$body['plan']&&$sale['tenant']===Studio::tenant($a),409,'Wybierz opłacone wdrożenie tego typu.');
        $bound=['slug'=>$slug,'revision'=>$body['revision']+1,'name'=>$name,'color'=>strtolower($color),
            'plan'=>$body['plan'],'offer_id'=>$sale['id'],'tenant'=>$sale['tenant'],'owner'=>$sale['business_sub'],
            'amount_minor'=>$sale['amount_minor'],'origin'=>origin('szybkawycena')];
        return store_update(self::KEY,function(array &$db)use($a,$deliver,$slug,$bound){
            foreach($db['projects']??[] as $key=>$project){
                $exists=$project['pending']??self::latest($project);
                Studio::check(($exists['offer_id']===$bound['offer_id'])===($key===$slug),409,'Wdrożenie jest przypisane do innej oferty.');
            }
            $db['projects'][$slug]??=['owner'=>$bound['owner'],'seller'=>$bound['owner'],'tenant'=>$bound['tenant']]+self::DEFAULTS;
            $p=&$db['projects'][$slug];
            Studio::check(self::visible($p,$a)&&!$p['archived']&&$p['owner']===$bound['owner'],403);
            $match=fn($r)=>array_intersect_key($r,$bound)===$bound;
            $last=self::latest($p);
            if($last&&$match($last))return $deliver?self::receipt($last):['status'=>'approved']+$last['approval'];
            Studio::check(($last['revision']??0)+1===$bound['revision'],409,'Odśwież numer wersji.');
            if($deliver){
                Studio::check(isset($p['pending'])&&$match($p['pending']),409,'Zatwierdź dokładnie tę wersję przed publikacją.');
                return self::activate($p,$a);
            }
            if(!isset($p['pending'])||!$match($p['pending'])){
                $row=$bound+['native'=>false,'at'=>gmdate('c')];$row['approval']=self::approve($row);
                $p['pending']=$row;self::event($p,$a,'approved',$row['revision']);
            }
            return ['status'=>'approved']+$p['pending']['approval'];
        });
    }
    public static function inspect(?array $actor,string $slug):array {
        $a=require_actor($actor,'admin','business');Studio::guard($a,'deployments.read','versions.read');
        $p=self::projects()[$slug]??[];
        Studio::check(self::visible($p,$a)&&(isset($p['pending'])?
            Sales::active($p['tenant'],$p['pending']['offer_id']):self::current($p)),404);
        $releases=[];
        $rows=array_values($p['versions']);if(isset($p['pending']))$rows[]=$p['pending'];
        foreach(array_reverse($rows) as $row){
            $ready=isset($p['versions'][$row['revision']]);
            $approval=$row['approval']??self::approve($row);
            $releases[]=['revision'=>$row['revision'],'ready'=>$ready,'at'=>$row['at'],'native'=>$row['native']]+$approval;
        }
        return ['slug'=>$slug,'releases'=>$releases,'archived'=>$p['archived'],'domain'=>$p['domain'],
            'seller'=>$p['seller'],'events'=>$p['events'],'url'=>self::url($slug)];
    }
    private static function domain(string $name):void {
        Studio::check(strlen($name)<=245&&preg_match('/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/D',$name));
        $blocked=['local','internal','localhost','szybkawycena.pl','application.pl','wdrozenie.pl','personauth.com'];
        foreach(origins() as $url)$blocked[]=parse_url($url,PHP_URL_HOST);
        foreach($blocked as $domain)Studio::check($domain!==$name&&!str_ends_with($name,'.'.$domain));
    }
    private static function proof(string $name,array $proof):bool {
        if(($proof['domain']??'')!==$name||$proof['expires']<=time())return false;
        Studio::check(getenv('SW_VERIFY_DNS')==='1'&&function_exists('dns_get_record'),503,'Weryfikacja DNS wyłączona. Włącz SW_VERIFY_DNS na hostingu z obsługą rekordów TXT.');
        $answers=@dns_get_record('_dsllm.'.$name.'.',DNS_TXT);
        foreach($answers?:[] as $record)if(hash_equals($proof['digest'],hash('sha256',$record['txt']??'')))return true;
        return false;
    }
    public static function control(?array $actor,string $slug,array $body):array {
        $op=$body['action']??null;
        $saleChange=in_array($op,['transfer','accept','revoke'],true);
        $a=require_actor($actor,$saleChange?'business':'admin');Studio::recent($a);
        Studio::guard($a,$saleChange?'deployments.read':'deployments.write');
        $extra=match($op){
            'archive','restore','retry','revoke'=>[],'transfer'=>['receiver'],'accept'=>['token'],'native'=>['version'],
            'domain_challenge','domain_verify','domain_remove'=>['domain'],'rollback'=>['target'],
            default=>fail(422,'Nieznane polecenie.')
        };
        Studio::params($body,['action','revision',...$extra]);
        Studio::check(is_int($body['revision'])&&$body['revision']>=1);
        $pilots=self::pilots();
        return store_update(self::KEY,function(array &$db)use($pilots,$body,$slug,$op,$a){
            if(!isset($db['projects'][$slug])&&isset($pilots[$slug]))$db['projects'][$slug]=$pilots[$slug];
            Studio::check(isset($db['projects'][$slug]),404);
            $p=&$db['projects'][$slug];$revision=$body['revision'];
            if($op==='accept'){
                $invite=$p['invite']??[];
                Studio::check($p['tenant']===Studio::tenant($a)&&$invite&&$invite['receiver']===$a['sub']&&
                    $invite['org']===($a['org_id']??null)&&$invite['expires']>time()&&is_string($body['token'])&&
                    hash_equals($invite['hash'],hash('sha256',$body['token'])),403,'Zaproszenie nie jest ważne.');
            }else Studio::check(self::visible($p,$a),404);
            Studio::check($p['archived']===($op==='restore'),409,'Sprawdź stan archiwum.');
            $row=$p['pending']??self::latest($p);
            Studio::check($revision===$row['revision'],409,'Wersja zmieniona.');
            if($op==='retry'){
                if(isset($p['pending']))return self::activate($p,$a);
                Studio::check(!isset($row['pilot'])&&self::current($p),409);return self::receipt($row);
            }
            Studio::check(!isset($p['pending'])&&self::current($p),409,'Zakończ publikację lub sprawdź płatność.');
            $result=['action'=>$op,'slug'=>$slug,'revision'=>$revision];
            switch($op){
                case 'archive': case 'restore':
                    $p['archived']=$op==='archive';unset($p['invite']);$result['archived']=$p['archived'];break;
                case 'rollback':
                    $target=$body['target'];
                    Studio::check(is_int($target)&&$target<$revision&&$revision<999999&&isset($p['versions'][$target]));
                    $draft=$p['versions'][$target];
                    Studio::check($draft['approval']===self::approve($draft),409,'Niezgodne dane wydania.');
                    $draft['revision']=$revision+1;$draft['at']=gmdate('c');$draft['origin']=origin('szybkawycena');
                    $draft['approval']=self::approve($draft);$p['pending']=$draft;
                    self::event($p,$a,$op,$revision+1);return self::activate($p,$a);
                case 'native':
                    Studio::check($body['version']==='34.0.0'&&StudioPackages::isNative($row)&&$p['domain']==='',409,'Brak zgodnych instalatorów dla tej marki i domeny.');
                    $files=StudioPackages::nativeFiles($slug);
                    $result['manifest']=['slug'=>$slug,'version'=>$body['version'],'files'=>array_map(fn($v)=>hash('sha256',$v),$files),
                        'signed_release'=>($row['approval']??self::approve($row))['signature']];
                    $p['versions'][$revision]['native']=true;break;
                case 'transfer':
                    $receiver=Studio::text($body['receiver'],128);
                    Studio::check($receiver!==$a['sub']&&!empty($a['org_id'])&&preg_match('/^[a-zA-Z0-9_.:@-]+$/D',$receiver));
                    $result['token']=bin2hex(random_bytes(32));$result['expires']=time()+600;
                    $p['invite']=['receiver'=>$receiver,'org'=>$a['org_id'],'expires'=>$result['expires'],'hash'=>hash('sha256',$result['token'])];break;
                case 'accept':
                    $p['seller']=$a['sub'];unset($p['invite']);break;
                case 'revoke':
                    $p['seller']=$p['owner'];unset($p['invite']);break;
                case 'domain_challenge':
                    $domain=Studio::text($body['domain'],245);self::domain($domain);
                    $result['name']='_dsllm.'.$domain;$result['txt']='dsllm='.bin2hex(random_bytes(32));$result['expires']=time()+3600;
                    $p['challenge']=['domain'=>$domain,'expires'=>$result['expires'],'digest'=>hash('sha256',$result['txt'])];break;
                case 'domain_verify':
                    $domain=Studio::text($body['domain'],245);self::domain($domain);
                    Studio::check(self::proof($domain,$p['challenge']??[]),409,'Brak aktualnego potwierdzenia TXT.');
                    foreach($db['projects'] as $s=>$other)Studio::check($s===$slug||$other['domain']!==$domain,409,'Ta domena jest już przypisana.');
                    $p['domain']=$domain;unset($p['challenge']);
                    $result['republish']=true;$result['hosting_required']=true;break;
                case 'domain_remove':
                    Studio::check($p['domain']!==''&&$body['domain']===$p['domain'],409);
                    $p['domain']='';unset($p['challenge']);$result['republish']=true;break;
            }
            self::event($p,$a,$op,$revision);return $result;
        });
    }
}
