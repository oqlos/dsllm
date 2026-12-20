<?php
declare(strict_types=1);

/** Content-addressed attachment history. Never include invitations or account identifiers in exports. */
final class ProjectsHistory {
    private const MANIFEST='dsllm.project.json';
    private const LIMIT=12582912;

    public static function summary(array $doc): array {
        return array_intersect_key($doc,array_flip(['id','title','updated','revision']));
    }

    private static function bytes(string $value): string {
        $raw=base64_decode($value,true);
        Projects::need($raw!==false && base64_encode($raw)===$value);
        return $raw;
    }

    private static function files(array $row,array $blobs): array {
        Projects::need(count($row['files'])<=32,413,'Za dużo załączników.');
        $size=0;
        $files=[];
        foreach ($row['files'] as $name=>$digest) {
            Projects::need(is_string($name) && is_string($digest) && isset($blobs[$digest]));
            // Count repeated references too. A small archive must never expand without a limit.
            $size+=intdiv(strlen($blobs[$digest]),4)*3-(str_ends_with($blobs[$digest],'==')?2:(str_ends_with($blobs[$digest],'=')?1:0));
            Projects::need($size<=self::LIMIT,413,'Załączniki przekraczają 12 MiB.');
            $files[$name]=self::bytes($blobs[$digest]);
            Projects::need(hash('sha256',$files[$name])===$digest);
        }
        return $files;
    }

    public static function details(array $doc): array {
        $row=$doc['versions'][$doc['revision']-1];
        $files=[];
        foreach ($row['files'] as $name=>$digest) {
            $files[]=['name'=>$name,'sha256'=>$digest,'size'=>strlen(self::bytes($doc['blobs'][$digest]))];
        }
        return self::summary($doc)+['files'=>$files,'history'=>array_map([self::class,'summary'],array_reverse($doc['versions'])),
            'profile'=>$row['profile'],'state'=>$row['state']];
    }

    public static function export(array $doc,int $revision): string {
        $row=$doc['versions'][$revision-1];
        return SvgDoc::assemble($row['profile'],$row['state'],self::files($row,$doc['blobs']));
    }

    public static function archive(array $doc): string {
        $row=$doc['versions'][$doc['revision']-1];
        $keys=array_flip($row['files']);
        $p=$row['profile'];
        if (!in_array('files',$p['modules'],true)) $p['modules'][]='files';
        $attachments=[]; $body=['versions'=>$doc['versions']];
        foreach ($body['versions'] as $i=>$entry) $body['versions'][$i]['files']=(object)$entry['files'];
        foreach ($doc['blobs'] as $hash=>$data) {
            $name=$keys[$hash]??null;
            if ($name!==null && strtolower($name)!==self::MANIFEST && count($attachments)<31) {
                $attachments[$name]=self::bytes($data);
            } else {
                $body['embedded'][$hash]=$data;
            }
        }
        $names=array_keys($attachments);
        $manifest=['schema'=>'dsllm.project/29','kind'=>'project-archive','revision'=>$doc['revision'],'uid'=>'',
            'files'=>(object)array_combine($names,$names),'data'=>$body];
        return SvgDoc::assemble($p,$row['state'],[self::MANIFEST=>json_data($manifest)]+$attachments);
    }

    private static function record(array &$doc,array $p,array $s,array $f,?string $at=null): void {
        Projects::need($doc['revision']<100,409,'Osiągnięto limit 100 wersji. Pobierz ostatnią wersję.');
        Projects::need(count($f)<=32 && array_sum(array_map('strlen',$f))<=self::LIMIT,413,'Limit wynosi 32 załączniki i 12 MiB.');
        $map=[];
        foreach ($f as $name=>$bytes) {
            Projects::need(is_string($name) && !in_array(strtolower($name),['dsllm-private.pk8','dsllm-private-rsa.pk8'],true));
            if ($name===self::MANIFEST) {
                $nested=json_decode($bytes,true,32,JSON_THROW_ON_ERROR);
                Projects::need(in_array($nested['kind']??null,['studio-release','project-export','download'],true));
            }
            $digest=hash('sha256',$bytes);
            $doc['blobs'][$digest]??=base64_encode($bytes);
            $map[$name]=$digest;
        }
        $doc['title']=$p['title'];
        $doc['updated']=$at??ProjectsModel::stamp();
        ++$doc['revision'];
        $doc['versions'][]=['revision'=>$doc['revision'],'title'=>$doc['title'],'updated'=>$doc['updated'],
            'profile'=>$p,'state'=>$s,'files'=>$map];
    }

    private static function import(array &$doc,string $raw): void {
        Projects::need(strlen($raw)<=27000000,413,'Dokument przekracza 27 MB.');
        [$p,$s,$f]=SvgDoc::unpack($raw);
        $m=isset($f[self::MANIFEST]) ? json_decode($f[self::MANIFEST],true,40,JSON_THROW_ON_ERROR) : null;
        if (!in_array($m['kind']??null,['project-archive','project-history'],true)) {
            ProjectsModel::sync($p,$s,$f);
            self::record($doc,$p,$s,$f);
            return;
        }
        Projects::need(($m['schema']??null)==='dsllm.project/29');
        $versions=$m['data']['versions']??null;
        $embedded=$m['data']['embedded']??[];
        Projects::need(is_array($versions) && array_is_list($versions) && count($versions)>0 && count($versions)<=100 && is_array($embedded));
        unset($f[self::MANIFEST]);
        $blobs=[];
        foreach ($f as $bytes) $blobs[hash('sha256',$bytes)]=base64_encode($bytes);
        foreach ($embedded as $digest=>$encoded) {
            Projects::need(is_string($encoded) && !isset($blobs[$digest]) && hash('sha256',self::bytes($encoded))===$digest);
            $blobs[$digest]=$encoded;
        }
        $seen=[]; $fresh=($doc['revision']===0);
        foreach ($versions as $i=>$row) {
            Projects::exact($row,['revision','updated','title','profile','state','files']);
            Projects::need($row['revision']===$i+1 && is_string($row['updated']) && preg_match('/\A[^\p{C}]{1,50}\z/u',$row['updated'])===1 && is_array($row['files']));
            $vp=$row['profile']; $vs=$row['state'];
            $vf=self::files($row,$blobs);
            foreach ($row['files'] as $digest) $seen[$digest]=true;
            ProjectsModel::sync($vp,$vs,$vf);
            // Never mount an imported reader. Check each historical form against the local codec.
            SvgDoc::assemble($vp,$vs,$vf);
            if ($fresh) self::record($doc,$vp,$vs,$vf,$row['updated']);
        }
        Projects::need(!array_diff_key($blobs,$seen),422,'Nowe załączniki dodaj do bieżącej wersji.');
        $current=$vp;
        if (!in_array('files',$current['modules'],true)) $current['modules'][]='files';
        if ($current!=$p || $vs!=$s) {
            ProjectsModel::sync($p,$s,$vf);
            self::record($doc,$p,$s,$vf);
        } elseif (!$fresh) self::record($doc,$vp,$vs,$vf);
    }

    private static function edit(array &$doc,array $body): void {
        Projects::need($doc['revision']>0);
        if (array_key_exists('restore',$body)) {
            $n=$body['restore'];
            Projects::need(count($body)===1 && is_int($n) && $n>=1 && $n<=$doc['revision']);
            $row=$doc['versions'][$n-1];
            self::record($doc,$row['profile'],$row['state'],self::files($row,$doc['blobs']));
            return;
        }
        Projects::need(isset($body['edit']) && !array_diff(array_keys($body),['edit','add']));
        $edit=$body['edit'];
        Projects::exact($edit,['title','fields','rows','notes','tasks']);
        Projects::need(is_string($edit['title']) && trim($edit['title'])!=='' && is_string($edit['notes']));
        foreach (['fields','rows','tasks'] as $k) Projects::need(is_array($edit[$k]) && array_is_list($edit[$k]));
        $row=$doc['versions'][$doc['revision']-1];
        $p=$row['profile']; $s=$row['state']; $f=self::files($row,$doc['blobs']);
        $p['title']=$edit['title'];
        foreach (['fields','rows','notes','tasks'] as $k) $s[$k]=$edit[$k];
        if ($s['notes']!=='' && !in_array('notes',$p['modules'],true)) $p['modules'][]='notes';
        $add=$body['add']??[];
        Projects::need(is_array($add) && array_is_list($add) && count($add)<=8);
        $extra=[];
        foreach ($add as $a) {
            Projects::exact($a,['name','base64']);
            Projects::need(is_string($a['base64']) && strlen($a['base64'])<=5592408);
            $raw=self::bytes($a['base64']);
            ProjectsModel::photo($a['name'],$raw);
            $extra[]=[$a['name'],$raw];
        }
        if ($add && !in_array('files',$p['modules'],true)) $p['modules'][]='files';
        if (!isset($f['application.project.json']) && in_array('timeline',$p['modules'],true)) {
            $s['timeline'][]=[ProjectsModel::stamp(),'Edycja','Zapisano zmiany w Szybkiej Wycenie'];
            $s['timeline']=array_slice($s['timeline'],-300);
        }
        ProjectsModel::sync($p,$s,$f,$extra);
        self::record($doc,$p,$s,$f);
    }

    public static function apply(array &$doc,array $body): void {
        try {
            if (array_key_exists('svg',$body)) {
                Projects::need(count($body)===1 && is_string($body['svg']));
                self::import($doc,$body['svg']);
            } else self::edit($doc,$body);
            // Keep each saved history exportable, even after multiple edits.
            self::archive($doc);
        } catch (ApiError $e) { throw $e; }
        catch (Throwable $e) { fail(422,'Sprawdź dane projektu i format SVGDoc.'); }
    }
}
