<?php
declare(strict_types=1);
// Only this directory is a document root. PHP-FPM must not serve source, credentials or releases.
ini_set('display_errors','0');
ini_set('log_errors','1');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Referrer-Policy: same-origin');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'self'; connect-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; object-src 'none'; base-uri 'none'; img-src 'self' blob: data:; media-src 'self' blob:; worker-src 'self' blob:");
set_exception_handler(static function(Throwable $e){
    $id=bin2hex(random_bytes(6));
    $ok=$e instanceof ApiError;
    $status=$ok?$e->status:500;
    if(!$ok||$status>=500)error_log("DSLLM $id ".get_class($e).' '.basename($e->getFile()).':'.$e->getLine());
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['detail'=>$ok?$e->getMessage():'Nie udało się wykonać operacji. Sprawdź dziennik serwera.','code'=>$ok?($e->errorCode?:'HTTP_'.$status):'INTERNAL','trace'=>$id],JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
});
require_once dirname(__DIR__).'/src/Core.php';
require_once APP_ROOT.'/sorust/Sorust34.php';
$site=site();
$method=$_SERVER['REQUEST_METHOD'];
$path=explode('?',$_SERVER['REQUEST_URI'],2)[0];
if(strlen($path)>1536||!str_starts_with($path,'/')||preg_match('~(?:%2f|%5c|//|[\x00-\x20\\\\])~i',$path))fail(400,'Błędna ścieżka.');
$path=rawurldecode($path);
if(str_contains($path,'..')||preg_match('/[\x00-\x1f\\\\]/',$path))fail(400,'Nieprawidłowa ścieżka.');
if(!in_array($method,['GET','HEAD','POST','PUT','PATCH','DELETE'],true))fail(405,'Niedozwolona metoda.');
if($method==='HEAD')$method='GET';
$profile=getenv('SW_PROFILE')?:'demo';
if(!in_array($profile,['demo','external'],true))fail(503,'Sprawdź SW_PROFILE.');
if($profile==='external'&&!str_starts_with(origin(),'https://'))fail(503,'Wymagany HTTPS.');
if($path==='/healthz'&&$method==='GET'){
    $result=fees(10000);
    respond(json_data(['ok'=>true,'platform'=>$site,'environment'=>$profile,'version'=>34,'lab_release'=>36,'runtime'=>'php','fees'=>Sorust34::mode(),'test_fee_grosz'=>$result['fee_grosz'],'commerce'=>$profile==='demo'&&$site==='szybkawycena','e2ee'=>$profile==='demo'&&$site==='szybkawycena','svgdoc'=>'studio/2']),'application/json');
}
if($profile==='external'&&!in_array($path,['/','/p0.css','/p0.js','/auth/me','/auth/start','/auth/callback','/auth/logout','/auth/step-up'],true)
   && !str_starts_with($path,'/api/core/'.$site.'/') && !str_starts_with($path,'/api/apps/'.$site.'/'))fail(404,'Funkcja wyłączona w trybie konta.');
if($method==='GET'&&$site!=='personauth'){
    $name=match(true){
        $profile==='demo'&&(($site==='szybkawycena'&&preg_match('~^/projekt/(kuchnie-poznan|cnc-lodz|serwis-gdansk)$~D',$path))||($site==='wdrozenia'&&$path==='/wyniki'))=>'p2.html',
        $profile==='demo'&&in_array($path,['/p2.css','/p2.js'],true)=>substr($path,1),
        $path==='/'||($site==='szybkawycena'&&preg_match('~^/shop/[a-z][a-z0-9-]{1,30}[a-z0-9]$~D',$path))=>'p0.html',
        $site==='szybkawycena'&&preg_match('~^/zakupy/(kuchnie-poznan|cnc-lodz|serwis-gdansk)$~D',$path)=>'commerce33.html',
        in_array($path,['/p0.css','/p0.js','/commerce33.css','/commerce33.js'],true)=>substr($path,1),
        default=>null};
    if($name!==null){
        $mime=['html'=>'text/html','css'=>'text/css','js'=>'application/javascript'][pathinfo($name,PATHINFO_EXTENSION)];
        respond(file_get_contents(APP_ROOT.'/resources/ui/'.$name),$mime.'; charset=utf-8');
    }
}
secure_dir(DATA_ROOT.'/sessions');
session_name('DS34'.$site);
session_save_path(DATA_ROOT.'/sessions');
ini_set('session.use_strict_mode','1');ini_set('session.use_only_cookies','1');
session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>str_starts_with(origin(),'https://'),'httponly'=>true,'samesite'=>'Lax']);
if(!session_start())fail(503,'Nie można otworzyć sesji.');
if(($_SESSION['site']??$site)!==$site)fail(403,'Sesja z innej domeny.');
$_SESSION['site']=$site;
$body=[];
if($method!=='GET'){
    if(($_SERVER['HTTP_ORIGIN']??origin())!==origin()||($_SERVER['HTTP_SEC_FETCH_SITE']??'')==='cross-site')fail(403,'Obca domena.');
    if((int)($_SERVER['CONTENT_LENGTH']??0)>39000000)fail(413,'Za duże żądanie.');
    $type=strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]));
    if($type==='application/json'){
        if(($_SERVER['HTTP_X_DSLLM']??'')!=='1'&&!(in_array($path,['/api/v1/stats/events','/api/v1/estimate'],true)&&($_SERVER['HTTP_X_SW21']??'')==='1'))fail(403,'Brak nagłówka aplikacji.');
        $raw=file_get_contents('php://input',false,null,0,39000001);
        if(strlen($raw)>39000000)fail(413,'Za duże żądanie.');
        try{$body=json_decode($raw,true,64,JSON_THROW_ON_ERROR);}catch(JsonException){fail(400,'Nieprawidłowy JSON.');}
        if(!is_array($body)||!str_starts_with(ltrim($raw),'{'))fail(422,'Wymagany obiekt.');
        unset($raw);
    }elseif(in_array($type,['multipart/form-data','application/x-www-form-urlencoded'],true)){
        $body=$_POST;
        if(!isset($_POST['_csrf'])||!is_string($_POST['_csrf'])||!hash_equals(csrf(),$_POST['_csrf']))fail(403,'Odśwież formularz.');
        unset($body['_csrf']);
    }else fail(415,'Wymagany JSON lub formularz.');
}
if(str_starts_with($path,'/auth/')||$site==='personauth'){
    $result=Auth::route($method,$path,$body);
    if($result===null)fail(404,'Nie ma takiej operacji.');
    respond(json_data($result),'application/json; charset=utf-8');
}
$actor=Auth::actor();
if($profile==='external'&&!$actor)fail(401,'Zaloguj się do portalu.');
if(!$actor&&isset($_SERVER['HTTP_AUTHORIZATION']))fail(401,'Sesja wygasła.');
if($method!=='GET'&&!empty($actor['reviewer'])&&!str_ends_with($path,'/ask'))fail(403,'Konto tylko do odczytu.');
if($path==='/api/ops/health'&&$method==='GET'){
    require_actor($actor,'admin');
    respond(json_data(['runtime'=>'php','store'=>'svgdoc','version'=>34,'fees'=>Sorust34::mode(),'php'=>PHP_VERSION,'extensions'=>['sodium'=>extension_loaded('sodium'),'zlib'=>extension_loaded('zlib')]]),'application/json');
}
if(str_starts_with($path,'/api/p2/'))session_write_close();
$modules=['Pilot36','Studio'];
if($site==='wdrozenia')$modules[]='Sales';
if($site==='szybkawycena')$modules=array_merge($modules,['Commerce','Projects']);
if($site==='szybkawycena'&&str_starts_with($path,'/api/v1/'))$modules[]='Legacy';
foreach($modules as $module){
    $result=$module::route($method,$path,$body,$actor);
    if($result!==null)respond(json_data($result),'application/json; charset=utf-8');
}
fail(404,'Nie znaleziono zasobu.');
