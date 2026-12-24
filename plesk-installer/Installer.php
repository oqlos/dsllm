<?php
declare(strict_types=1);
/** Unprivileged, offline, manifest-pinned release installer for the four private pilot hosts. */
final class Installer35 {
    private const SHA='67e27eb2d8eb4ae0dbd1451a0d33791b7fa1ae0b04a29090c25b298c0452185d';
    private const KEYS=['WDROZENIA','APPLICATION','SZYBKAWYCENA','PERSONAUTH'];
    private const LOOP=['http://127.0.0.1:8411','http://127.0.0.1:8412','http://127.0.0.1:8413','http://127.0.0.1:8414'];
    private string $src,$base,$action;
    private array $options=[],$list=[];
    private int $uid;
    private $lock=null;
    private static function check(bool $ok,string $why):void { if(!$ok)throw new RuntimeException($why); }
    private static function json(array $a):string{return json_encode($a,JSON_THROW_ON_ERROR|JSON_UNESCAPED_SLASHES)."\n";}
    private static function plain(string $p):bool{return is_file($p)&&!is_link($p)&&realpath($p)===$p;}
    public function __construct(array $args){
        $this->action=array_shift($args);
        self::check(in_array($this->action,['plan','apply','rollback','status','probe'],true),'Nieznana komenda. Uruchom help.');
        foreach($args as $arg){
            self::check(preg_match('/^--([a-z-]+)(?:=(.+))?$/D',$arg,$m)===1,'Oczekiwano parametrów --nazwa=wartość.');
            $k=$m[1];$v=$m[2]??true;
            self::check(!isset($this->options[$k])&&in_array($k,['local','private-staging','target','domains','socket'],true)
                &&(is_bool($v)===in_array($k,['local','private-staging'],true)),'Powtórzony lub niepoprawny parametr '.$k);
            $this->options[$k]=$v;
        }
        self::check(isset($this->options['target']),'Podaj --target=/pełna/ścieżka/dsllm');
        $this->base=rtrim($this->options['target'],'/');
        $this->src=dirname(__DIR__).'/plesk';
        self::check(PHP_VERSION_ID>=80200&&PHP_INT_SIZE===8&&PHP_OS_FAMILY==='Linux','Wymagany Linux i 64-bitowy PHP 8.2 lub nowszy.');
        foreach(['sodium','openssl','session','mbstring','json','ctype','hash','fileinfo','filter','zlib'] as $x)
            self::check(extension_loaded($x),'Brak modułu '.$x);
        foreach(['putenv','symlink','readlink','rename','flock','fsync'] as $x) self::check(function_exists($x),'Wyłączona funkcja '.$x);
        foreach(['SW_DATA','SW_PROFILE','SW_SITE','SW_IDCARD','SW_ACCOUNTING','SW_VERIFY_DNS','DSLLM_SORUST_SOCKET',...array_map(fn($x)=>'SW_'.$x.'_URL',self::KEYS)] as $key)
            self::check(getenv($key)===false,"Usuń zmienną $key na czas instalacji. Konfigurację przekaż parametrami.");
        $this->uid=function_exists('posix_geteuid')?posix_geteuid():(int)fileowner('/proc/self');
        self::check($this->uid>0,'Użyj konta systemowego subskrypcji Plesk, bez praw roota.');
        self::check((bool)preg_match('~^/(?:[A-Za-z0-9_-][A-Za-z0-9_.-]*/)+[A-Za-z0-9_-][A-Za-z0-9_.-]*$~D',$this->base)
            && !preg_match('~/(?:httpdocs|httpsdocs|public_html|public|htdocs)(?:/|$)~i',$this->base)
            && !str_starts_with($this->base.'/',dirname(__DIR__).'/')
            && !str_starts_with(dirname(__DIR__).'/', $this->base.'/'),'Cel musi być poza pakietem i katalogiem WWW. Użyj bezwzględnej ścieżki bez dowiązań i spacji.');
        if(!in_array($this->action,['plan','apply'],true)) self::check(count($this->options)===1,'Ta komenda przyjmuje tylko --target.');
    }
    private function manifest():void{
        $file=$this->src.'/SHA256SUMS.txt';
        self::check(self::plain($file)&&hash_file('sha256',$file)===self::SHA,'Niezgodny manifest źródłowy dsllm/plesk.');
        $this->list=['SHA256SUMS.txt'=>self::SHA];
        foreach(file($file,FILE_IGNORE_NEW_LINES) as $line){
            [$hash,$name]=explode('  ',$line,2);
            $this->list[$name]=$hash;
        }
    }
    private function verifyFiles(string $dir,bool $strict):void{
        foreach($this->list as $name=>$hash){
            $file=$dir.'/'.$name;
            self::check(self::plain($file)&&hash_file('sha256',$file)===$hash,'Brak lub uszkodzenie pliku '.$name);
        }
        if(!$strict)return;
        $expected=$this->list+['config/local.php'=>'','deployment.json'=>''];
        $it=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::SELF_FIRST);
        foreach($it as $e){
            $rel=substr($e->getPathname(),strlen($dir)+1);
            self::check(!$e->isLink()&&$e->getOwner()===$this->uid&&($e->getPerms()&0022)===0&&($e->isDir()||isset($expected[$rel])),'Obcy plik, właściciel lub niebezpieczne prawa w wydaniu '.$rel);
        }
    }
    private function config(array $origins,string $socket,bool $ack):array{
        self::check(count($origins)===4&&count(array_unique($origins))===4,'Podaj cztery różne domeny w ustalonej kolejności.');
        if($origins!==self::LOOP)foreach($origins as $url){
            $host=substr($url,8);
            self::check(str_starts_with($url,'https://')&&$host===strtolower($host)&&filter_var($host,FILTER_VALIDATE_DOMAIN,FILTER_FLAG_HOSTNAME)
                &&(preg_match('/[.](test|local|internal|localhost)$/D',$host)||($ack&&preg_match('/(^|[.])(demo|dev|lab|test|stage|staging)[.][a-z0-9.-]+[.][a-z]{2,}$/D',$host))),
                'Dozwolone są wyłącznie odizolowane domeny testowe. Sprawdź --private-staging.');
        }
        self::check($socket===''||(strlen($socket)<=103&&!str_contains($socket,'..')&&preg_match('~^/(?:[A-Za-z0-9_.-]+/)*[A-Za-z0-9_.-]+[.]sock$~D',$socket)),'Błędna ścieżka --socket.');
        return ['format'=>1,'manifest'=>self::SHA,'profile'=>'demo','origins'=>$origins,'socket'=>$socket,'storage'=>$this->base.'/shared/var','private_staging'=>$ack];
    }
    private function requested():array{
        $o=$this->options;
        self::check(isset($o['local'])!==isset($o['domains']),'Wybierz --local lub --domains=...');
        $origins=isset($o['local'])?self::LOOP:array_map(fn($n)=>'https://'.$n,explode(',',$o['domains']));
        return $this->config($origins,$o['socket']??'',isset($o['private-staging']));
    }
    private static function settings(array $c):string{
        $env=['SW_PROFILE'=>'demo','SW_DATA'=>$c['storage'],'SW_IDCARD'=>'0','SW_VERIFY_DNS'=>'0','SW_ACCOUNTING'=>'simulation','DSLLM_SORUST_SOCKET'=>$c['socket']];
        foreach(self::KEYS as $n=>$key)$env['SW_'.$key.'_URL']=$c['origins'][$n];
        return "<?php\ndeclare(strict_types=1);\nreturn ".var_export($env,true).";\n";
    }
    private function ensureDir(string $p,int $mode=0700):void{
        self::check(!is_link($p),'Niedozwolone dowiązanie katalogu.');
        if(!file_exists($p)){mkdir($p,$mode);chmod($p,$mode);}
        self::check(is_dir($p)&&realpath($p)===$p&&fileowner($p)===$this->uid&&(fileperms($p)&0022)===0,'Katalog ma innego właściciela, dowiązanie lub błędne uprawnienia. '.$p);
    }
    private function prepare():void{
        $root=$this->base;
        $this->ensureDir($root,0711);
        $lock=$root.'/.dsllm.lock';
        self::check(!is_link($lock)&&(!file_exists($lock)||self::plain($lock)),'Błędna blokada.');
        $this->lock=fopen($lock,'c+b');
        self::check(flock($this->lock,LOCK_EX|LOCK_NB),'Inna instalacja jest już w toku.');
        $marker=$root.'/.dsllm-install';
        if(!file_exists($marker)){
            self::check(!array_diff(scandir($root),['.','..','.dsllm.lock']),'Katalog nie jest pusty i nie należy do instalatora.');
            file_put_contents($marker,"dsllm-35\n");
        }
        self::check(self::plain($marker)&&file_get_contents($marker)==="dsllm-35\n",'Obcy katalog.');
        $this->ensureDir($root.'/releases',0711);
        $this->ensureDir($root.'/shared');
        $this->ensureDir($root.'/shared/var');
        self::check((fileperms($root.'/shared')&0077)===0&&(fileperms($root.'/shared/var')&0077)===0,'Katalog danych musi mieć prawa 0700.');
    }
    private function link(string $key):?string{
        $path=$this->base.'/'.$key;
        if(!is_link($path)){
            self::check(!file_exists($path),'Istnieje zwykły plik lub katalog '.$key);return null;
        }
        $dest=readlink($path);
        self::check((bool)preg_match('~^releases/[a-f0-9]{20}$~D',$dest),'Obce dowiązanie '.$key);
        return basename($dest);
    }
    private function activate(string $key,string $id):void{
        $tmp=$this->base.'/.next-'.bin2hex(random_bytes(6));
        symlink('releases/'.$id,$tmp);
        try{rename($tmp,$this->base.'/'.$key);}finally{if(is_link($tmp))unlink($tmp);}
        clearstatcache(true);
    }
    private static function id(array $cfg):string{return substr(hash('sha256',self::json($cfg)),0,20);}
    private function release(string $id):string{return $this->base.'/releases/'.$id;}
    private function stage(string $id,array $c):void{
        $dest=$this->release($id);
        self::check(!is_link($dest),'Wydanie nie może być dowiązaniem.');
        if(is_dir($dest))return;
        $p=$this->base.'/releases/.incoming-'.bin2hex(random_bytes(8));
        mkdir($p,0700);
        try{
            foreach($this->list as $rel=>$h){
                $dst=$p.'/'.$rel;
                if(!is_dir(dirname($dst)))mkdir(dirname($dst),0700,true);
                copy($this->src.'/'.$rel,$dst);
                $exec=str_ends_with($rel,'.sh')||$rel==='tests/sorust-init'||$rel==='sorust/component/_bin/dsllm34-fees';
                chmod($dst,str_starts_with($rel,'public/')?0644:($exec?0700:0600));
            }
            file_put_contents($p.'/deployment.json',self::json($c));
            file_put_contents($p.'/config/local.php',self::settings($c));
            chmod($p.'/public',0755);chmod($p,0711);
            $this->verifyFiles($p,true);
            rename($p,$dest);
        }finally{
            if(is_dir($p)){
                foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator($p,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST) as $f)
                    $f->isDir()&&!$f->isLink()?rmdir($f->getPathname()):unlink($f->getPathname());
                rmdir($p);
            }
        }
    }
    private function read(string $id):array{
        $p=$this->release($id);
        $this->verifyFiles($p,true);
        $raw=file_get_contents($p.'/deployment.json');
        $m=json_decode($raw,true,8,JSON_THROW_ON_ERROR);
        $cfg=$this->config($m['origins'],$m['socket'],$m['private_staging']);
        self::check(self::id($cfg)===$id&&self::json($cfg)===$raw&&file_get_contents($p.'/config/local.php')===self::settings($cfg),'Niespójna konfiguracja wydania.');
        return $cfg;
    }
    private function health(string $id,array $cfg):void{
        $dir=$this->release($id);
        require $dir.'/src/Core.php';
        self::check(array_values(origins())===$cfg['origins']&&DATA_ROOT===$cfg['storage'],'PHP odczytuje inną konfigurację.');
        self::check(fees(10000)===['fee_grosz'=>800,'seller_grosz'=>9200],'Niepoprawny podział prowizji.');
        foreach(Studio::PROFILES as $slug){StudioPackages::nativeFiles($slug);}
        $new=!is_file(DATA_ROOT.'/.initialized');
        self::check(!$new||($this->action==='apply'&&!$this->link('current')&&count(scandir(DATA_ROOT))===2),'Brak oznaczenia wolumenu. Przywróć dane z kopii zapasowej.');
        volume();secure_dir(DATA_ROOT.'/sessions');
        $n=0;
        foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator(DATA_ROOT,FilesystemIterator::SKIP_DOTS)) as $p){
            self::check(!$p->isLink(),'Dowiązanie w katalogu danych.');
            if($p->isFile()&&str_ends_with($p->getFilename(),'.svgdoc.svg')){
                store_read(substr($p->getPathname(),strlen(DATA_ROOT)+1,-11));++$n;
            }
        }
        echo 'PASS PHP '.PHP_VERSION.' · '.Sorust34::mode().' · 3 marki · 12 pakietów · dokumenty '.$n."\n";
    }
    public function run():void{
        $this->manifest();$root=$this->base;
        if(in_array($this->action,['plan','apply'],true)){
            $this->verifyFiles($this->src,false);
            $cfg=$this->requested();$id=self::id($cfg);
            self::check(!is_link($root)&&realpath(dirname($root))===dirname($root),'Brak katalogu nadrzędnego lub ścieżka zawiera dowiązanie.');
            echo "DSLLM 36 · demo · wydanie $id\n".implode("\n",$cfg['origins'])."\nPubliczny katalog $root/current/public\n";
            if($this->action==='plan'){echo "PLAN · bez zapisu\n";return;}
        }else self::check(self::plain($root.'/.dsllm-install'),'Nie ma takiej instalacji.');
        $this->prepare();$old=$this->link('current');$previous=$this->link('previous');
        if($this->action==='apply')$this->stage($id,$cfg);
        else $id=($this->action==='rollback'?$previous:$old)??throw new RuntimeException('Brak żądanego wydania.');
        $cfg=$this->read($id);
        $this->health($id,$cfg);
        if($this->action==='probe')$this->probe($cfg);
        if($id!==$old){
            if($old)$this->activate('previous',$old);
            $this->activate('current',$id);
            echo "ACTIVATED $id\n";
        }else echo "CURRENT $id\n";
    }
    private function probe(array $cfg):void{
        foreach($cfg['origins'] as $i=>$url){
            $ctx=stream_context_create(['http'=>['timeout'=>8,'ignore_errors'=>true,'follow_location'=>0],'ssl'=>['verify_peer'=>true,'verify_peer_name'=>true]]);
            $buf=@file_get_contents($url.'/healthz',false,$ctx,0,8192);
            self::check(is_string($buf)&&preg_match('~^HTTP/\S+ 200 ~',$http_response_header[0]??''),"Brak poprawnej odpowiedzi z $url/healthz");
            $a=json_decode($buf,true,8,JSON_THROW_ON_ERROR);
            self::check($a['ok']===true&&$a['platform']===strtolower(self::KEYS[$i])&&$a['runtime']==='php'&&$a['fees']===Sorust34::mode()&&$a['version']===34&&$a['test_fee_grosz']===800&&$a['environment']==='demo','Niezgodna konfiguracja FPM.');
            echo "PASS $url/healthz\n";
        }
    }
}
