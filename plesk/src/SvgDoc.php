<?php
declare(strict_types=1);
/** SVGDoc Studio v2: strict passive import, trusted local active export and sealed server records. */
final class SvgDoc {
    private const MARK='<metadata id="dsllm-signature">';
    private const OPEN='<metadata id="svgdoc-collection">';
    private const AAD='SVGDoc/collection/v1';
    private const KEYS=['title','category','tags','modules','fields','columns','tasks','protection'];
    private const FIRST=['DOCUMENT SVGDOC','VERSION 2','LANGUAGE PL','MODE STRICT','PURPOSE "Przenośny dokument SVGDoc"','POLICY "svgdoc.studio/v1"','PROFILE ARTIFACT'];
    private const LAST=['END','RULE BUILD TYPE REQUIRED','WHEN INPUT.VALID = 1','DO ALLOW "assemble"'];
    public static function initial():array{return ['fields'=>[],'rows'=>[],'notes'=>'','tasks'=>[],'timeline'=>[],'chat'=>[]];}
    private static function check(bool $ok):void{if(!$ok)fail(422,'Nieprawidłowy dokument SVGDoc.','SVG_FORMAT');}
    private static function b64(string $s):string{
        $b=base64_decode($s,true); self::check($b!==false&&base64_encode($b)===$s);return $b;
    }
    private static function pair():string{return sodium_crypto_sign_seed_keypair(secret('sign:svgdoc:34'));}
    public static function issuer():array{
        $pk=sodium_crypto_sign_publickey(self::pair());
        return ['publicKey'=>base64_encode($pk),'fingerprint'=>hash('sha256',$pk)];
    }
    public static function sign(string $svg):string{
        self::check(str_ends_with($svg,'</svg>')&&!str_contains($svg,self::MARK));
        $sig=sodium_crypto_sign_detached($svg,sodium_crypto_sign_secretkey(self::pair()));
        $obj=['schema'=>'dsllm.signature/1','publicKey'=>self::issuer()['publicKey'],'signature'=>base64_encode($sig)];
        return substr($svg,0,-6).self::MARK.base64_encode(json_data($obj)).'</metadata></svg>';
    }
    private static function stripped(string $s,bool $local):string{
        $offset=strpos($s,self::MARK);
        if($offset===false&&!$local&&!str_contains($s,'dsllm-signature'))return $s;
        self::check($offset!==false&&strlen($s)-$offset<1024&&str_ends_with($s,'</metadata></svg>')&&substr_count($s,self::MARK)===1);
        $meta=json_decode(self::b64(substr($s,$offset+strlen(self::MARK),-strlen('</metadata></svg>'))),true,6,JSON_THROW_ON_ERROR);
        self::check(($meta['schema']??'')==='dsllm.signature/1'&&count($meta)===3);
        $pk=self::b64($meta['publicKey']);$sig=self::b64($meta['signature']);
        $body=substr($s,0,$offset).'</svg>';
        self::check(strlen($pk)===32&&strlen($sig)===64&&(!$local||hash_equals(self::issuer()['publicKey'],$meta['publicKey']))&&sodium_crypto_sign_verify_detached($sig,$body,$pk));
        return $body;
    }
    public static function verify(string $s):string{return self::stripped($s,true);}
    private static function name(string $s):void{
        self::check($s!==''&&mb_strlen($s)<=128&&!preg_match('~[/:*?"<>|\\\\\x00-\x1f\x7f-\x9f\x{2028}-\x{202e}\x{2066}-\x{2069}]|[. ]$|^(con|nul|prn|aux|com\d|lpt\d)(\.|$)~iuD',$s));
    }
    private static function policy(array $p):string{
        $lines=self::FIRST;self::check(count($p)===8);
        foreach(self::KEYS as $k){
            self::check(array_key_exists($k,$p));$lines[]='  '.strtoupper($k).' = '.json_data($p[$k]);
        }
        return implode("\n",array_merge($lines,self::LAST))."\n";
    }
    private static function parse(string $dsl):array{
        self::check(strlen($dsl)<16384);
        $lines=array_map('trim',explode("\n",trim($dsl)));
        self::check(count($lines)===19&&array_slice($lines,0,7)===self::FIRST&&array_slice($lines,-4)===self::LAST);
        $p=[];
        foreach(self::KEYS as $i=>$k){
            $prefix=strtoupper($k).' = ';
            self::check(str_starts_with($lines[$i+7],$prefix));
            $p[$k]=json_decode(substr($lines[$i+7],strlen($prefix)),true,16,JSON_THROW_ON_ERROR);
        }
        return $p;
    }
    private static function validate(array $p,array $s,array $files,bool $stored):void{
        self::name($p['title']); self::check($p['protection']===($stored?'sealed':'public')&&is_string($p['category'])&&mb_strlen($p['category'])<=36);
        self::check(count($s)===6&&strlen(json_data($s))<=524288&&is_string($s['notes']));
        foreach(['tags'=>8,'modules'=>7,'fields'=>24,'columns'=>12,'tasks'=>48] as $k=>$max){
            self::check(is_array($p[$k])&&array_is_list($p[$k])&&count($p[$k])<=$max);
            foreach($p[$k] as $v)self::check(is_string($v)&&mb_strlen($v)<=160);
        }
        self::check(!array_diff($p['modules'],['form','checklist','table','files','notes','timeline','chat']));
        foreach(['rows'=>count($p['columns']),'timeline'=>3,'chat'=>3] as $k=>$size){
            self::check(is_array($s[$k])&&array_is_list($s[$k])&&count($s[$k])<=300);
            foreach($s[$k] as $row){
                self::check(is_array($row)&&array_is_list($row)&&count($row)===$size);
                foreach($row as $v)self::check(is_string($v)&&mb_strlen($v)<=65536);
            }
        }
        foreach(['fields','tasks'] as $k){
            self::check(is_array($s[$k])&&array_is_list($s[$k])&&count($p[$k])===count($s[$k]));
            foreach($s[$k] as $v)self::check($k==='tasks'?is_bool($v):is_string($v));
        }
        self::check(count($files)<=32&&(!$files||in_array('files',$p['modules'],true)));
        $n=0;
        foreach($files as $name=>$value){
            self::name((string)$name);self::check(!in_array($name,['svgdoc.policy','svgdoc-state.json'],true)&&is_string($value)); $n+=strlen($value);
        }
        self::check($n<=($stored?40:12)*1048576);
    }
    private static function create(array $p,array $s,array $files,?string $key):string{
        $stored=$key!==null; self::validate($p,$s,$files,$stored);
        $id=$stored?substr(hash('sha256',$key),0,32):bin2hex(random_bytes(16));
        $model=['schema'=>'svgdoc.collection/1','id'=>$id,'title'=>$p['title'],'files'=>[],'signatures'=>[]];
        $all=['svgdoc.policy'=>self::policy($p),'svgdoc-state.json'=>json_data($s)]+$files;
        $date=gmdate('Y-m-d\TH:i:s.000\Z');
        foreach($all as $name=>$bytes){
            $model['files'][]=['name'=>(string)$name,'id'=>substr(hash('sha256',$id.':'.$name),0,32),'versions'=>[[
                'date'=>$date,'sha256'=>hash('sha256',$bytes),'data'=>base64_encode($bytes)]]];
        }
        $json=json_data($model); unset($model);
        self::check(strlen($json)<=($stored?60:20)*1048576);
        $zip=gzencode($json,2);unset($json);
        if($stored){
            [, $salt,$dk]=volume();$iv=random_bytes(12);
            $cipher=openssl_encrypt($zip,'aes-256-gcm',$dk,OPENSSL_RAW_DATA,$iv,$tag,self::AAD);
            self::check(is_string($cipher)&&strlen($tag)===16);
            $token='SDC1.'.base64_encode($salt.$iv.$cipher.$tag);
        }else $token='SDPUBLIC1.'.base64_encode($zip);
        $title=h($stored?'Dokument chroniony':$p['title']);
        $out='<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" role="application"><title>'.$title.'</title>'.self::OPEN.$token.'</metadata>';
        if(!$stored)$out.='<metadata id="reader">'.trim(file_get_contents(APP_ROOT.'/resources/ui/reader.b64')).'</metadata>';
        $caption=$stored?'Zaszyfrowany dokument serwera':'Otwórz w karcie przeglądarki';
        $out.='<svg width="100%" height="100%" viewBox="0 0 760 340"><rect width="760" height="340" rx="26" fill="#103f35"/><g fill="#e1fff0" font-family="system-ui,sans-serif"><text x="38" y="58" font-size="16">SVGDoc   /   DSLLM 34</text><text x="38" y="150" font-size="28">'.h(mb_substr(html_entity_decode($title,ENT_QUOTES),0,35)).'</text><text x="38" y="265" font-size="19">'.$caption.'</text></g></svg>';
        return $out.($stored?'</svg>':trim(file_get_contents(APP_ROOT.'/resources/ui/bootstrap.svgpart')));
    }
    private static function decode(string $svg,?string $key):array{
        $stored=$key!==null;
        self::check(strlen($svg)<($stored?85000000:28000000)&&str_starts_with($svg,'<svg')&&str_ends_with($svg,'</svg>'));
        $raw=self::stripped($svg,$stored);
        self::check(substr_count($raw,self::OPEN)===1);
        $a=strpos($raw,self::OPEN)+strlen(self::OPEN);$b=strpos($raw,'</metadata>',$a);self::check($b!==false);
        $t=substr($raw,$a,$b-$a);
        self::check(str_starts_with($t,$stored?'SDC1.':'SDPUBLIC1.'));
        $zip=self::b64(substr($t,$stored?5:10));unset($t);
        if($stored){
            [, $salt,$dk]=volume();self::check(strlen($zip)>44&&hash_equals($salt,substr($zip,0,16)));
            $zip=openssl_decrypt(substr($zip,28,-16),'aes-256-gcm',$dk,OPENSSL_RAW_DATA,substr($zip,16,12),substr($zip,-16),self::AAD);
            self::check(is_string($zip));
        }
        $expanded=@gzdecode($zip,($stored?60:20)*1048576);self::check(is_string($expanded));
        $col=json_decode($expanded,true,16,JSON_THROW_ON_ERROR);unset($expanded);
        self::check($col['schema']==='svgdoc.collection/1'&&$col['signatures']===[]&&count($col['files'])<=34&&preg_match('/^[0-9a-f]{32}$/D',$col['id'])===1);
        if($stored)self::check($col['id']===substr(hash('sha256',$key),0,32));
        $files=[];$ids=[];
        foreach($col['files'] as $item){
            self::check(is_string($item['name'])&&!isset($ids[$item['id']])&&!isset($files[$item['name']])&&count($item['versions'])===1);
            $v=$item['versions'][0];$data=self::b64($v['data']);
            self::check(hash_equals(hash('sha256',$data),$v['sha256']));
            $files[$item['name']]=$data;$ids[$item['id']]=true;
        }
        $p=self::parse($files['svgdoc.policy']);$s=json_decode($files['svgdoc-state.json'],true,16,JSON_THROW_ON_ERROR);
        self::check($col['title']===$p['title']);
        unset($files['svgdoc.policy'],$files['svgdoc-state.json']);self::validate($p,$s,$files,$stored);
        return [$p,$s,$files];
    }
    public static function assemble(array $p,array $s,array $files=[]):string{return self::create($p,$s,$files,null);}
    public static function unpack(string $svg):array{
        try{return self::decode($svg,null);}catch(Throwable){fail(422,'Sprawdź profil, załączniki oraz podpis SVGDoc.');}
    }
    public static function snapshot(string $key,array $data):string{
        $p=['title'=>'Dane aplikacji','category'=>'DSLLM','tags'=>['dsllm34'],'modules'=>['files'],'fields'=>[],'columns'=>[],'tasks'=>[],'protection'=>'sealed'];
        return self::sign(self::create($p,self::initial(),['rekord.json'=>json_data($data)],$key));
    }
    public static function restore(string $key,string $svg):array{
        [,,$files]=self::decode($svg,$key);
        return json_decode($files['rekord.json'],true,96,JSON_THROW_ON_ERROR);
    }
}
