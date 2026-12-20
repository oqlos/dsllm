<?php
declare(strict_types=1);

/** Maintain consistency between the Studio form and the embedded application.project.v1 model. */
final class ProjectsModel {
    private const MODEL='application.project.json';
    private const MIME=['png'=>'image/png','jpg'=>'image/jpeg','jpeg'=>'image/jpeg','webp'=>'image/webp',
        'pdf'=>'application/pdf','txt'=>'text/plain','md'=>'text/markdown','csv'=>'text/csv','json'=>'application/json',
        'svg'=>'image/svg+xml','dxf'=>'image/vnd.dxf','stl'=>'model/stl','obj'=>'model/obj'];

    public static function stamp(): string {
        return (new DateTimeImmutable('now',new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s.v\Z');
    }

    private static function text(mixed $v,int $limit): bool {
        return is_string($v) && trim($v)!=='' && mb_strlen($v)<=$limit;
    }

    private static function mime(mixed $name): string {
        Projects::need(self::text($name,120) && $name[0]!=='.' && !preg_match('~[\p{C}\p{Zl}\p{Zp}/\\\\:*?"<>|]~u',$name));
        return self::MIME[strtolower(pathinfo($name,PATHINFO_EXTENSION))]??fail(422,'Nieobsługiwany typ załącznika.');
    }

    public static function photo(mixed $name, string $value): void {
        Projects::need(strlen($value)<=4194304,413,'Zdjęcie może mieć do 4 MiB.');
        Projects::need(match (self::mime($name)) {
            'image/png'=>str_starts_with($value,"\x89PNG\r\n\x1a\n"),
            'image/jpeg'=>str_starts_with($value,"\xff\xd8\xff"),
            'image/webp'=>str_starts_with($value,'RIFF') && substr($value,8,4)==='WEBP',
            default=>false
        },422,'Dodaj zdjęcie PNG, JPEG lub WebP.');
    }

    private static function filename(string $name,int $i): string {
        return sprintf('asset-%02d.%s',$i+1,strtolower(pathinfo($name,PATHINFO_EXTENSION)));
    }

    private static function checkTree(array $a): void {
        foreach ($a as $k=>$v) {
            Projects::need(!in_array($k,['__proto__','prototype','constructor'],true));
            if (is_array($v)) self::checkTree($v);
        }
    }

    private static function check(array $a, array $files): array {
        Projects::exact($a,['schema','title','version','document','events','assets']);
        self::checkTree($a);
        Projects::need($a['schema']==='application.project.v1' && self::text($a['title'],100)
            && is_int($a['version']) && $a['version']>=1 && $a['version']<=2147483647);
        foreach (['events','assets'] as $name) Projects::need(is_array($a[$name]) && array_is_list($a[$name]));
        $d=$a['document'];
        Projects::exact($d,['template_id','material','offer_id','params']);
        foreach (['template_id','material','offer_id'] as $key) Projects::need(self::text($d[$key],80));
        Projects::need(is_array($d['params']) && count($d['params'])<=60 && count($a['assets'])<=31);
        foreach ($d['params'] as $k=>$v)
            Projects::need(is_string($k) && preg_match('/^[a-z][a-z0-9_]{0,31}$/D',$k)===1 && is_int($v) && abs($v)<9007199254740992);
        $expected=[self::MODEL=>$files[self::MODEL]];
        $hashes=[];
        $total=0;
        foreach ($a['assets'] as $i=>$asset) {
            Projects::exact($asset,['mime','sha256','name']);
            Projects::need(self::mime($asset['name'])===$asset['mime']);
            $name=self::filename($asset['name'],$i);
            $hash=$asset['sha256'];
            Projects::need(isset($files[$name]) && is_string($hash) && !isset($hashes[$hash])
                && hash('sha256',$files[$name])===$hash,422,'Niezgodna historia załączników.');
            $size=strlen($files[$name]);
            $total+=$size;
            Projects::need($size>0 && $size<=2097152 && $total<=8388608,413,'Maksymalnie 2 MiB na plik i 8 MiB załączników.');
            $expected[$name]=$files[$name];
            $hashes[$hash]=$asset['mime'];
        }
        foreach ($a['events'] as $i=>$e) {
            Projects::need(is_array($e) && ($e['seq']??null)===$i+1 && is_int($e['version']??null) && $e['version']>=1
                && $e['version']<=$a['version'] && self::text($e['kind']??null,60) && preg_match('/^[a-z][a-z0-9_.]*$/D',$e['kind'])===1
                && self::text($e['at']??null,64) && preg_match('/^\d{4}-\d\d-\d\dT.+(?:Z|[+-]\d\d:\d\d)$/D',$e['at'])===1);
            if (in_array($e['kind'],['photo','file'],true)) {
                $mime=self::mime($e['name']??null);
                Projects::need(is_string($e['sha256']??null) && ($hashes[$e['sha256']]??null)===$mime
                    && ($e['kind']!=='photo' || str_starts_with($mime,'image/')));
            } else Projects::need(!isset($e['sha256']) && !isset($e['name']));
            Projects::need(is_string($e['text']??$e['name']??$e['title']??''));
        }
        return $expected;
    }

    private static function state(array $a): array {
        $d=$a['document'];
        $s=SvgDoc::initial();
        $s['fields']=[$a['title'],(string)$a['version'],$d['template_id'],$d['material'],$d['offer_id']];
        foreach ($d['params'] as $key=>$v) $s['rows'][]=[$key,(string)$v];
        foreach (array_slice($a['events'],-300) as $e) {
            $text=$e['text']??$e['name']??$e['title']??'Zapis projektu';
            $s['timeline'][]=[$e['at'],'v'.$e['version'],$e['kind'].' · '.mb_substr($text,0,240)];
        }
        return $s;
    }

    private static function policy(array $a): array {
        $name=trim(preg_replace('~[\p{C}\p{Zl}\p{Zp}/\\\\:*?"<>|]~u',' ',$a['title']));
        $caption=rtrim(mb_substr($name,0,50),'. ');
        return ['title'=>'Projekt v'.$a['version'].' · '.($caption!==''?$caption:'SVGDoc'),
            'category'=>'Projekty','tags'=>['projekt','application'],'modules'=>['form','table','timeline','files'],
            'fields'=>['Projekt','Wersja','Wzór','Materiał','Oferta'],'columns'=>['Parametr','Wartość'],
            'tasks'=>[],'protection'=>'public'];
    }

    public static function sync(array &$p,array &$s,array &$files,array $add=[]): void {
        if (!isset($files[self::MODEL])) {
            foreach ($add as [$name,$bytes]) {
                Projects::need(!isset($files[$name]),422,'Powtórzona nazwa pliku.');
                $files[$name]=$bytes;
            }
            return;
        }
        Projects::need(strlen($files[self::MODEL])<=4194304,413);
        $a=json_decode($files[self::MODEL],true,32,JSON_THROW_ON_ERROR);
        Projects::need(is_array($a));
        $original=self::check($a,$files);
        $newFiles=array_diff_key($files,$original);
        foreach ($newFiles as $name=>$raw) $add[]=[$name,$raw];
        $files=$original;
        $expected=self::policy($a);
        $modules=array_values(array_diff($p['modules'],['notes']));
        Projects::need(array_replace($p,['title'=>$expected['title'],'modules'=>$modules])==$expected);
        $before=self::state($a);
        $d=$a['document'];
        $fields=$s['fields'];
        Projects::need(count($fields)===5 && $fields[1]===(string)$a['version'] && $fields[2]===$d['template_id']
            && self::text($fields[0],100) && self::text($fields[3],80) && self::text($fields[4],80));
        $params=[];
        foreach ($s['rows'] as $row) {
            Projects::need(is_array($row) && count($row)===2 && is_string($row[0]) && is_string($row[1])
                && isset($d['params'][$row[0]]) && !isset($params[$row[0]])
                && preg_match('/^-?(?:0|[1-9][0-9]{0,15})$/D',$row[1])===1,422,'Wymiary projektu wymagają liczb całkowitych.');
            $params[$row[0]]=(int)$row[1];
        }
        Projects::need(count($params)===count($d['params']));
        $n=count($before['timeline']);
        Projects::need(array_slice($s['timeline'],0,$n)===$before['timeline'],422,'Zachowaj wcześniejsze wpisy historii.');
        $comments=array_slice($s['timeline'],$n);
        if ($s['notes']!=='') $comments[]=[self::stamp(),'Klient',$s['notes']];
        $new=array_replace($d,['params'=>$params,'material'=>$fields[3],'offer_id'=>$fields[4]]);
        $changed=$new!=$d || $fields[0]!==$a['title'];
        if ($changed || $comments || $add) {
            $a['document']=$new;
            $a['title']=$fields[0];
            ++$a['version'];
            $event=static function(string $kind,array $extras)use(&$a): void {
                $a['events'][]=$extras+['kind'=>$kind,'seq'=>count($a['events'])+1,'version'=>$a['version'],'at'=>self::stamp()];
            };
            if ($changed) $event('updated',['text'=>'Zapis w SVGDoc','title'=>$a['title'],'document'=>$new]);
            foreach ($comments as [$at,$author,$message])
                $event('comment',['at'=>$at,'author'=>$author,'text'=>$author.' · '.$message]);
            foreach ($add as [$name,$value]) {
                $mime=self::mime($name);
                $photo=str_starts_with($mime,'image/');
                if ($photo) self::photo($name,$value);
                $hash=hash('sha256',$value);
                $files[self::filename($name,count($a['assets']))]=$value;
                $a['assets'][]=['name'=>$name,'mime'=>$mime,'sha256'=>$hash];
                $event($photo?'photo':'file',['name'=>$name,'sha256'=>$hash]);
            }
            self::check($a,$files);
            $files[self::MODEL]=json_data($a);
            Projects::need(strlen($files[self::MODEL])<=4194304,413);
        }
        $p=self::policy($a);
        $s=self::state($a);
    }
}
