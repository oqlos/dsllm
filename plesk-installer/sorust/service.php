<?php
declare(strict_types=1);
// Root-only host actions. Tests use a separate directory and an injected systemd stub.
// The CLI accepts no alternative system directory, binary path, template or command.
if (PHP_SAPI !== 'cli') exit(1);

const NAME35 = 'dsllm34-fees';
const HOME35 = '/opt/dsllm34-fees';
const UNITS35 = '/etc/systemd/system';
const SOCK35 = '/run/dsllm34-fees.sock';

function demand35(bool $ok, string $reason): void {
    if (!$ok) throw new RuntimeException($reason);
}
function any35(string $f): bool { return is_link($f) || file_exists($f); }
function trust35(string $name): void {
    clearstatcache(true);
    demand35(str_starts_with($name,'/') && realpath($name)===$name, 'Ścieżka nie istnieje lub jest dowiązaniem '.$name);
    for ($p=$name; $p!=='/'; $p=dirname($p)) {
        demand35(!is_link($p) && fileowner($p)===0 && (fileperms($p)&0022)===0, 'Wymagany właściciel root i brak zapisu dla pozostałych '.$p);
    }
}
function args35(array $args):array {
    $cmd=$args[1]??'help';
    demand35(in_array($cmd,['plan','install','verify','rollback'],true),'Dozwolone są plan, install, verify lub rollback.');
    $opts=[];
    for ($i=2; $i<count($args); $i++) {
        $key=$args[$i];
        demand35(in_array($key,['--group','--fpm-user','--apply'],true) && !isset($opts[$key]), 'Nieznany lub powtórzony argument.');
        $opts[$key]=$key==='--apply'?true:($args[++$i]??'');
    }
    foreach (['--group','--fpm-user'] as $key) {
        demand35((bool)preg_match('/^[a-z_][a-z0-9_-]{0,30}$/D',$opts[$key]??'') &&
            !in_array($opts[$key],['root','psacln','psaserv','www-data','nginx','apache','nobody','nogroup','users','wheel','sudo','docker',NAME35],true),
            'Podaj osobne konto i dedykowaną grupę puli. Sprawdź '.$key);
    }
    demand35(!isset($opts['--apply'])||in_array($cmd,['install','rollback'],true),'--apply dotyczy tylko install i rollback.');
    return [$cmd,$opts['--fpm-user'],$opts['--group'],isset($opts['--apply'])];
}

final class Package35 {
    private const SHA=[
        'sorust/worker.rs'=>'3aca8ff42f3b832f1b9e6fbcd708c9c9d06674263f13e53d5927f964bec5f1fc',
        'sorust/component/sorust-artifacts.json'=>'12d2055a9c9845ce3e689fa7f2f0ea63968fdbf2b3d84995b490f1bd58f946f8',
        'sorust/component/_bin/dsllm34-fees'=>'f7589a8195c04a9ab75f7e033e5135df3e3f3eb7a7a971ed1d1baa3381616530',
        'infra/dsllm34-fees.service'=>'130dfe2e6bc96b8eeea1054aa475dd40e8b58de9a98ba0edb9a2adce73ca5ac5',
        'infra/dsllm34-fees.socket'=>'144e96af17f6f37f2e6d3a70dc5ccb6eb2b84a5b6c75ea21c46be62e52227665',
    ];
    public static function render(string $src,string $home,string $group):array {
        demand35((bool)preg_match('/^[a-z_][a-z0-9_-]{0,30}$/D',$group),'Niepoprawna grupa.');
        $bytes=[];
        foreach(self::SHA as $rel=>$digest){
            $file=$src.'/'.$rel;
            demand35(realpath($file)===$file && is_file($file) && !is_link($file),'Brak zwykłego pliku '.$rel);
            $body=file_get_contents($file,false,null,0,2*1024*1024);
            demand35(is_string($body)&&hash_equals($digest,hash('sha256',$body)),'Niezgodny SHA-256 '.$rel);
            $bytes[basename($rel)]=$body;
        }
        $binary=$bytes[NAME35];
        $svc=$bytes[NAME35.'.service'];
        $sock=str_replace('SocketGroup=sw34-fpm','SocketGroup='.$group,$bytes[NAME35.'.socket'],$g);
        $id=hash('sha256',$binary."\0".$svc."\0".$sock);
        $service=str_replace('/opt/dsllm34/sorust/component/_bin/'.NAME35,$home.'/releases/'.$id.'/'.NAME35,$svc,$n);
        demand35($g===1 && $n===1,'Nieobsługiwany szablon.');
        return [NAME35=>$binary,NAME35.'.service'=>$service,NAME35.'.socket'=>$sock,'id'=>$id];
    }
}
interface Manager35 {
    public function inspect(bool $exists): void;
    public function syntax(string $dir): void;
    public function stop(): void;
    public function enable(): void;
    public function disable(): void;
    public function reload(): void;
    public function probe(): void;
}
final class System35 implements Manager35 {
    private int $gid;
    private int $uid;
    private int $primary;
    private function run(string $command,string ...$args): string {
        $bin='/usr/bin/'.$command;
        foreach(['/usr/bin/timeout',$bin] as $program){
            trust35($program);
            demand35(is_file($program)&&is_executable($program),'Brak narzędzia '.$program);
        }
        $proc=proc_open(['/usr/bin/timeout','--kill-after=5s','50s',$bin,...$args],
            [0=>['file','/dev/null','r'],1=>['pipe','w'],2=>STDERR],$pipes,'/',
            ['PATH'=>'/usr/bin:/usr/sbin:/bin:/sbin','LC_ALL'=>'C','SYSTEMD_PAGER'=>'cat','SYSTEMD_COLORS'=>'0']);
        demand35(is_resource($proc),'Nie można uruchomić '.$command);
        $out=stream_get_contents($pipes[1]);fclose($pipes[1]);
        $code=proc_close($proc);
        $missing=($code===4&&$command==='systemctl'&&in_array('show',$args,true)&&
            in_array('--property=LoadState',$args,true)&&trim((string)$out)==='not-found');
        demand35(($code===0||$missing)&&is_string($out),'Błąd polecenia '.$command.' '.($args[2]??$args[0]??''));
        return trim($out);
    }
    public function __construct(string $user,string $group){
        trust35(__FILE__);trust35(PHP_BINARY);trust35('/opt');trust35(UNITS35);
        demand35(PHP_OS_FAMILY==='Linux' && php_uname('m')==='x86_64' && is_dir('/run/systemd/system') && $this->run('id','-u')==='0','Wymagany Linux x86_64 z systemd oraz administrator root.');
        $record=explode(':',$this->run('getent','group',$group));
        demand35(count($record)===4 && $record[0]===$group && ctype_digit_safe35($record[2]) && in_array($record[3],['',$user],true),'Grupa nie jest dedykowana dla wybranej puli.');
        $this->gid=(int)$record[2];
        $this->uid=(int)$this->run('id','-u',$user);
        $this->primary=(int)$this->run('id','-g',$user);
        demand35(min($this->uid,$this->gid,$this->primary)>=1000 && in_array((string)$this->gid,explode(' ',$this->run('id','-G',$user)),true),'Wymagane dedykowane konto i grupa użytkownika FPM o numerach od 1000.');
        foreach(explode("\n",$this->run('getent','passwd')) as $line){
            $p=explode(':',$line);
            demand35(count($p)===7&&($p[3]!==$record[2]||$p[0]===$user),'Grupa jest używana przez inne konta.');
        }
    }
    private function ctl(string ...$args):string {return $this->run('systemctl','--no-pager','--no-ask-password',...$args);}
    public function inspect(bool $exists):void{
        foreach(['.service','.socket'] as $ext){
            $unit=NAME35.$ext;
            $state=$this->ctl('show','--property=LoadState','--value',$unit);
            if(!$exists){
                demand35($state==='not-found','Zajęta nazwa jednostki '.$unit);
                continue;
            }
            $path=$this->ctl('show','--property=FragmentPath','--value',$unit);
            $drops=$this->ctl('show','--property=DropInPaths','--value',$unit);
            demand35($drops===''&&$state==='loaded'&&$path===UNITS35.'/'.$unit,'Istnieje kolizja jednostki lub nadpisanie '.$unit);
        }
        if(!$exists)demand35(!any35(SOCK35)&&!any35(UNITS35.'/sockets.target.wants/'.NAME35.'.socket'),'Zajęta ścieżka gniazda lub konfiguracji.');
    }
    public function syntax(string $dir):void{
        $this->run('systemd-analyze','verify',$dir.'/'.NAME35.'.service',$dir.'/'.NAME35.'.socket');
    }
    public function stop():void{$this->ctl('stop',NAME35.'.socket',NAME35.'.service');}
    public function enable():void{
        $this->ctl('daemon-reload');$this->inspect(true);
        $this->ctl('enable','--now',NAME35.'.socket');
    }
    public function disable():void{
        $this->ctl('disable','--now',NAME35.'.socket');
    }
    public function reload():void{$this->ctl('daemon-reload');}
    public function probe():void{
        clearstatcache(true);
        demand35(!is_link(SOCK35)&&filetype(SOCK35)==='socket'&&fileowner(SOCK35)===0&&filegroup(SOCK35)===$this->gid&&(fileperms(SOCK35)&0777)===0660,'Błędne uprawnienia gniazda.');
        demand35($this->ctl('is-enabled',NAME35.'.socket')==='enabled'&&$this->ctl('is-active',NAME35.'.socket')==='active','Gniazdo jest wyłączone.');
        $snippet=<<<'PROBE'
            $f=stream_socket_client('unix:///run/dsllm34-fees.sock',$e,$msg,3);
            if(!$f||!stream_set_timeout($f,3)||fwrite($f,"S34 10000 800\n")!==14||
                fgets($f,96)!=="S34 10000 800 800 9200\n")exit(2);
            echo "OK";
            PROBE;
        $check=$this->run('setpriv','--no-new-privs','--reuid='.$this->uid,'--regid='.$this->primary,'--init-groups',PHP_BINARY,'-n','-r',$snippet);
        demand35($check==='OK'&&$this->ctl('is-active',NAME35.'.service')==='active','Proces nie potwierdził prowizji.');
    }
}
function ctype_digit_safe35(string $s):bool{return (bool)preg_match('/^[0-9]+$/D',$s);}

final class Controller35 {
    private const UNITS=[NAME35.'.service',NAME35.'.socket'];
    private const FILES=[NAME35,...self::UNITS];
    private readonly bool $host;
    private readonly string $statePath;
    private readonly string $pending;
    private readonly string $releases;
    public function __construct(private Manager35 $manager,private string $home,private string $units,private string $user,private string $group) {
        $this->host=$manager instanceof System35;
        demand35(!$this->host||($home===HOME35&&$units===UNITS35),'Nieobsługiwana lokalizacja usługi.');
        $this->statePath=$home.'/state.json';
        $this->pending=$home.'/pending.json';
        $this->releases=$home.'/releases';
    }
    private function secure(string $path):void {
        demand35(!is_link($path)&&realpath($path)===$path,'Niedozwolone dowiązanie lub brak pliku '.$path);
        if($this->host)trust35($path);
    }
    private function directory(string $path):void{
        if(!any35($path))demand35(mkdir($path,0755),'Nie można utworzyć '.$path);
        $this->secure($path);
        demand35(is_dir($path),'To nie jest katalog '.$path);
    }
    private function save(string $path,string $data,int $mode=0600):void{
        if(any35($path))$this->secure($path);
        $tmp=$path.'.'.bin2hex(random_bytes(6)).'.tmp';
        $stream=fopen($tmp,'xb'); demand35((bool)$stream,'Nie można utworzyć pliku tymczasowego.');
        try {
            demand35(fwrite($stream,$data)===strlen($data)&&chmod($tmp,$mode)&&fflush($stream)&&fsync($stream),'Zapis jest niepełny.');
            demand35(rename($tmp,$path),'Błąd zmiany nazwy '.$path);
        } finally {
            fclose($stream);
            if(is_file($tmp))unlink($tmp);
        }
    }
    private function validate(array $release):string{
        demand35((bool)preg_match('/^[a-f0-9]{64}$/D',$release['id']??''),'Nieprawidłowa wersja.');
        $dir=$this->releases.'/'.$release['id'];$this->secure($dir);
        foreach (self::FILES as $file){
            $p=$dir.'/'.$file;$this->secure($p);
            demand35(is_file($p)&&($release['sha256'][$file]??'')===hash_file('sha256',$p)
                &&(fileperms($p)&07777)===($file===NAME35?0755:0644),'Zmieniony plik wydania '.$p);
        }
        return $dir;
    }
    private function stage(array $pkg):array {
        $ref=['id'=>$pkg['id'],'sha256'=>[]];
        foreach(self::FILES as $n)$ref['sha256'][$n]=hash('sha256',$pkg[$n]);
        $dir=$this->releases.'/'.$ref['id'];
        if(!any35($dir)){
            $temp=$this->releases.'/.new-'.bin2hex(random_bytes(8));
            $this->directory($temp);
            foreach(self::FILES as $file)$this->save($temp.'/'.$file,$pkg[$file],$file===NAME35?0755:0644);
            demand35(rename($temp,$dir),'Nie można opublikować wersji.');
        }
        $this->manager->syntax($this->validate($ref));
        return $ref;
    }
    private function compare(?array $current):void{
        if($current)$this->validate($current);
        foreach(self::UNITS as $name){
            $target=$this->units.'/'.$name;
            if(!$current){demand35(!any35($target),'Zajęta ścieżka '.$target);continue;}
            $this->secure($target);
            demand35(is_file($target)&&hash_file('sha256',$target)===$current['sha256'][$name],'Zmieniono jednostkę '.$name);
        }
    }
    private function change(?array $release):void{
        if($release){
            $dir=$this->validate($release);
            foreach(self::UNITS as $name)$this->save($this->units.'/'.$name,file_get_contents($dir.'/'.$name),0644);
            $this->manager->enable();
            $this->compare($release);
            $this->manager->probe();
        }else{
            foreach(self::UNITS as $name){
                $dst=$this->units.'/'.$name;
                if(any35($dst)){$this->secure($dst);demand35(unlink($dst),'Nie można odłączyć jednostki.');}
            }
            $this->manager->reload();
        }
    }
    public function apply(string $cmd,array $package):string{
        umask(0022);
        $this->secure($this->units);
        if($cmd==='install')$this->directory($this->home);
        $this->secure($this->home);
        $lock=fopen($this->home,'rb');
        demand35((bool)$lock&&flock($lock,$cmd==='verify'?LOCK_SH|LOCK_NB:LOCK_EX|LOCK_NB),'Instalator jest już uruchomiony.');
        try {
            demand35(!any35($this->pending),'Niedokończona transakcja. Sprawdź pending.json i instrukcję odtworzenia.');
            $state=['user'=>$this->user,'group'=>$this->group,'current'=>null,'previous'=>null];
            if(any35($this->statePath)){
                $this->secure($this->statePath);
                $state=json_decode(file_get_contents($this->statePath),true,20,JSON_THROW_ON_ERROR);
                demand35(($state['user']??null)===$this->user&&($state['group']??null)===$this->group
                    &&array_key_exists('current',$state)&&array_key_exists('previous',$state),'Inna instalacja lub uszkodzony stan.');
            }
            $old=$state['current'];
            $this->compare($old);
            $this->manager->inspect($old!==null);
            if($cmd==='verify'){
                demand35($old!==null,'Brak zainstalowanej usługi.');
                $this->manager->syntax($this->validate($old));
                $this->manager->probe();
                return 'OK · aktywna wersja '.$old['id'].' · prowizja 800 gr';
            }
            if($cmd==='install'){
                $this->directory($this->releases);
                $next=$this->stage($package);
                if($next===$old){
                    $this->manager->probe();return 'OK · wersja jest już aktywna';
                }
            }else{
                demand35($cmd==='rollback'&&$old!==null,'Brak instalacji do wycofania.');
                $next=$state['previous'];
                if($next)$this->manager->syntax($this->validate($next));
            }
            $this->save($this->pending,json_encode(['before'=>$state,'target'=>$next],JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR)."\n");
            try{
                if($old){
                    $this->manager->stop();
                    if(!$next)$this->manager->disable();
                }
                $this->change($next);
                $this->manager->inspect($next!==null);
                $state['previous']=$next?$old:null;
                $state['current']=$next;
                $this->save($this->statePath,json_encode($state,JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT)."\n");
            }catch(Throwable $failure){
                try{
                    try{$this->manager->stop();}catch(Throwable $stop){if($old)throw $stop;}
                    if(!$old){
                        try{$this->manager->disable();}catch(Throwable $ignore){}
                    }
                    $this->change($old);
                    $this->manager->inspect($old!==null);
                    demand35(unlink($this->pending),'Nie można zamknąć transakcji.');
                }catch(Throwable $rollback){
                    throw new RuntimeException('Wymagane ręczne odtworzenie z pending.json. '.$rollback->getMessage().' Pierwotny błąd. '.$failure->getMessage());
                }
                throw new RuntimeException('Przywrócono poprzedni stan. '.$failure->getMessage());
            }
            demand35(unlink($this->pending),'Zatwierdzono stan, sprawdź pending.json.');
            return $next?'OK · aktywowano '.$next['id'].' · prowizja 800 gr':'OK · wycofano pierwsze wydanie i odłączono jednostki';
        }finally{fclose($lock);}
    }
}

if (realpath($_SERVER['SCRIPT_FILENAME']??'')===__FILE__){
    try{
        [$cmd,$user,$group,$apply]=args35($argv);
        $pkg=Package35::render(dirname(__DIR__,2).'/plesk',HOME35,$group);
        if($cmd==='plan'||(!$apply&&$cmd!=='verify')){
            echo "PLAN · brak zmian na serwerze\nZweryfikowana wersja ".$pkg['id']."\n";
            echo "Pula $user · grupa $group · gniazdo ".SOCK35."\n";
            echo 'Jednostki '.UNITS35.' · pliki '.HOME35."\n";
            if($cmd==='rollback')echo "Pierwsze wycofanie bez poprzedniej wersji odłącza usługę. Najpierw włącz obliczenia PHP.\n";
            echo "Zapis wymaga install lub rollback z flagą --apply.\n";
            exit(0);
        }
        $manager=new System35($user,$group);
        echo (new Controller35($manager,HOME35,UNITS35,$user,$group))->apply($cmd,$pkg)."\n";
    }catch(Throwable $e){fwrite(STDERR,"BŁĄD · ".$e->getMessage()."\n");exit(1);}
}
