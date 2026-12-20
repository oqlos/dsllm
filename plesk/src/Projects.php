<?php
declare(strict_types=1);

/** SzybkaWycena file vault. All tenant state is held in individual protected SVGDocs. */
final class Projects {
    private const BRANDS=['kuchnie-poznan','cnc-lodz','serwis-gdansk'];
    private const QUOTA=128*1048576;
    private const MAX_RECORD=85000000;

    public static function need(bool $ok, int $code=422, string $reason='Sprawdź dane projektu.'): void {
        if (!$ok) fail($code,$reason);
    }

    public static function exact(mixed $row, array $keys): void {
        self::need(is_array($row) && count($keys)===count($row) && !array_diff($keys,array_keys($row)));
    }

    public static function invitation(string $id): string {
        return $id.'_'.rtrim(strtr(base64_encode(random_bytes(32)),'+/','-_'),'=');
    }

    public static function download(string $raw,string $name): never {
        respond($raw,'image/svg+xml',$name.'.svgdoc.svg',200,[
            'X-Checksum-SHA256'=>hash('sha256',$raw),
            'Content-Security-Policy'=>"sandbox; default-src 'none'",
            'X-Content-Type-Options'=>'nosniff',
            'Cache-Control'=>'private, no-store'
        ]);
    }

    private static function samples(string $path): void {
        if (!preg_match('~\A/s/([a-z0-9-]+)/(demo\.svgdoc\.svg|edit/([a-zA-Z0-9._-]{0,60}))\z~',$path,$m)) return;
        self::need(in_array($m[1],self::BRANDS,true),404);
        if ($m[2]!=='demo.svgdoc.svg') {
            self::need(!in_array($m[3],['.','..'],true),404);
            redirect('/s/'.$m[1].'/app/'.$m[3],302);
        }
        $file=APP_ROOT.'/resources/projects/'.$m[1].'.svgdoc.svg';
        self::need(is_file($file),404);
        [$p,$s,$f]=SvgDoc::unpack(file_get_contents($file));
        self::download(SvgDoc::sign(SvgDoc::assemble($p,$s,$f)), $m[1]);
    }

    private static function principal(array $actor): string {
        return hash('sha256',json_data([$actor['tenant'],$actor['sub']]));
    }

    private static function folder(string $kind,array $actor): string {
        return $kind.'/'.hash('sha256',$actor['tenant']);
    }

    /** The on-disk files are authoritative. No secondary contact or ACL index. */
    private static function docs(string $kind,array $actor): Generator {
        $folder=self::folder($kind,$actor);
        $dir=DATA_ROOT.'/'.$folder;
        if (!is_dir($dir)) return;
        secure_dir($dir);
        foreach (new DirectoryIterator($dir) as $file) {
            if (!$file->isFile() || $file->isLink() || !preg_match('/\A([a-f0-9]{32})\.svgdoc\.svg\z/',$file->getFilename(),$m)) continue;
            $doc=store_read($folder.'/'.$m[1]);
            if ($doc) yield [$doc,$file->getSize()];
        }
    }

    private static function listing(string $kind,array $actor): array {
        $rows=[];
        $principal=self::principal($actor);
        foreach (self::docs($kind,$actor) as [$d,$bytes]) {
            if ($kind==='private') {
                $row=ProjectsPrivate::overview($d,$principal);
                if ($row) $rows[]=$row;
            } elseif ($mode=self::role($d,$principal)) {
                $rows[]=ProjectsHistory::summary($d)+['access'=>$mode,'bytes'=>$bytes,'files'=>count($d['versions'][$d['revision']-1]['files'])];
            }
        }
        usort($rows,static fn($a,$b)=>strcmp($b['updated']??$b['id'],$a['updated']??$a['id']));
        return ['projects'=>$rows];
    }

    private static function capacity(array $actor): void {
        $principal=self::principal($actor);
        $owned=0;
        foreach (['projects','private'] as $kind) {
            foreach (self::docs($kind,$actor) as [$d]) {
                if ($d['owner']===$principal) $owned++;
            }
        }
        if ($owned<3) return;
        $slots=3*(1+Studio::completedCount($actor)+Commerce::completedCount($actor));
        self::need($owned<$slots,409,'Wykorzystano limit projektów. Odbiór kolejnego zamówienia odblokuje następne trzy.');
    }

    /** Preserve the 128 MiB regular-project allowance, including edits by a collaborator.
     * Read other owners' data only when the tenant's file sizes could possibly exceed it.
     * Run before locking the target record, under the immutable owner's writer lock.
     */
    private static function remaining(array $actor,string $owner,string $id): int {
        $folder=DATA_ROOT.'/'.self::folder('projects',$actor);
        if (!is_dir($folder)) return self::QUOTA;
        secure_dir($folder);
        $total=0;
        foreach (new DirectoryIterator($folder) as $entry) {
            if ($entry->isFile() && !$entry->isLink() && str_ends_with($entry->getFilename(),'.svgdoc.svg')) {
                $total+=$entry->getSize();
                if ($total>self::QUOTA-self::MAX_RECORD) break;
            }
        }
        if ($total<=self::QUOTA-self::MAX_RECORD) return self::QUOTA;
        $left=self::QUOTA;
        foreach (self::docs('projects',$actor) as [$d,$bytes])
            if ($d['owner']===$owner && $d['id']!==$id) $left-=$bytes;
        return $left;
    }

    private static function grants(array $d): array {
        $now=time();
        return array_values(array_filter($d['grants']??[],static fn($g)=>$g['expires']>$now));
    }

    private static function role(array $d,string $principal): ?string {
        if ($d['owner']===$principal) return 'owner';
        foreach (self::grants($d) as $g)
            if ($g['status']==='active' && $g['account']===$principal) return $g['access'];
        return null;
    }

    private static function exposed(array $g): array {
        return array_intersect_key($g,array_flip(['id','access','label','status','expires']));
    }

    private static function shares(array $d): array {
        return ['shares'=>array_map([self::class,'exposed'],self::grants($d))];
    }

    private static function changeShare(array &$d,array $body,string $grant): array {
        $d['grants']=self::grants($d);
        if ($grant!=='') {
            self::exact($body,['access']);
            self::need(in_array($body['access'],['read','edit','revoke'],true));
            foreach ($d['grants'] as $i=>$g) {
                if ($g['id']!==$grant) continue;
                if ($body['access']==='revoke') array_splice($d['grants'],$i,1);
                else $d['grants'][$i]['access']=$body['access'];
                return self::shares($d);
            }
            fail(404,'Nie ma takiego zaproszenia.');
        }
        self::need(!array_diff(array_keys($body),['access','days','label']) && in_array($body['access']??null,['read','edit'],true));
        $days=$body['days']??7;
        $label=$body['label']??'';
        self::need(is_string($label) && preg_match('/\A[^\p{C}]{0,60}\z/u',$label)===1 && is_int($days) && $days>=1 && $days<=30);
        self::need(count($d['grants'])<50,409,'Usuń stare zaproszenie.');
        $token=self::invitation($d['id']);
        $grant=['id'=>bin2hex(random_bytes(16)),'digest'=>hash('sha256',$token),'label'=>$label,
            'access'=>$body['access'],'status'=>'pending','expires'=>time()+86400*$days];
        $d['grants'][]=$grant;
        return self::exposed($grant)+['token'=>$token];
    }

    private static function join(array &$d,array $body,string $principal): array {
        self::exact($body,['token']);
        $digest=hash('sha256',$body['token']);
        $d['grants']=self::grants($d);
        foreach ($d['grants'] as $i=>$grant) {
            if ($grant['status']!=='pending' || !hash_equals($grant['digest'],$digest)) continue;
            self::need(self::role($d,$principal)===null,409,'Masz już dostęp do projektu.');
            unset($d['grants'][$i]['digest']);
            $d['grants'][$i]['account']=$principal;
            $d['grants'][$i]['status']='active';
            return ProjectsHistory::details($d)+['access'=>$grant['access']];
        }
        fail(404,'Zaproszenie niedostępne.');
    }

    private static function get(array $d,string $principal,string $action,string $grant): array {
        $access=self::role($d,$principal);
        self::need($access!==null,404);
        if ($action==='') return ProjectsHistory::details($d)+['access'=>$access];
        if ($action==='shares' && $grant==='') {
            self::need($access==='owner',403);
            return self::shares($d);
        }
        if ($action==='file' || $action==='archive') {
            $archive=($action==='archive');
            $n=$_GET['revision']??(string)$d['revision'];
            self::need(is_string($n) && preg_match('/^[1-9]\d{0,2}$/D',$n)===1 && (int)$n<=$d['revision'],404);
            $svg=$archive?ProjectsHistory::archive($d):ProjectsHistory::export($d,(int)$n);
            self::download(SvgDoc::sign($svg),($archive?'historia-':'projekt-').substr($d['id'],0,8));
        }
        fail(404,'Nie znaleziono zasobu.');
    }

    private static function write(array &$d,string $id,array $body,string $principal,string $action,string $grant): array {
        if ($action==='join') return self::join($d,$body,$principal);
        $access=$d?self::role($d,$principal):'owner';
        self::need($access!==null,404);
        if ($action==='shares') {
            self::need($access==='owner',403);
            return self::changeShare($d,$body,$grant);
        }
        self::need($action==='',404);
        self::need($access!=='read',403,'Masz dostęp tylko do odczytu.');
        if (!$d) $d=['id'=>$id,'owner'=>$principal,'versions'=>[],'blobs'=>[],'grants'=>[],'revision'=>0];
        else {
            self::need(($body['revision']??null)===$d['revision'],409,'Projekt się zmienił. Otwórz aktualną wersję.');
            unset($body['revision']);
        }
        ProjectsHistory::apply($d,$body);
        return ProjectsHistory::details($d)+['access'=>$access];
    }

    public static function route(string $method,string $path,array $body,?array $actor): mixed {
        if (site()!=='szybkawycena') return null;
        if ($method==='GET') self::samples($path);
        if (!preg_match('~\A/api/p1/(projects|private)(?:/([^/]+)(?:/([^/]+)(?:/([^/]+))?)?)?\z~',$path,$m)) return null;
        $actor=require_actor($actor,'customer');
        $kind=$m[1];
        $id=$m[2]??'';
        $action=$m[3]??'';
        $grant=$m[4]??'';
        self::need(in_array($method,['GET','POST'],true),405);
        Studio::guard($actor,'projects.read');
        if ($method==='POST') {
            if ($id!=='join') Studio::guard($actor,'projects.write');
            self::need(empty($actor['reviewer']),403);
        }
        $private=$kind==='private';
        $principal=self::principal($actor);
        if ($method==='GET' && $id==='') return self::listing($kind,$actor);
        if (!$private && $method==='GET' && $id==='issuer' && $action==='') return SvgDoc::issuer();
        $new=$id==='';
        if ($method==='POST' && $id==='join' && $action==='') {
            self::need(is_string($body['token']??null) && preg_match('/\A([a-f0-9]{32})_[A-Za-z0-9_-]{43}\z/',$body['token'],$match)===1,404);
            $id=$match[1];
            $action='join';
        } elseif ($new) {
            $id=$private?($body['frame']['acl']['id']??null):bin2hex(random_bytes(16));
        } else {
            self::need(in_array($action,$private?['','invite','dismiss','file']:['','shares','file','archive'],true),404);
            self::need($grant==='' || ($action==='shares' && preg_match('/^[a-f0-9]{32}$/D',$grant)===1),404);
        }
        self::need(is_string($id) && preg_match('/^[a-f0-9]{32}$/D',$id)===1,$new?422:404);
        $key=self::folder($kind,$actor).'/'.$id;
        if (!$new) self::need(is_file(state_path($key)),404,'Projekt jest niedostępny.');
        if ($method==='GET') {
            $d=store_read($key);
            self::need(!empty($d),404);
            if (!$private) return self::get($d,$principal,$action,$grant);
            self::need(in_array($action,['','file'],true),404);
            return ProjectsPrivate::inspect($d,$principal,$action==='file');
        }

        // Quotas follow the owner even when an editor writes. Access revocation must remain possible when full.
        $content=!$private && $action==='';
        $owner=$content && !$new ? store_read($key)['owner'] : $principal;
        $save=static function()use($actor,$private,$new,$body,$principal,$action,$id,$grant,$key,$content,$owner) {
            if ($new) self::capacity($actor);
            $left=$content?self::remaining($actor,$owner,$id):self::QUOTA;
            return store_update($key,static function(array &$d)use($private,$new,$body,$principal,$action,$id,$grant,$left,$key){
                self::need($new?empty($d):!empty($d),$new?409:404);
                if (!$private) {
                    $result=self::write($d,$id,$body,$principal,$action,$grant);
                    if ($left<self::MAX_RECORD)
                        self::need(strlen(SvgDoc::snapshot($key,$d))<=$left,413,'Przekroczono limit 128 MiB na projekty.');
                    return $result;
                }
                if (!$new) return ProjectsPrivate::update($d,$principal,$action,$body);
                $d=ProjectsPrivate::create($body,$principal)+['owner'=>$principal];
                return ProjectsPrivate::inspect($d,$principal);
            });
        };
        if (!$new && !$content) return $save();
        secure_dir(DATA_ROOT);
        return lock_file(DATA_ROOT.'/.project-owner-'.$owner.'.lock',LOCK_EX,$save);
    }
}
