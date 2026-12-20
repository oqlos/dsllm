<?php
declare(strict_types=1);

/** Trusted, externally built shells. Never execute submitted code on the hosting server. */
final class StudioPackages {
    private const DER_FINGERPRINT='2cce5932f526bd8f5dc7245c9d296397a477f96f079d6e3e909b353881b4bb6b';
    public const MIMES=[
        'index.html'=>'text/html; charset=utf-8','config.json'=>'application/json',
        'sw.js'=>'text/javascript; charset=utf-8','app.js'=>'text/javascript; charset=utf-8',
        'manifest.webmanifest'=>'application/manifest+json','app.css'=>'text/css; charset=utf-8',
        'icon-192.png'=>'image/png','icon-512.png'=>'image/png'
    ];
    private static function file(string $name,int $limit=16000000):string {
        $path=APP_ROOT.'/releases/'.$name;
        Studio::check(is_file($path)&&realpath($path)===$path&&filesize($path)<=$limit,503,'Brakuje pliku wydania.');
        $data=file_get_contents($path);Studio::check(is_string($data),503);return $data;
    }
    private static function staticAsset(string $template,string $name):string {
        Studio::check(in_array($template,Studio::PROFILES,true)&&isset(self::MIMES[$name]),404);
        $bytes=self::file($template.'/app/'.$name,2000000);
        $expected=Studio::resource('pwa-integrity')[$template][$name]??'';
        Studio::check(hash_equals($expected,hash('sha256',$bytes)),409,'Zmieniony plik aplikacji.');
        return $bytes;
    }
    public static function shipped(string $slug):array {
        return json_decode(self::staticAsset($slug,'config.json'),true,32,JSON_THROW_ON_ERROR);
    }
    public static function isNative(array $row):bool {
        if(Studio::PROFILES[$row['plan']]!==$row['slug'])return false;
        $cfg=self::shipped($row['slug']);
        return $cfg['name']===$row['name']&&strtolower($row['color'])===strtolower($cfg['color'])&&$cfg['origin']===($row['origin']??'');
    }
    public static function manifest(string $slug):array {
        Studio::check(in_array($slug,Studio::PROFILES,true),404);
        $pem=self::file('public.test.pem',350);
        $der=base64_decode(implode('',array_slice(explode("\n",trim($pem)),1,-1)),true);
        Studio::check(is_string($der)&&strlen($der)===44&&hash_equals(self::DER_FINGERPRINT,hash('sha256',$der)),409,'Obcy wydawca aplikacji.');
        $raw=self::file($slug.'/manifest.release.json',16384);
        $signature=base64_decode(trim(self::file($slug.'/release.sig',120)),true);
        Studio::check(is_string($signature)&&strlen($signature)===64&&sodium_crypto_sign_verify_detached($signature,$raw,substr($der,-32)),409,'Nieprawidłowy podpis.');
        $m=json_decode($raw,true,32,JSON_THROW_ON_ERROR);
        Studio::check($m['schema']==='dsllm/release.v34'&&$m['test_only']===true&&$m['version']==='34.0.0'&&$m['slug']===$slug&&$m['origin']==='https://szybkawycena.pl'&&$m['shop']===$m['origin'].'/zakupy/'.$slug&&$m['signer_sha256']===self::DER_FINGERPRINT,409);
        Studio::check(hash_equals($m['profile_sha256'],hash('sha256',self::staticAsset($slug,'config.json'))),409);
        Studio::params($m['artifacts'],['apk','exe','deb','pwa','svgdoc']);
        return $m;
    }
    private static function artifact(string $slug,array $m,string $kind):string {
        $desc=$m['artifacts'][$kind];$name=$desc['file'];
        Studio::check((bool)preg_match('/^'.preg_quote($slug,'/').'[A-Za-z0-9._-]{1,100}$/D',$name),409);
        $data=self::file($slug.'/'.$name);
        Studio::check($desc['size']===strlen($data)&&hash_equals($desc['sha256'],hash('sha256',$data)),409,'Zmieniony plik pakietu.');
        return $data;
    }
    public static function nativeFiles(string $slug):array {
        $manifest=self::manifest($slug);$files=[];
        foreach($manifest['artifacts'] as $kind=>$info)$files[$info['file']]=self::artifact($slug,$manifest,$kind);
        foreach(['release.sig','manifest.release.json'] as $name)$files[$name]=self::file($slug.'/'.$name);
        foreach(['public.test.pem','authenticode.test.pem'] as $name)$files[$name]=self::file($name,65536);
        return $files;
    }
    public static function profile(array $row):array {
        $cfg=self::shipped(Studio::PROFILES[$row['plan']]);
        return array_replace($cfg,array_intersect_key($row,array_flip(['slug','name','color','origin'])));
    }
    private static function custom(array $row):array {
        $template=Studio::PROFILES[$row['plan']];$base=self::shipped($template);$cfg=self::profile($row);$assets=[];
        foreach(self::MIMES as $name=>$_)$assets[$name]=self::staticAsset($template,$name);
        $assets['config.json']=json_data($cfg);
        $assets['index.html']=strtr($assets['index.html'],[$base['name']=>h($cfg['name']),$base['color']=>$cfg['color']]);
        $web=json_decode($assets['manifest.webmanifest'],true,16,JSON_THROW_ON_ERROR);
        $web['name']=$web['short_name']=$cfg['name'];$web['theme_color']=$cfg['color'];$assets['manifest.webmanifest']=json_data($web);
        $script=$assets['app.js'];
        Studio::check(str_starts_with($script,'window.WL25=')&&str_contains($script,"c.origin+'/zakupy/'+c.slug"),409,'Niezgodna wersja szablonu.');
        $parts=explode("\n",$script,4);
        Studio::check(count($parts)===4&&str_starts_with($parts[2],'window.DEFAULT22=')&&str_ends_with($parts[2],';'),409);
        $defaults=json_decode(substr($parts[2],strlen('window.DEFAULT22='),-1),true,64,JSON_THROW_ON_ERROR);
        $defaults['brand']=array_replace($defaults['brand'],['color'=>$cfg['color'],'name'=>$cfg['name']]);
        $parts[0]='window.WL25='.json_data($cfg).';';
        $parts[2]='window.DEFAULT22='.json_data($defaults).';';
        $script=implode("\n",$parts);
        // Custom sites have their own retail API. The canonical sites retain the v34 commerce adapter.
        $script=str_replace(["c.origin+'/zakupy/'+c.slug","'/api/p1/commerce/'+c.slug+'/catalog'","const book=await r.json();"],
            ["c.origin+'/shop/'+c.slug","'/api/p1/shops/'+c.slug","const book=await r.json();book.items=book.items.map(t=>({...t,price_grosz:t.amount_minor}));"],$script);
        $script=str_replace("||!Number.isSafeInteger(row.stock)","",$script);
        $script=str_replace("+(row.stock>0?'':' · chwilowo niedostępne')",'',$script);
        $assets['app.js']=$script;
        $hashes=[];
        foreach($assets as $name=>$data)if($name!=='sw.js')$hashes[$name]=hash('sha256',$data);
        $lines=explode("\n",$assets['sw.js']);
        $lines[1]="const prefix='app25/' + self.registration.scope + '/', key=prefix+'".hash('sha256',json_data($hashes))."';";
        $lines[2]='const hashes='.json_data($hashes).',files=Object.keys(hashes);';
        $assets['sw.js']=implode("\n",$lines);
        return $assets;
    }
    public static function web(array $row,string $name):string {
        Studio::check(isset(self::MIMES[$name]),404,'Nie ma takiego zasobu.');
        return self::isNative($row)?self::staticAsset($row['slug'],$name):self::custom($row)[$name];
    }
    /** Inlined mobile application for standalone use from a downloaded SVGDoc. */
    private static function offline(array $assets):string {
        $html=$assets['index.html'];$start=strpos($html,'<link rel="icon"');
        $end=strpos($html,'</script>');
        Studio::check($start!==false&&$end!==false&&$end>$start&&substr_count($html,'</body>')===1,409);
        $html=substr($html,0,$start).'<style>'.$assets['app.css'].'</style>'.substr($html,$end+9);
        $html=str_replace('src="icon-192.png"','src="data:image/png;base64,'.base64_encode($assets['icon-192.png']).'"',$html);
        $script=str_ireplace('</script','<\/script',$assets['app.js']);
        return str_replace('</body>',"<script>window.WL25_OFFLINE=true;\n".$script."\n</script></body>",$html);
    }
    /** Deterministic ZIP with all eight PWA resources and the QR code license. */
    private static function zip(array $files,string $slug):string {
        $license=file_get_contents(APP_ROOT.'/resources/studio/QR-LICENSE.txt');
        Studio::check(is_string($license)&&hash('sha256',$license)==='3b164da0615905521e4e374bad26c540d1647d3d5e0ab45440330a299295fd16',409);
        $files['QR-LICENSE.txt']=$license;
        $data=$directory='';$count=count($files);
        foreach($files as $name=>$raw){
            $file=$name==='QR-LICENSE.txt'?$name:"s/$slug/app/$name";$len=strlen($file);$compressed=gzdeflate($raw,6);$offset=strlen($data);
            $record=pack('vvvvvVVVvv',20,0,8,0,33,crc32($raw),strlen($compressed),strlen($raw),$len,0);
            $data.=pack('V',0x04034b50).$record.$file.$compressed;
            $directory.=pack('Vv',0x02014b50,20).$record.pack('vvvVV',0,0,0,0,$offset).$file;
        }
        return $data.$directory.pack('VvvvvVVv',0x06054b50,0,0,$count,$count,strlen($directory),strlen($data),0);
    }
    public static function pwa(array $row):string {
        $slug=$row['slug'];
        return self::isNative($row)?self::artifact($slug,self::manifest($slug),'pwa'):self::zip(self::custom($row),$slug);
    }
    private static function signedDocument(array $row,array $files,string $category):string {
        $p=['title'=>$row['name'],'category'=>$category,'tags'=>[$row['slug'],'DSLLM'],'modules'=>['form','files','notes'],
            'fields'=>['Marka','Kolor','Wersja'],'columns'=>[],'tasks'=>[],'protection'=>'public'];
        $s=SvgDoc::initial();$s['fields']=[$row['name'],$row['color'],(string)$row['revision']];
        $s['notes']='Wersja demonstracyjna. Zmiana pól tworzy szkic. Wdrożenie wymaga zatwierdzenia aktualnej konfiguracji.';
        return SvgDoc::sign(SvgDoc::assemble($p,$s,$files));
    }
    public static function export(array $row,string $kind,bool $native):string {
        $slug=$row['slug'];
        if($kind==='dsl')return self::web($row,'config.json');
        if($kind==='pwa')return self::pwa($row);
        if($kind==='svgdoc'&&self::isNative($row))return self::artifact($slug,self::manifest($slug),'svgdoc');
        $files=['config.json'=>self::web($row,'config.json'),$slug.'-pwa.zip'=>self::pwa($row)];
        if($kind==='svgdoc'){
            $files['offline.html']=self::offline(self::custom($row));
            return self::signedDocument($row,$files,'Aplikacja PWA');
        }
        if($native){
            Studio::check(self::isNative($row)&&!empty($row['native']),409,'Wersja nie zawiera instalatorów.');
            $files+=self::nativeFiles($slug);
        }else $files[$slug.'.svgdoc.svg']=self::export($row,'svgdoc',false);
        $files['projekt.json']=json_data(['schema'=>'application.release-share/34','slug'=>$slug,'revision'=>$row['revision'],
            'plan'=>$row['plan'],'profile'=>self::profile($row),'files'=>array_map(fn($v)=>hash('sha256',$v),$files)]);
        return self::signedDocument($row,$files,'Wydanie firmy');
    }
}
