<?php
declare(strict_types=1);

/** Validated per-tenant policy, never a PHP evaluator or an arbitrary connector. */
final class StudioDsl {
    private const MAP=['wdrozenia'=>['wdrozenie.pl','wdrozenie','portal'],'application'=>['application.pl','application-pl','studio'],'szybkawycena'=>['szybkawycena.pl','szybkawycena','platform']];
    private const OPS=['roadmap'=>['GET','flow.read','Pokaż plan działania'],'check'=>['POST','flow.read','Sprawdź kolejność kroków'],'requests'=>['GET','flow.request','Wyświetl własne zgłoszenia'],'submit'=>['POST','flow.request','Zapisz prywatne zgłoszenie dotyczące kroku']];
    private const NAMES=['stats'=>'statyst','contracts'=>'umow','links'=>'link','media'=>'medi','offers'=>'ofert','invoices'=>'faktur','payments'=>'platn','settlements'=>'rozlicz','versions'=>'wersj','deployments'=>'wdrozen','integrations'=>'integrac','projects'=>'projekt','business'=>'firm','orders'=>'zamow','idea'=>'pomys','project'=>'projekt','quote'=>'wycen','payment'=>'platn','invoice'=>'faktur','contract'=>'umow','build'=>'budow','integration'=>'integrac','release'=>'wydani','order'=>'zamow','receipt'=>'odbior','referral'=>'polecen','settlement'=>'rozliczen','scope'=>'zakres'];
    private const DENY=['admin','core','settings','auth','shell','login','logout','config','explain'];
    private static function key(string $tenant):string {return 'studio/dsl/'.site().'/'.$tenant;}
    private static function base(string $tenant):array {
        Studio::check(isset(self::MAP[site()]),404);
        return Studio::resource(site())+['tenant'=>$tenant,'revision'=>1];
    }
    private static function snapshot(array $data,string $tenant,?int $version=null):array {
        $versions=$data['versions']??[];
        $version??=count($versions)?:1;
        if(!$versions&&$version===1)return self::base($tenant);
        $row=$versions[$version-1]??null;
        Studio::check((bool)$row,404,'Nie ma takiej wersji.');
        Studio::check(hash_equals($row['sha'],hash('sha256',json_data($row['profile']))),409,'Niespójna konfiguracja.');
        return $row['profile'];
    }
    public static function full(string $tenant,?int $revision=null):array {
        return self::snapshot(store_read(self::key($tenant)),$tenant,$revision);
    }
    private static function version(array $profile,string $owner,string $note):array {
        return ['revision'=>$profile['revision'],'at'=>gmdate('c'),'by'=>$owner,'note'=>$note,'sha'=>hash('sha256',json_data($profile)),'profile'=>$profile];
    }
    private static function listCheck(mixed $v,int $limit=32):void {
        Studio::check(is_array($v)&&array_is_list($v)&&count($v)<=$limit);
    }
    private static function sequence(array $steps):array {
        $nodes=array_column($steps,null,'id');$result=[];
        while($nodes){
            $ready=null;
            foreach($nodes as $id=>$step){
                if(array_intersect($step['requires'],array_keys($nodes)))continue;
                if($ready===null||$nodes[$ready]['priority']>$step['priority'])$ready=$id;
            }
            Studio::check($ready!==null,422,'Zależności kroków tworzą cykl.');
            $result[]=$nodes[$ready];unset($nodes[$ready]);
        }
        return $result;
    }
    public static function validate(array $c,string $tenant,int $revision):array {
        $base=self::base($tenant);
        $c+=['tenant'=>$tenant,'revision'=>$revision];
        Studio::params($c,array_keys($base));
        Studio::check($c['schema']==='dsllm.app/1'&&$c['platform']===site());
        Studio::check($c['revision']===$revision&&$c['tenant']===$tenant,409,'Profil należy do innej firmy lub wersji.');
        $c['name']=Studio::text($c['name']);$c['tagline']=Studio::text($c['tagline'],450);
        Studio::check(is_string($c['color'])&&preg_match('/^#[a-fA-F0-9]{6}$/D',$c['color']));
        Studio::check(is_array($c['roles']));
        Studio::params($c['roles'],array_keys($base['roles']));
        $caps=[];
        foreach($c['roles'] as $role=>$rights){
            self::listCheck($rights,64);
            foreach($rights as $right) Studio::check(is_string($right)&&in_array($right,$base['roles'][$role],true),422,'Przekroczono uprawnienia roli.');
            Studio::check(count(array_unique($rights))===count($rights)&&in_array('home.read',$rights,true));
            if($role==='admin')Studio::check(!array_diff($base['roles']['admin'],$rights),422,'Zachowaj pełne prawa administratora.');
            $caps=array_merge($caps,$base['roles'][$role]);
        }
        foreach(['tabs','steps','api'] as $section){
            self::listCheck($c[$section],$section==='api'?20:32);
            $fixed=array_column($base[$section],null,'id');
            $seen=[];
            foreach($c[$section] as $entry){
                Studio::check(is_array($entry));Studio::params($entry,array_keys($base[$section][0]));
                $id=$entry['id'];
                Studio::check(is_string($id)&&preg_match('/^[a-z][a-z0-9-]{0,40}$/D',$id)&&!isset($seen[$id]));
                $seen[$id]=true;
                if($section==='api'){
                    Studio::check(!in_array($id,self::DENY,true)&&is_string($entry['action'])&&isset(self::OPS[$entry['action']]));
                    continue;
                }
                Studio::text($entry['label']);
                if(isset($fixed[$id]))Studio::check($entry['capability']===$fixed[$id]['capability']);
                if($section==='tabs'){
                    Studio::check(isset($fixed[$id])&&is_bool($entry['enabled'])&&($entry['enabled']||!in_array($id,['home','settings'],true)));
                    continue;
                }
                Studio::check($entry['capability']!=='core.admin'&&in_array($entry['capability'],$caps,true)&&is_int($entry['priority'])&&$entry['priority']>=1&&$entry['priority']<=5);
                Studio::text($entry['description'],450);Studio::text($entry['risk'],450);
                self::listCheck($entry['requires']);
                foreach($entry['requires'] as $dep) Studio::check(is_string($dep));
                Studio::check(!array_diff($fixed[$id]['requires']??[],$entry['requires'])&&count(array_unique($entry['requires']))===count($entry['requires']));
            }
            if($section!=='api')Studio::check(!array_diff_key($fixed,$seen),422,'Brak wymaganych pól profilu.');
        }
        $steps=array_column($c['steps'],null,'id');
        foreach($steps as $entry)Studio::check(!array_diff($entry['requires'],array_keys($steps)));
        self::sequence($c['steps']);
        if(site()==='wdrozenia'){
            $available=[];
            foreach(['referral','quote','contract','invoice','payment','settlement'] as $step){
                Studio::check(!array_diff($steps[$step]['requires'],$available),409,'Sprawdź kolejność sprzedaży.');
                $available[]=$step;
            }
        }
        return $c;
    }
    private static function projected(array $cfg,string $role):array {
        $allowed=$cfg['roles'][$role]??[];unset($cfg['roles']);
        Studio::check(in_array('home.read',$allowed,true),403);
        $cfg['capabilities']=$allowed;
        $cfg['tabs']=array_values(array_filter($cfg['tabs'],fn($tab)=>$tab['enabled']&&in_array($tab['capability'],$allowed,true)));
        $cfg['steps']=array_map(fn($s)=>$s+['allowed'=>in_array($s['capability'],$allowed,true)],self::sequence($cfg['steps']));
        $api=[];
        foreach($cfg['api'] as $op){
            [$method,$capability,$summary]=self::OPS[$op['action']];
            if(in_array($capability,$allowed,true))$api[]=$op+compact('method','capability','summary')+['path'=>'/api/apps/'.site().'/actions/'.$op['id']];
        }
        $cfg['api']=$api;
        [$domain,$org,$repo]=self::MAP[site()];$tenant=$cfg['tenant'];$path="$domain/$org/$repo/$tenant";
        return $cfg+['scope'=>'scope://'.$path,'service'=>'service://'.$path.'/api','urn'=>"urn:dsllm:$org:$repo:$tenant:profile"];
    }
    private static function plain(string $text):string {
        return strtolower(strtr($text,['ą'=>'a','ć'=>'c','ę'=>'e','ł'=>'l','ń'=>'n','ó'=>'o','ś'=>'s','ż'=>'z','ź'=>'z','Ą'=>'a','Ć'=>'c','Ę'=>'e','Ł'=>'l','Ń'=>'n','Ó'=>'o','Ś'=>'s','Ż'=>'z','Ź'=>'z']));
    }
    private static function matches(string $text,array $entry):bool{
        foreach([$entry['id'],self::plain($entry['label']),self::NAMES[$entry['id']]??''] as $term)
            if($term!==''&&preg_match('/\b'.preg_quote($term,'/').'/',$text))return true;
        return false;
    }
    private static function propose(string $input,array $current):array {
        $c=$current;
        foreach(preg_split('/[\n;]+|,\s*(?=ukryj|włącz|wyłącz|nazwa|kolor|przenieś|pokaż|zmień|ustaw|priorytet|dodaj api|udostępnij api|usuń api|odbierz|przyznaj|krok |opis )/iu',$input) as $line){
            $line=trim($line);$t=self::plain($line);
            if(preg_match('/^(dodaj|udostepnij) api ([a-z0-9-]+) (jako|dla) ([a-z0-9-]+)$/D',$t,$m)){
                $c['api'][]=['id'=>$m[2],'action'=>$m[4]];continue;
            }
            if(preg_match('/^(usun|wylacz) api ([a-z0-9-]+)$/D',$t,$m)){
                $c['api']=array_values(array_filter($c['api'],fn($row)=>$row['id']!==$m[2]));continue;
            }
            if(preg_match('/\b(kolor|akcent).*?(#[a-f0-9]{6})\b/',$t,$m)){$c['color']=strtoupper($m[2]);continue;}
            if(preg_match('/^(?:(?:ustaw|zmień)\s+)?(?:nazw[ęa]\s+)?(?:zakładki|menu)\s+(.+?)\s+na\s+(.+)$/iuD',$line,$m)){
                $targetTab=self::plain($m[1]);
                foreach($c['tabs'] as $n=>$r)if(self::matches($targetTab,$r)){$c['tabs'][$n]['label']=Studio::text(trim($m[2],'"„” '),80);break;}
                continue;
            }
            if(preg_match('/^(?:(?:ustaw|zmień)\s+)?(nazw[ęa]|opis|hasło powitalne|podtytuł)(?:\s+na)?\s*[:=]?\s+(.+)$/iuD',$line,$m)){
                $c[str_starts_with(self::plain($m[1]),'nazw')?'name':'tagline']=trim($m[2],'" ');continue;
            }
            if(preg_match('/^(odbierz|przyznaj)\s+(?:roli\s+)?(partner|business|customer|guest)\s+([a-z0-9.]+)$/D',$t,$m)){
                $list=$c['roles'][$m[2]];
                $c['roles'][$m[2]]=array_values($m[1]==='odbierz'?array_diff($list,[$m[3]]):array_unique([...$list,$m[3]]));continue;
            }
            if(preg_match('/priorytet(?:em)?\s*(?:na|=|:)?\s*([1-5])\b/',$t,$m)){
                foreach($c['steps'] as $n=>$r)if(self::matches($t,$r))$c['steps'][$n]['priority']=(int)$m[1];
                continue;
            }
            if(preg_match('/^krok ([a-z0-9-]+) (zalezy od|po) ([a-z0-9-]+)$/D',$t,$m)){
                foreach($c['steps'] as $n=>$r)if($r['id']===$m[1]&&!in_array($m[3],$r['requires'],true))$c['steps'][$n]['requires'][]=$m[3];
                continue;
            }
            foreach($c['tabs'] as $n=>$r)if(self::matches($t,$r)){
                if(preg_match('/\b(ukryj|wylacz|usun)\b/',$t))$c['tabs'][$n]['enabled']=false;
                if(preg_match('/\b(pokaz|wlacz|przywroc)\b/',$t))$c['tabs'][$n]['enabled']=true;
                if(preg_match('/poczatek|pierwsz/',$t)){$move=array_splice($c['tabs'],$n,1);array_unshift($c['tabs'],$move[0]);break;}
            }
        }
        self::validate($c,$current['tenant'],$current['revision']);
        $changes=[];
        foreach(['name'=>'Nazwa','color'=>'Kolor','tagline'=>'Opis','roles'=>'Zakres ról','tabs'=>'Zakładki','steps'=>'Etapy','api'=>'Metody API'] as $k=>$label)
            if($current[$k]!==$c[$k])$changes[]=$label.' → '.(is_string($c[$k])?$c[$k]:json_data($c[$k]));
        return ['draft'=>$c,'changes'=>$changes,'revision'=>$c['revision'],'source'=>'rules','text'=>self::explain($c,'dokumentacja')['text']];
    }
    private static function explain(array $cfg,string $q):array {
        $steps=self::sequence($cfg['steps']);$q=self::plain($q);
        $focus=array_values(array_filter($steps,fn($s)=>self::matches($q,$s)))?:$steps;
        $labels=array_column($steps,'label','id');$lines=[$cfg['name'].' · '.$cfg['tagline']];$references=[];
        foreach($focus as $s){
            $lines[]='P'.$s['priority'].' · '.$s['label'].'. '.$s['description'];
            if($s['requires'])$lines[]='Wymaga '.implode(', ',array_map(fn($r)=>$labels[$r],$s['requires'])).'.';
            if(preg_match('/ryzyk|sprawdz|dokumentac|umow/',$q))$lines[]=$s['risk'];
        }
        if(preg_match('/umow|ryzyk|paragraf|punkt |§/u',$q)){
            $type=str_contains($q,'partner')?'partner':(site()==='szybkawycena'?'pilot':'deployment');
            $doc=Studio::resource('risks')[$type];
            $idx=preg_match('/(?:punkt|paragraf|§)\s*(\d+)/u',$q,$m)?(int)$m[1]:null;
            foreach($doc['clauses'] as $n=>$clause){
                if($idx!==null&&$idx!==$n+1)continue;
                $references[]=['source'=>$doc['name'],'version'=>$doc['version'],'point'=>$n+1]+$clause;
                $lines[]='Wzór demonstracyjny · '.$doc['name'].' · '.($n+1).'. '.$clause['title'].'. '.($clause['explanation']??$clause['text']).' '.$clause['risk'];
            }
        }
        return ['text'=>implode("\n",$lines),'revision'=>$cfg['revision'],'steps'=>$focus,'references'=>$references];
    }
    private static function schema(array $cfg):array{
        $prefix='/api/apps/'.site().'/';$paths=[];$ok=['responses'=>['200'=>['description'=>'OK']]];
        foreach(['config','explain','guide.md','openapi.json'] as $op)$paths[$prefix.$op]=['get'=>$ok];
        $paths[$prefix.'explain']['get']['parameters']=[['name'=>'q','in'=>'query','schema'=>['type'=>'string','maxLength'=>1500]]];
        foreach($cfg['api'] as $op){
            $endpoint=['operationId'=>'generated_'.$op['id'],'x-capability'=>$op['capability'],'summary'=>$op['summary']]+$ok;
            if($op['method']==='POST'){
                $schema=$op['action']==='check'?['properties'=>['done'=>['type'=>'array','items'=>['type'=>'string']]]]:['properties'=>['step'=>['type'=>'string'],'message'=>['type'=>'string','maxLength'=>450],'key'=>['type'=>'string','minLength'=>8]],'required'=>['step','message','key']];
                $endpoint['parameters']=[['in'=>'header','name'=>'X-DSLLM','required'=>true,'schema'=>['type'=>'string','enum'=>['1']]]];
                $endpoint['requestBody']=['required'=>true,'content'=>['application/json'=>['schema'=>['type'=>'object','additionalProperties'=>false]+$schema]]];
            }
            $paths[$op['path']]=[strtolower($op['method'])=>$endpoint];
        }
        return ['openapi'=>'3.1.0','info'=>['title'=>$cfg['name'],'version'=>(string)$cfg['revision']],'x-scope'=>$cfg['scope'],'x-service'=>$cfg['service'],'x-resource'=>$cfg['urn'],'paths'=>$paths];
    }
    private static function action(string $op,string $method,array $cfg,?array $actor,array $body):array {
        $act=array_column($cfg['api'],null,'id')[$op]??null;
        Studio::check((bool)$act,404,'Operacja niedostępna.');Studio::check($act['method']===$method,405);
        if($act['action']==='roadmap')return self::explain($cfg,'');
        $ids=array_column($cfg['steps'],'id');
        if($act['action']==='check'){
            Studio::params($body,[],['done']);$done=$body['done']??[];self::listCheck($done);
            foreach($done as $id)Studio::check(in_array($id,$ids,true));
            $ready=[];$blocked=[];
            foreach($cfg['steps'] as $s){
                $missing=array_values(array_diff($s['requires'],$done));$id=$s['id'];
                if(in_array($id,$done,true))Studio::check(!$missing,422,'Najpierw wykonaj kroki poprzedzające.');
                elseif($missing)$blocked[$id]=$missing;else $ready[]=$id;
            }
            return ['ready'=>$ready,'blocked'=>(object)$blocked,'done'=>$done,'simulation'=>true];
        }
        $a=require_actor($actor,'admin','business','customer','partner');
        $key='studio/requests/'.site().'/'.$cfg['tenant'].'/'.hash('sha256',$a['sub']);
        if($act['action']==='requests')return ['items'=>array_slice(array_reverse(array_values(store_read($key))),0,100)];
        Studio::check(empty($a['reviewer']),403);
        Studio::params($body,['step','key','message']);
        Studio::check(in_array($body['step'],$ids,true)&&is_string($body['key'])&&preg_match('/^[A-Za-z0-9_-]{8,80}$/D',$body['key']));
        $message=Studio::text($body['message'],450);
        return store_update($key,function(array &$data)use($cfg,$message,$body){
            $ref='r-'.$body['key'];$old=$data[$ref]??null;
            if($old){
                Studio::check($old['message']===$message&&$old['step']===$body['step'],409);
                return ['id'=>$old['id'],'replayed'=>true];
            }
            $id=bin2hex(random_bytes(16));
            $data[$ref]=['message'=>$message,'id'=>$id,'step'=>$body['step'],'at'=>gmdate('c'),'revision'=>$cfg['revision']];
            return ['id'=>$id,'replayed'=>false];
        });
    }
    public static function route(string $group,string $operation,string $method,array $body,?array $actor):array {
        $tenant=Studio::tenant($actor);
        if($group==='apps'){
            $cfg=self::projected(self::full($tenant),$actor['role']??'guest');
            if(str_starts_with($operation,'actions/'))return self::action(substr($operation,8),$method,$cfg,$actor,$body);
            Studio::check($method==='GET',405);
            if($operation==='config')return $cfg;
            if($operation==='openapi.json')return self::schema($cfg);
            if($operation==='guide.md')respond('# '.self::explain($cfg,'dokumentacja')['text']."\n",'text/markdown; charset=utf-8');
            if($operation==='explain'){
                $q=$_GET['q']??'';Studio::check(is_string($q)&&preg_match('/^.{0,1500}$/usD',$q));
                return self::explain($cfg,$q);
            }
            fail(404,'Nieznana ścieżka.');
        }
        $a=require_actor($actor,'admin');Studio::guard($a,'core.admin');Studio::check(empty($a['reviewer']),403);
        $key=self::key($tenant);
        if($method==='GET'){
            if($operation==='config'){
                $rev=$_GET['revision']??null;
                Studio::check($rev===null||(is_string($rev)&&preg_match('/^[1-9]\d{0,8}$/D',$rev)));
                return self::full($tenant,$rev===null?null:(int)$rev);
            }
            if($operation==='schema')return Studio::resource('schema');
            if($operation==='history'){
                $rows=store_read($key)['versions']??[self::version(self::base($tenant),'system','Profil początkowy')];
                return ['items'=>array_map(fn($row)=>array_diff_key($row,['profile'=>1]),array_slice(array_reverse($rows),0,200))];
            }
        }
        if($method==='POST'&&$operation==='propose'){
            Studio::params($body,['text'],['use_llm','model']);
            Studio::check(is_string($body['text'])&&preg_match('/^.{1,2000}$/usD',$body['text']));
            $cur=self::full($tenant);
            if(($body['use_llm']??false)===true){
                $oqUrl=rtrim((string)(getenv('SW_OQLLM_URL')?:''),'/');
                $oqTok=trim((string)(getenv('SW_OQLLM_TOKEN')?:''));
                $tmGrant=trim((string)(getenv('SW_TELLMESH_GRANT')?:''));
                Studio::check(str_starts_with($oqUrl,'https://')&&($oqTok!==''||$tmGrant!==''),503,'Wybierz lokalne reguły.');
                return self::proposeOqllm($body['text'],$cur,$oqUrl,$oqTok,$tmGrant,is_string($body['model']??null)?$body['model']:'oqlos/system-one-router');
            }
            return self::propose($body['text'],$cur);
        }
        $rollback=$method==='POST'&&$operation==='rollback';
        Studio::check($rollback||($method==='PUT'&&$operation==='config'),404);
        Studio::recent($a);
        Studio::params($body,['revision',$rollback?'target':'draft'],['note']);
        return store_update($key,function(array &$db)use($tenant,$body,$rollback,$a){
            $old=self::snapshot($db,$tenant);
            $rev=$old['revision'];
            Studio::check($rev===$body['revision'],409,'Inna sesja zmieniła profil.');
            if($rollback){
                Studio::check(is_int($body['target'])&&$body['target']>0&&$body['target']<$rev);
                $draft=self::snapshot($db,$tenant,$body['target']);$draft['revision']=$rev;
                $note='Przywrócenie wersji '.$body['target'];
            }else{
                $draft=$body['draft'];$note=Studio::text($body['note']??'Publikacja profilu',450);
            }
            Studio::check(is_array($draft));$next=self::validate($draft,$tenant,$rev);$next['revision']++;
            $db['versions']??=[self::version($old,'system','Profil początkowy')];
            $db['versions'][]=self::version($next,'user-'.substr(hash('sha256',$a['sub']),0,16),$note);
            return $next;
        });
    }
    private static function proposeOqllm(string $text,array $cur,string $oqUrl,string $oqTok,string $tmGrant,string $model):array {
        Studio::check(extension_loaded('curl'),503,'Wybierz lokalne reguły.');
        $ch=curl_init($oqUrl.'/v1/chat/completions');
        Studio::check($ch!==false,503,'Wybierz lokalne reguły.');
        $hdr=['Content-Type: application/json','Accept: application/json'];
        if($oqTok!=='')$hdr[]='Authorization: Bearer '.$oqTok;
        if($tmGrant!=='')$hdr[]='X-TellMesh-Grant: '.$tmGrant;
        $payload=json_data(['model'=>$model,'temperature'=>0.1,'messages'=>[
            ['role'=>'system','content'=>'Zwróć wyłącznie JSON {"commands":["polskie polecenie DSL"]} dla aktualnego profilu StudioDsl.'],
            ['role'=>'user','content'=>"Profil:\n".json_data($cur)."\nPolecenie:\n".$text],
        ]]);
        $raw='';
        curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>$payload,CURLOPT_TIMEOUT=>15,CURLOPT_CONNECTTIMEOUT=>4,
            CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_HTTPHEADER=>$hdr,
            CURLOPT_WRITEFUNCTION=>static function($c,$s)use(&$raw){if(strlen($raw)+strlen($s)>131072)return 0;$raw.=$s;return strlen($s);}]);
        $ok=curl_exec($ch);$code=(int)curl_getinfo($ch,CURLINFO_RESPONSE_CODE);curl_close($ch);
        Studio::check($ok!==false&&$code>=200&&$code<300,502,'Błąd odpowiedzi api.oqllm.com.');
        $content=trim((string)(json_decode($raw,true)['choices'][0]['message']['content']??''));
        $parsed=json_decode($content,true);
        Studio::check(is_array($parsed)&&is_array($parsed['commands']??null),502,'Nieprawidłowy format odpowiedzi OQLLM.');
        $res=self::propose(implode("\n",array_filter($parsed['commands'],'is_string')),$cur);
        $res['source']='oqllm:'.$model;
        return $res;
    }
}
