<?php
declare(strict_types=1);

/** Read adapter for previously issued clients. All credentials remain in the main auth broker. */
final class Legacy {
    private const PREFIX='/api/v1/';
    private const REVISION=1;
    private const MODULES=['buy','design','edit','track'];
    private const EVENTS=['visit','search','edit','quote','save','error','share','import','export','offer','bid','accept','paid','partner'];
    private const STAFF=['admin','form','integration','publish'];

    public static function route(string $method,string $path,array $body,?array $actor):mixed {
        if (site()!=='szybkawycena' || !str_starts_with($path,self::PREFIX)) return null;
        $op=substr($path,strlen(self::PREFIX));
        if ($method==='GET' && $op==='customer/personauth/start') {
            // Accessed by browser navigation. Never reflect a user URL to Location.
            $next=$_GET['return_to']??'';
            if (!is_string($next) || !preg_match('~^/s/([a-z0-9-]{3,32})/(?:app/(?:index\.html)?)?$~D',$next,$match)
                || !in_array($match[1],Studio::PROFILES,true)) fail(400,'Nieznana strona logowania.');
            redirect('/auth/start?shop='.$match[1],302);
        }
        if (($_SERVER['HTTP_X_SW21']??'')!=='1') fail(403,'Brak nagłówka interfejsu.');
        $slug=$_SERVER['HTTP_X_TENANT']??'';
        if (!in_array($slug,Studio::PROFILES,true)) fail(404,'Nie ma takiego wydania.');
        if (isset($_GET['tenant']) || isset($_GET['slug'])) fail(400,'Wybierz firmę wyłącznie nagłówkiem X-Tenant.');
        if ($method==='POST' && $op==='stats/events') return self::record($slug,$body,$actor);
        if ($method!=='GET' && !($method==='POST' && $op==='estimate')) self::migrated();
        $demo=(getenv('SW_PROFILE')?:'demo')==='demo';
        $cfg=StudioPackages::shipped($slug);
        if ($cfg['slug']!==$slug || $cfg['version']!=='34.0.0') fail(409,'Sprawdź wersję pakietu.');
        $brand=array_intersect_key($cfg,array_flip(['name','color','tagline','industry']))+['logo'=>''];
        switch ($op) {
            case 'estimate':
                if ($method!=='POST') fail(405,'Wycena wymaga POST.');
                self::validateJson($body,8192);
                return LegacyEstimate::quote($cfg['visible_ids'],$body);
            case 'health': return ['ok'=>true,'version'=>$cfg['version'],'demo'=>$demo,'mocks'=>$demo,'payments'=>$demo?'mock':'disabled'];
            case 'ask/status': return ['model'=>false,'vision'=>false];
            case 'speech/status': return ['enabled'=>false,'notice'=>'Dostępna jest obsługa mowy w zgodnej przeglądarce.'];
            case 'experience':
                return ['revision'=>self::REVISION,'brand'=>$brand,'modules'=>self::MODULES,'visible_ids'=>$cfg['visible_ids'],
                    'views'=>['catalog','editor','quotes','price'],
                    'fields'=>['params','materials','title','template_id','material','price','quality','warehouse','days','detail','amount_minor'],
                    'permissions'=>['edit'],'limit'=>max(3,count($cfg['visible_ids'])),'projects'=>0];
            case 'integration/experience':
                return ['case'=>$cfg['process'],'steps'=>['Projekt','Wycena','Zamówienie','Realizacja'],'offers'=>'off'];
            case 'templates':
                if (isset($_GET['manage']) && !in_array($_GET['manage'],['0','false'],true)) self::migrated();
                return ['items'=>LegacyEstimate::templates($cfg['visible_ids'])];
            case 'customer/providers':
                return ['local'=>false,'personauth'=>true];
            case 'customer/session':
                if (($actor['role']??'guest')==='guest' && in_array($_GET['optional']??'',['true','1'],true)) {
                    respond('null','application/json; charset=utf-8');
                }
                $a=self::principal($actor,'customer');
                return ['id'=>$a['sub'],'email'=>$a['email']??'','verified'=>($a['email_verified']??false)===true];
            case 'session':
                $a=self::merchant($actor,$slug);
                return ['slug'=>$slug,'email'=>$a['email']??'','config'=>$brand+['modules'=>self::MODULES,'embed_origins'=>[],'custom_domain'=>''],'revision'=>self::REVISION];
            case 'stats/report':
                self::merchant($actor,$slug);
                return self::report($slug,$brand);
            default: self::migrated();
        }
    }

    private static function migrated():never {
        fail(410,'Ten interfejs przeniesiono. Użyj /auth, /api/p1/projects, /api/p1/commerce lub /api/p1/studio.','LEGACY_MIGRATED');
    }

    private static function principal(?array $actor,string $role):array {
        $a=require_actor($actor,$role);
        if (($a['tenant']??'')!=='demo' || empty($a['sub'])) fail(403,'Brak dostępu do wydania.');
        return $a;
    }

    private static function merchant(?array $actor,string $slug):array {
        $a=self::principal($actor,'business');
        $definition=json_decode(file_get_contents(APP_ROOT.'/resources/commerce/purchase33.dsl.json'),true,32,JSON_THROW_ON_ERROR);
        $org=$definition['stores'][$slug]['org']??null;
        if (!$org || $org!==($a['org_id']??null)) fail(403,'Ta firma nie ma dostępu do wydania.');
        return $a;
    }

    private static function today():DateTimeImmutable {
        return new DateTimeImmutable('today',new DateTimeZone('Europe/Warsaw'));
    }

    private static function key(string $slug):string {
        return 'legacy/'.((getenv('SW_PROFILE')?:'demo')==='demo'?'demo':'external').'/'.$slug.'/stats';
    }

    private static function validateJson(array $body,int $limit):void {
        $mime=strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]));
        if ($mime!=='application/json') fail(415,'Wymagany JSON.');
        if ($_GET || ($_SERVER['QUERY_STRING']??'')!=='') fail(400,'Usuń parametry adresu.');
        if (($_SERVER['HTTP_ORIGIN']??'')!==origin() || ($_SERVER['HTTP_SEC_FETCH_SITE']??'same-origin')!=='same-origin') fail(403,'Obca domena.');
        if ((int)($_SERVER['CONTENT_LENGTH']??0)>$limit || strlen(json_data($body))>$limit) fail(413,'Zbyt duży komunikat.');
    }

    private static function record(string $slug,array $body,?array $actor):array {
        self::validateJson($body,256);
        $event=$body['event']??null;
        $staff=in_array($event,self::STAFF,true);
        if (count($body)!==3 || ($body['consent']??null)!==true || !is_int($body['revision']??null)
            || (!$staff && !in_array($event,self::EVENTS,true))) fail(422,'Wymagana zgoda, numer rewizji i dozwolony kod.');
        if ($staff) self::merchant($actor,$slug);
        if ($body['revision']!==self::REVISION) fail(409,'Wersja wdrożenia się zmieniła.');
        $now=self::today();
        $today=$now->format('Y-m-d');
        $cutoff=$now->modify('-179 days')->format('Y-m-d');
        store_update(self::key($slug),static function(array &$rows) use ($today,$cutoff,$event,$staff) {
            foreach (array_keys($rows) as $day) if ($day<$cutoff) unset($rows[$day]);
            $n=$rows[$today][$event]??0;
            if (!$staff && !in_array($event,['visit','partner'],true)) {
                $parent=$event==='quote'?'edit':'visit';
                if ($n>=($rows[$today][$parent]??0)) return;
            }
            $rows[$today][$event]=min(100000,$n+1);
        });
        if (PHP_SAPI!=='cli') respond('{"ok":true}','application/json; charset=utf-8',null,202);
        return ['ok'=>true];
    }

    private static function report(string $slug,array $brand):array {
        $days=$_GET['days']??'30';
        if (!is_string($days) || !preg_match('/^(?:[1-9]|[1-8][0-9]|90)$/D',$days)) fail(422,'Wybierz od 1 do 90 dni.');
        $today=self::today();
        $through=$_GET['through']??$today->format('Y-m-d');
        if (!is_string($through) || !preg_match('/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/D',$through)) fail(422,'Sprawdź datę.');
        $end=DateTimeImmutable::createFromFormat('!Y-m-d',$through,$today->getTimezone());
        if (!$end || $end->format('Y-m-d')!==$through || $end>$today) fail(422,'Sprawdź datę końcową.');
        $first=$end->modify('-'.((int)$days-1).' days');
        if ($first<$today->modify('-179 days')) fail(422,'Wybierz pełny zakres w ostatnich 180 dniach.');
        $start=$first->format('Y-m-d');
        $counts=array_fill_keys([...self::EVENTS,...self::STAFF],0);
        $daily=[];
        $rows=store_read(self::key($slug));
        ksort($rows);
        foreach ($rows as $day=>$events) {
            if ($day<$start || $day>$through) continue;
            $daily[]=['day'=>$day,'revision'=>self::REVISION,'counts'=>$events];
            foreach ($events as $code=>$n) $counts[$code]+=$n;
        }
        $rates=[];
        foreach (['edit','quote','save','paid'] as $code) $rates[$code]=$counts['visit']?round(100*$counts[$code]/$counts['visit'],3):null;
        $suggestions=[];
        if ($counts['visit']>=30) {
            $lost=$counts['visit']-$counts['edit'];
            $miss=$counts['edit']-$counts['quote'];
            if ($lost>=$miss && 4*$lost>=$counts['visit']) {
                $reason='Wejścia bez otwarcia kreatora wyniosły '.$lost.'.';
                $goal='Więcej otwarć kreatora';
                $text='Wybierz wzór i otwórz kreator, aby sprawdzić wycenę.';
            } elseif ($counts['edit'] && 4*$miss>=$counts['edit']) {
                $reason='Otwarcia bez wyceny wyniosły '.$miss.'.';
                $goal='Więcej udanych wycen';
                $text='Ustaw parametry i sprawdź wynik wyceny przed zapisaniem projektu.';
            }
            if (isset($text) && $text!==$brand['tagline']) $suggestions[]=['goal'=>$goal,'reason'=>$reason,'patch'=>['brand'=>['tagline'=>$text]]];
        }
        return ['version'=>1,'start'=>$start,'through'=>$through,'timezone'=>'Europe/Warsaw','active'=>self::REVISION,'minimum'=>30,
            'variants'=>[['revision'=>self::REVISION,'counts'=>$counts,'percent_of_visits'=>$rates]],
            'daily'=>$daily,'adoption'=>null,'suggestions'=>$suggestions];
    }
}
