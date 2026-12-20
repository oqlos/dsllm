<?php
declare(strict_types=1);
/** Optional private Linux Plesk control-plane step. Run from a trusted root-owned copy. */
if (PHP_SAPI!=='cli') exit(1);

const TARGET35='dsllm/current/public';
const USAGE35='php roots.php --home=/var/www/vhosts/HOST --domains=w.test,a.test,s.test,p.test [--private-staging] [--restore=ID] [--apply]';
function check35(bool $ok,string $why): void {
    if (!$ok) throw new RuntimeException($why);
}
function options35(array $args,string $vhosts):array {
    $opt=[];
    foreach ($args as $arg) {
        [$name,$value]=array_pad(explode('=',$arg,2),2,null);
        check35(!isset($opt[$name])&&(
            (in_array($name,['--apply','--private-staging'],true)&&$value===null)||
            (in_array($name,['--home','--domains','--restore'],true)&&is_string($value)&&$value!=='')
        ),USAGE35);
        $opt[$name]=$value??true;
    }
    $home=$opt['--home']??'';
    $sites=explode(',',$opt['--domains']??'');
    check35(dirname($home)===$vhosts&&$home===$vhosts.'/'.basename($home)&&
        filter_var(basename($home),FILTER_VALIDATE_DOMAIN,FILTER_FLAG_HOSTNAME)!==false&&
        count($sites)===4&&count(array_unique($sites))===4,USAGE35);
    foreach ($sites as $site) {
        $local=preg_match('/\.(?:test|local|internal|localhost)$/D',$site);
        $stage=isset($opt['--private-staging'])&&preg_match('/(?:^|\.)(?:demo|lab|test|staging|stage|dev)\.[a-z0-9.-]+\.[a-z]{2,}$/D',$site);
        check35(($local||$stage)&&strtolower($site)===$site&&
            filter_var($site,FILTER_VALIDATE_DOMAIN,FILTER_FLAG_HOSTNAME)!==false,'Wymagane są cztery różne domeny prywatnego laboratorium.');
    }
    $restore=$opt['--restore']??null;
    check35($restore===null||preg_match('/^[a-f0-9]{24}$/D',$restore)===1,USAGE35);
    return [$home,$sites,isset($opt['--apply']),$restore];
}
function release35(string $home,array $sites):string {
    clearstatcache(true);
    $base=$home.'/dsllm';
    $link=$base.'/current';
    $rel=is_link($link)?readlink($link):false;
    check35(is_string($rel)&&preg_match('~^releases/[a-f0-9]{20}$~D',$rel)===1,'Brak właściwego dowiązania current.');
    $dir=$base.'/'.$rel;
    check35(realpath($link)===$dir&&realpath($dir)===$dir,'Nieprawidłowa ścieżka wydania.');
    $marker=$base.'/.dsllm-install';
    check35(is_file($marker)&&realpath($marker)===$marker&&file_get_contents($marker,false,null,0,20)==="dsllm-35\n",
        'Brak znacznika instalacji 35.');
    $manifest=$dir.'/deployment.json';
    foreach ([$manifest,$dir.'/public/index.php',$dir.'/public/.htaccess'] as $file)
        check35(is_file($file)&&realpath($file)===$file,'Niekompletne wydanie lub niedozwolone dowiązanie.');
    check35(scandir($dir.'/public')===['.','..','.htaccess','index.php'],'Nieoczekiwane pliki w katalogu publicznym.');
    $raw=file_get_contents($manifest,false,null,0,65537);
    check35(is_string($raw)&&strlen($raw)<=65536,'Nie można odczytać deployment.json.');
    $m=json_decode($raw,true,16,JSON_THROW_ON_ERROR);
    check35(($m['format']??null)===1&&($m['storage']??'')===$base.'/shared/var'&&
        basename($rel)===substr(hash('sha256',$raw),0,20),'Niespójne wydanie. Sprawdź instalację.');
    check35(($m['profile']??null)==='demo'&&($m['origins']??null)===array_map(fn($v)=>'https://'.$v,$sites),
        'Profil lub kolejność domen różni się od deployment.json.');
    return $rel;
}
function cli35(array $cmd):string {
    $proc=proc_open($cmd,[['file','/dev/null','r'],['pipe','w'],['file','/dev/null','w']],$pipes,'/',
        ['PATH'=>'/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin','LANG'=>'C','LC_ALL'=>'C','HOME'=>'/root']);
    check35(is_resource($proc),'Nie udało się uruchomić CLI.');
    // Output may contain account metadata. Never print it, log it or store it with a backup.
    $out=stream_get_contents($pipes[1],262145);fclose($pipes[1]);
    $code=proc_close($proc);
    check35($code===0&&is_string($out)&&strlen($out)<=262144,"Plesk CLI zakończył pracę z kodem $code.");
    return $out;
}
function validatePath35(string $home,string $rel):void {
    check35(strlen($rel)<512&&preg_match('~^[a-zA-Z0-9_][a-zA-Z0-9._-]*(?:/[a-zA-Z0-9_][a-zA-Z0-9._-]*)*$~D',$rel)===1,
        'Nieobsługiwana ścieżka katalogu.');
    if ($rel===TARGET35) return;
    $path=$home.'/'.$rel;
    check35(explode('/',$rel,2)[0]!=='dsllm'&&is_dir($path)&&realpath($path)===$path,'Nie można bezpiecznie odtworzyć poprzedniego katalogu.');
}
function read35(callable $cli,string $home,string $site):string {
    clearstatcache(true);
    $data=$cli(['bin','site','--info',$site]);
    check35(preg_match_all('/^(?:Domain name|Site name):[ \t]*([^\s]+)[ \t]*\r?$/mi',$data,$names)===1&&$names[1][0]===$site,
        "Nie można potwierdzić nazwy witryny $site.");
    check35(preg_match_all('/^(?:-*WWW-Root-*|Document root):[ \t]*(\/[^\s]+)[ \t]*\r?$/mi',$data,$roots)===1&&
        str_starts_with($roots[1][0],$home.'/'),"Nie można potwierdzić katalogu lub subskrypcji dla $site.");
    $rel=rtrim(substr($roots[1][0],strlen($home)+1),'/');
    validatePath35($home,$rel);
    return $rel;
}
function admin35(array $args,string $vhosts,string $backup,callable $cli): void {
    [$home,$sites,$apply,$restore]=options35($args,$vhosts);
    $lock=$home.'/dsllm/.dsllm.lock';
    check35(is_file($lock)&&realpath($lock)===$lock,'Brak pliku blokady instalatora.');
    $hostLock=fopen($lock,'rb');
    check35(is_resource($hostLock)&&flock($hostLock,LOCK_SH|LOCK_NB),'Instalator pracuje nad innym wydaniem.');
    $rel=release35($home,$sites);
    $hold=null;
    if ($apply||$restore!==null) {
        umask(0077);
        if (!is_dir($backup)&&$restore===null) check35(mkdir($backup,0700),'Nie utworzono folderu kopii.');
        check35(realpath($backup)===$backup&&is_dir($backup)&&fileowner($backup)===posix_geteuid()&&
            (fileperms($backup)&0077)===0,'Nieprawidłowy katalog kopii.');
        if ($apply) {
            $hold=fopen($backup.'/lock','c+b');
            check35(is_resource($hold)&&flock($hold,LOCK_EX|LOCK_NB),'Inna operacja jest w toku.');
        }
    }
    $before=[];
    foreach ($sites as $site) $before[$site]=read35($cli,$home,$site);
    $goal=array_fill_keys($sites,TARGET35);
    if ($restore!==null) {
        $file=$backup.'/'.$restore.'.json';
        check35(realpath($file)===$file&&is_file($file)&&fileowner($file)===posix_geteuid()&&(fileperms($file)&0077)===0,
            'Brak wskazanej kopii lub niewłaściwe uprawnienia.');
        $b=json_decode(file_get_contents($file),true,5,JSON_THROW_ON_ERROR);
        check35(($b['home']??null)===$home&&($b['release']??null)===$rel&&array_keys($b['before']??[])===$sites,
            'Kopia pochodzi z innej instalacji lub wydania.');
        $goal=$b['before'];
        foreach ($goal as $site=>$root) {
            validatePath35($home,$root);
            check35($before[$site]===$root||$before[$site]===$b['after'][$site],
                "Zmiana spoza instalatora w $site. Odmowa nadpisania.");
        }
    }
    foreach ($goal as $site=>$root) echo "$site   ".$before[$site]." -> $root\n";
    if (!$apply) {echo "Podgląd. Nie zmieniono konfiguracji.\n";return;}
    if ($goal===$before) {echo "Wszystkie katalogi są zgodne. Brak zmian.\n";return;}
    $id=bin2hex(random_bytes(12));
    $doc=json_encode(['home'=>$home,'release'=>$rel,'before'=>$before,'after'=>$goal],JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT);
    $fp=fopen($backup.'/'.$id.'.json','xb');
    check35(is_resource($fp)&&fwrite($fp,$doc)===strlen($doc)&&fflush($fp)&&fsync($fp)&&fclose($fp),
        'Nie udało się zapisać kopii konfiguracji.');
    echo "Identyfikator kopii $id\n";
    $applyOne=static fn(string $site,string $path)=>$cli(['bin','domain','-u',$site,'-www-root',$path]);
    $changed=[];
    try {
        foreach ($goal as $site=>$root) {
            check35(release35($home,$sites)===$rel&&read35($cli,$home,$site)===$before[$site],
                "Zmiana konfiguracji w trakcie pracy dla $site.");
            if ($root===$before[$site]) continue;
            $changed[]=$site; // A non-zero exit can still follow a write.
            $applyOne($site,$root);
            check35(read35($cli,$home,$site)===$root,"Brak potwierdzenia zmiany $site.");
        }
        foreach ($goal as $site=>$root) check35(read35($cli,$home,$site)===$root,"Niezgodność $site.");
        check35(release35($home,$sites)===$rel,'W trakcie operacji zmieniło się wydanie.');
    } catch (Throwable $e) {
        $bad=[];
        foreach (array_reverse($changed) as $site) {
            try {
                $now=read35($cli,$home,$site);
                if ($now===$before[$site]) continue;
                check35($now===$goal[$site],'Wykryto inną zmianę.');
                $applyOne($site,$before[$site]);
                check35(read35($cli,$home,$site)===$before[$site],'Nie potwierdzono wycofania.');
            } catch (Throwable) { $bad[]=$site; }
        }
        throw new RuntimeException($e->getMessage().' '.($bad?'Sprawdź ręcznie '.implode(', ',$bad).". Kopia $id.":'Wycofano zmiany instalatora.'));
    }
    echo "Potwierdzono cztery katalogi w Plesku.\n";
}
if (realpath($argv[0]??'')===__FILE__) {
    try {
        $args=array_slice($argv,1);
        if ($args===['--help']) { echo USAGE35."\n";exit; }
        options35($args,'/var/www/vhosts');
        check35(function_exists('posix_geteuid')&&posix_geteuid()===0,'Uruchom lokalnie jako administrator Pleska.');
        $path='/usr/sbin/plesk';
        check35(is_executable($path)&&fileowner($path)===0&&!(fileperms($path)&0022),'Brak zaufanego /usr/sbin/plesk.');
        admin35($args,'/var/www/vhosts','/var/lib/dsllm-plesk-admin',fn($a)=>cli35([$path,...$a]));
    } catch (Throwable $e) { fwrite(STDERR,$e->getMessage()."\n");exit(1); }
}
