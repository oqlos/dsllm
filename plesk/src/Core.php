<?php
declare(strict_types=1);
/** DSLLM 36, API 34. No database or Python runtime. All mutable business state lives outside public/. */
define('APP_ROOT', dirname(__DIR__));
umask(0077);
$settings = APP_ROOT.'/config/local.php';
if (is_file($settings)) {
    $values = require $settings;
    foreach ($values as $k=>$v) {
        if (!preg_match('/^(?:(?:SW|DSLLM)_[A-Z0-9_]+|OQLLM_(?:MODE|BASE_URL|POLICY_FILE|API_KEY_FILE))$/D',(string)$k) || !is_string($v)) throw new RuntimeException('Nieprawidłowa konfiguracja');
        if (getenv($k)===false) putenv($k.'='.$v);
    }
}
define('DATA_ROOT',rtrim(getenv('SW_DATA') ?: APP_ROOT.'/var','/'));
spl_autoload_register(static function ($c) {
    if (preg_match('/^[A-Za-z][A-Za-z0-9_]*$/D',$c) && is_file($p=__DIR__.'/'.$c.'.php')) require_once $p;
});
final class ApiError extends RuntimeException {
    public function __construct(public int $status,string $detail,public string $errorCode=''){parent::__construct($detail,$status);}
}
function fail(int $status,string $detail,string $code=''):never {throw new ApiError($status,$detail,$code);}
function h(string $s):string{return htmlspecialchars($s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function json_data(mixed $v):string{return json_encode($v,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR,96);}
function origins():array{
    $result=[];
    foreach(['wdrozenia'=>8411,'application'=>8412,'szybkawycena'=>8413,'personauth'=>8414] as $n=>$port){
        $url=rtrim(getenv('SW_'.strtoupper($n).'_URL')?:"http://127.0.0.1:$port",'/');
        if(!preg_match('~^https://[a-z0-9][a-z0-9.-]*(?::[0-9]{1,5})?$|^http://(?:localhost|127\.0\.0\.1):[0-9]{1,5}$~D',$url))fail(503,'Sprawdź pochodzenie portalu.');
        $result[$n]=$url;
    }
    if(count(array_unique($result))!==4)fail(503,'Każdy portal musi mieć osobny adres.');
    return $result;
}
function site():string{
    if(PHP_SAPI==='cli')return getenv('SW_SITE')?:'szybkawycena';
    $host=strtolower($_SERVER['HTTP_HOST']??'');
    $secure=!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off';
    foreach(origins() as $n=>$base){
        if($base===($secure?'https://':'http://').$host)return $n;
    }
    fail(421,'Nieznana domena lub protokół.');
}
function origin(?string $site=null):string{return origins()[$site??site()]??fail(500,'Nieznany portal.');}
function require_actor(?array $actor,string ...$roles):array{
    if(!$actor||($actor['role']??'guest')==='guest')fail(401,'Zaloguj się, aby kontynuować.');
    if($roles&&!in_array($actor['role'],$roles,true))fail(403,'Brak uprawnień do tej operacji.');
    return $actor;
}
function csrf():string{return $_SESSION['csrf']??=bin2hex(random_bytes(24));}
function respond(string $bytes,string $mime='application/octet-stream',?string $filename=null,int $status=200,array $headers=[]):never{
    http_response_code($status);
    header('Content-Type: '.$mime);
    if($filename!==null){
        $plain=preg_replace('/[^a-zA-Z0-9._-]/','_',basename($filename));
        header("Content-Disposition: attachment; filename=\"$plain\"; filename*=UTF-8''".rawurlencode(basename($filename)));
    }
    foreach($headers as $k=>$v)header($k.': '.$v);
    if(($_SERVER['REQUEST_METHOD']??'GET')!=='HEAD')echo $bytes;
    exit;
}
function redirect(string $location,int $status=303):never{
    if(preg_match('/[\x00-\x20\\\\]/',$location)||str_starts_with($location,'//'))fail(400,'Nieprawidłowy adres.');
    if(!str_starts_with($location,'/')){
        $ok=false;
        foreach([...array_values(origins()),'https://personauth.com'] as $allowed)if(str_starts_with($location,$allowed.'/'))$ok=true;
        if(!$ok)fail(403,'Obca domena.');
    }
    header('Location: '.$location,true,$status);exit;
}
function secure_dir(string $dir):void{
    if(!is_dir($dir)&& !@mkdir($dir,0700,true)&&!is_dir($dir))throw new RuntimeException('Nie udało się utworzyć folderu.');
    if(!str_starts_with($dir,'/')||realpath($dir)!==$dir||str_starts_with($dir.'/',APP_ROOT.'/public/'))throw new RuntimeException('Nieprawidłowy katalog danych.');
}
function lock_file(string $path,int $mode,callable $fn):mixed{
    if(is_link($path))fail(500,'Nieprawidłowa blokada.');
    $fp=fopen($path,'c+b');
    if(!$fp||!flock($fp,$mode))fail(503,'Brak blokady zapisu.');
    try{return $fn();}finally{flock($fp,LOCK_UN);fclose($fp);}
}
function atomic_write(string $path,string $s):void{
    $temp=$path.'.'.bin2hex(random_bytes(12)).'.tmp';
    $file=fopen($temp,'xb');
    if(!$file)fail(507,'Nie można zapisać danych.');
    try{
        if(fwrite($file,$s)!==strlen($s)||!fflush($file)||(!fsync($file)))fail(507,'Zapis jest niepełny.');
        if(!rename($temp,$path))fail(507,'Błąd zamiany pliku.');
    }finally{fclose($file);if(is_file($temp))unlink($temp);}
}
function volume():array{
    static $v=null;
    if($v!==null)return $v;
    secure_dir(DATA_ROOT);
    return $v=lock_file(DATA_ROOT.'/.init.lock',LOCK_EX,static function(){
        $key=DATA_ROOT.'/.volume';
        if(is_link($key))fail(503,'Odmowa odczytu klucza.');
        if(!is_file($key)){
            if(is_file(DATA_ROOT.'/.initialized')||(getenv('SW_PROFILE')==='external'&&PHP_SAPI!=='cli'))fail(503,'Przywróć lub zainicjuj klucz z konsoli.');
            $seed=random_bytes(32);$salt=random_bytes(16);
            $dk=openssl_pbkdf2(hash_hmac('sha256','storage-pass',$seed),$salt,32,600000,'sha256');
            if($dk===false)throw new RuntimeException('PBKDF2');
            atomic_write($key,$seed.$salt.$dk);
        }
        $bytes=file_get_contents($key);
        if(strlen($bytes)!==80||fileperms($key)&0077)fail(503,'Sprawdź uprawnienia klucza wolumenu.');
        if(!file_exists(DATA_ROOT.'/.initialized'))atomic_write(DATA_ROOT.'/.initialized',"34\n");
        return [substr($bytes,0,32),substr($bytes,32,16),substr($bytes,48,32)];
    });
}
function secret(string $label):string{return hash_hmac('sha256',$label,volume()[0],true);}
function state_path(string $key):string{
    if(strlen($key)>250||!preg_match('~^[a-zA-Z0-9_-][a-zA-Z0-9._-]*(?:/[a-zA-Z0-9_-][a-zA-Z0-9._-]*)*$~D',$key)||str_contains($key,'..'))fail(422,'Nieprawidłowa nazwa dokumentu.');
    $path=DATA_ROOT.'/'.$key.'.svgdoc.svg';
    secure_dir(dirname($path));
    if(is_link($path))fail(503,'Nieprawidłowy plik danych.');
    return $path;
}
function store_load(string $path,string $key):array{
    if(!is_file($path))return [];
    if(filesize($path)>85000000)fail(413,'Dokument jest zbyt duży.');
    try{return SvgDoc::restore($key,file_get_contents($path));}
    catch(Throwable $e){error_log('DSLLM storage error '.get_class($e).' '.hash('sha256',$key)); fail(503,'Nie można potwierdzić integralności danych. Sprawdź kopię wolumenu.','STORE_INTEGRITY');}
}
function store_read(string $key):array{
    $path=state_path($key);
    return lock_file($path.'.lock',LOCK_SH,fn()=>store_load($path,$key));
}
function store_update(string $key,callable $fn):mixed{
    $path=state_path($key);
    return lock_file($path.'.lock',LOCK_EX,static function()use($path,$key,$fn){
        $data=store_load($path,$key);
        $result=$fn($data);
        atomic_write($path,SvgDoc::snapshot($key,$data));
        clearstatcache(true,$path);
        return $result;
    });
}
function fees(int $amount,int $bps=800):array{
    require_once APP_ROOT.'/sorust/Sorust34.php';
    return Sorust34::split($amount,$bps);
}
