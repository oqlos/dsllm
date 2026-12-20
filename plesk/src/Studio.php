<?php
declare(strict_types=1);

/** Application control plane, deployments and pilot storefronts. */
final class Studio {
    public const SLUG='[a-z][a-z0-9-]{1,30}[a-z0-9]';
    public const PROFILES=['kitchen'=>'kuchnie-poznan','cnc'=>'cnc-lodz','service'=>'serwis-gdansk'];

    public static function check(bool $valid,int $code=422,string $detail='Sprawdź dane formularza.'): void {
        if (!$valid) fail($code,$detail);
    }
    public static function params(array $data,array $required,array $extra=[]): void {
        self::check(!array_diff(array_keys($data),$required,$extra) && !array_diff($required,array_keys($data)));
    }
    public static function text(mixed $s,int $max=80):string {
        self::check(is_string($s) && trim($s)!=='' && preg_match('/^.{1,'.$max.'}$/uD',$s)===1 &&
            !preg_match('/[<>\x00-\x1f\x7f-\x9f\x{202A}-\x{202E}\x{2066}-\x{2069}]|sk-or-|Bearer\s|-----BEGIN .* KEY|(?:password|token|secret|hasło|api_key)\s*[:=]/iu',$s));
        return trim($s);
    }
    public static function resource(string $name):array {
        static $cache=[];
        self::check((bool)preg_match('/^[a-z0-9.-]+$/D',$name) && !str_contains($name,'..'));
        return $cache[$name]??=json_decode(file_get_contents(APP_ROOT.'/resources/studio/'.$name.'.json'),true,64,JSON_THROW_ON_ERROR);
    }
    public static function tenant(?array $actor):string {
        $tenant=$actor['tenant']??'demo';
        self::check(is_string($tenant)&&preg_match('/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/D',$tenant),403,'Brak dostępu do firmy.');
        if (isset($actor['tenants'])&&($actor['role']??'')==='admin') self::check(in_array($tenant,$actor['tenants'],true),403);
        if (isset($_GET['tenant'])) self::check($_GET['tenant']===$tenant,403);
        return $tenant;
    }
    public static function can(?array $actor,string $cap):bool {
        $role=$actor['role']??'guest';
        if ($role!=='guest' && empty($actor['sub'])) return false;
        $cfg=StudioDsl::full(self::tenant($actor));
        return in_array($cap,$cfg['roles'][$role]??[],true);
    }
    public static function guard(?array $actor,string ...$caps):void {
        foreach ($caps as $cap) self::check(self::can($actor,$cap),403,'Brak uprawnienia do tej czynności.');
    }
    public static function recent(array $actor):void {
        self::check(empty($actor['reviewer']),403,'Konto tylko do odczytu.');
        $age=time()-(int)($actor['step_up_at']??0);
        self::check($age>=-5&&$age<300,403,'Potwierdź tożsamość.');
    }
    public static function completedCount(array $actor):int {
        return StudioTrade::completedCount($actor);
    }
    public static function route(string $method,string $path,array $body,?array $actor):mixed {
        if(preg_match('~^/api/(core|apps)/([a-z]+)/([a-z0-9./-]+)$~D',$path,$m)){
            self::check($m[2]===site(),403,'Niewłaściwa platforma.');
            return StudioDsl::route($m[1],$m[3],$method,$body,$actor);
        }
        if(site()==='application'){
            if(preg_match('~^/api/studio/projects(?:/('.self::SLUG.')/versions/([1-9][0-9]{0,5})/(dsl|pwa|svgdoc|project))?$~D',$path,$m)){
                if (isset($m[1])&&$method==='GET') StudioRelease::download($actor,$m[1],(int)$m[2],$m[3]);
                if (!isset($m[1])&&$method==='GET') return StudioRelease::dashboard($actor);
                if (!isset($m[1])&&$method==='POST') return StudioRelease::publish($actor,$body,true);
                fail(405,'Niedozwolona metoda.');
            }
            if($method==='POST'&&$path==='/api/p1/releases')return StudioRelease::publish($actor,$body,false);
            if($method==='GET'&&preg_match('~^/api/p1/releases/('.self::SLUG.')$~D',$path,$m))return StudioRelease::inspect($actor,$m[1]);
            if($method==='POST'&&preg_match('~^/api/p1/releases/('.self::SLUG.')/control$~D',$path,$m))return StudioRelease::control($actor,$m[1],$body);
        }
        if(site()==='szybkawycena'){
            if(in_array($method,['GET','HEAD'],true)&&preg_match('~^/s/('.self::SLUG.')/app(/.*)?$~D',$path,$m)){
                if(!isset($m[2]))redirect('/s/'.$m[1].'/app/');
                StudioRelease::asset($m[1],substr($m[2],1)?:'index.html');
            }
            if(in_array($method,['GET','POST'],true)&&preg_match('~^/api/p1/shops/('.self::SLUG.')$~D',$path,$m)){
                return StudioTrade::handle($actor,$m[1],$method==='GET'?['action'=>'list']:$body);
            }
            if(in_array($method,['GET','POST'],true)&&preg_match('~^/shop-pay/('.self::SLUG.')/([a-f0-9]{64})$~D',$path,$m)){
                return StudioTrade::payment($method,$actor,$m[1],$m[2],$body);
            }
        }
        return null;
    }
}
