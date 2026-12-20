<?php
declare(strict_types=1);

/** Demo portal CLI pairing, compatible with the DSLLM device28 JSON flow. */
final class Device
{
    private const CLIENT = 'dsllm-cli';
    private const GRANT = 'urn:ietf:params:oauth:grant-type:device_code';
    private const ALPHABET = 'BCDFGHJKLMNPQRSTVWXZ23456789';
    private const TTL = 300;
    private const LIFE = 900;
    private const POLL = 3;
    private const HEADERS = [
        'Cache-Control'=>'no-store', 'Pragma'=>'no-cache', 'Referrer-Policy'=>'no-referrer', 'X-Frame-Options'=>'DENY',
    ];

    private static function enabled(): bool
    {
        return (getenv('SW_PROFILE')?:'demo')==='demo' && in_array(site(), ['wdrozenia','application','szybkawycena'],true);
    }

    private static function bucket(): string
    {
        return 'auth-devices/'.site().'/'.hash('sha256',origin());
    }

    private static function hash(string $purpose,string $value): string
    {
        return hash_hmac('sha256',$value,secret('device-34:'.$purpose.':'.origin()));
    }

    private static function randomToken(): string
    {
        return strtr(base64_encode(random_bytes(48)),'+/','-_');
    }

    private static function userCode(): string
    {
        $s='';
        for ($i=0;$i<8;$i++) $s.=self::ALPHABET[random_int(0,strlen(self::ALPHABET)-1)];
        return $s;
    }

    private static function current(array $record): bool
    {
        return $record['origin']===origin() && $record['exp']>time()
            && $record['actor']['tenant']==='demo'
            && $record['epoch']===Auth::epoch($record['actor']['sub']);
    }

    public static function actor(string $token): ?array
    {
        if (!self::enabled() || !preg_match('/\Adc_[a-zA-Z0-9_-]{64}\z/',$token)) return null;
        $record = store_read(self::bucket())['sessions'][self::hash('session',$token)] ?? null;
        if (!$record || !self::current($record)) return null;
        return array_replace($record['actor'],['device'=>true,'exp'=>$record['exp']]);
    }

    public static function route(string $method,string $path,array $body,?array $actor): mixed
    {
        if (!self::enabled() || !str_starts_with($path,'/auth/device')) return null;
        if ($method==='GET' && $path==='/auth/device') {
            respond(self::page($actor),'text/html; charset=utf-8',null,200,self::HEADERS);
        }
        if ($method==='GET' && $path==='/auth/device.js') {
            respond(self::script(),'application/javascript; charset=utf-8',null,200,self::HEADERS);
        }
        if ($method!=='POST' || !preg_match('~\A/auth/device/(start|approve|token|revoke)\z~',$path,$m)) return null;
        if (($_SERVER['HTTP_ORIGIN']??null)!==origin() || ($_SERVER['HTTP_X_DSLLM']??null)!=='1') {
            fail(403,'Wymagana jest zgoda z tej samej domeny.');
        }
        [$status,$payload]=self::request($m[1],$body,$actor);
        if ($status!==200) respond(json_data($payload),'application/json; charset=utf-8',null,$status,self::HEADERS);
        return $payload;
    }

    private static function request(string $action,array $body,?array $actor): array
    {
        $valid=match($action) {
            'start' => $body===['client_id'=>self::CLIENT],
            'approve' => count($body)===2 && is_bool($body['allow']??null) && is_string($body['user_code']??null) &&
                preg_match('/\A['.self::ALPHABET.']{4}-?['.self::ALPHABET.']{4}\z/i',trim($body['user_code'])),
            'token' => count($body)===3 && ($body['client_id']??null)===self::CLIENT &&
                ($body['grant_type']??null)===self::GRANT && is_string($body['device_code']??null) &&
                preg_match('/\A[a-zA-Z0-9_-]{64}\z/',$body['device_code']),
            'revoke' => count($body)===2 && ($body['client_id']??null)===self::CLIENT &&
                is_string($body['token']??null) && preg_match('/\Adc_[a-zA-Z0-9_-]{64}\z/',$body['token']),
            default=>false,
        };
        if (!$valid) fail(400,'Nieprawidłowe żądanie urządzenia.');
        if ($action==='approve') {
            $actor=require_actor($actor);
            if (isset($_SERVER['HTTP_AUTHORIZATION']) || !empty($actor['device']) ||
                ($actor['tenant']??null)!=='demo' || empty($actor['sub']) ||
                session_status()!==PHP_SESSION_ACTIVE || !isset($_COOKIE[session_name()]) ||
                ($_SESSION['actor']['sub']??null)!==$actor['sub'] || ($_SESSION['valid']??0)<=time() ||
                ($_SESSION['epoch']??null)!==Auth::epoch($actor['sub'])) {
                fail(403,'Zatwierdź kod w przeglądarce.');
            }
            Studio::recent($actor);
        }
        return store_update(self::bucket(),static function(array &$state) use($action,$body,$actor):array {
            $now=time();
            $state+=['pending'=>[],'sessions'=>[],'attempts'=>[]];
            $hash=$action==='token'?self::hash('pending',$body['device_code']):null;
            $expired=isset($state['pending'][$hash]) && $state['pending'][$hash]['exp']<=$now;
            foreach (['pending','sessions','attempts'] as $group) {
                foreach ($state[$group] as $id=>$row) if ($row['exp']<=$now) unset($state[$group][$id]);
            }
            if ($action==='start') {
                if (count($state['pending'])>=128) return [429,['error'=>'temporarily_unavailable']];
                $device=self::randomToken();
                do {
                    $pin=self::userCode();
                    $pinHash=self::hash('pin',$pin);
                } while (in_array($pinHash,array_column($state['pending'],'code'),true));
                $state['pending'][self::hash('pending',$device)]=[
                    'code'=>$pinHash,'exp'=>$now+self::TTL,'next'=>$now+self::POLL,'interval'=>self::POLL,'decision'=>null,
                ];
                return [200,[
                    'device_code'=>$device,'user_code'=>substr($pin,0,4).'-'.substr($pin,4),
                    'interval'=>self::POLL,'expires_in'=>self::TTL,'verification_uri'=>origin().'/auth/device',
                ]];
            }
            if ($action==='approve') {
                $who=self::hash('attempt',$actor['sub']);
                if (($state['attempts'][$who]['count']??0)>=6) return [429,['error'=>'temporarily_unavailable']];
                $pin=self::hash('pin',str_replace('-','',strtoupper(trim($body['user_code']))));
                $found=null;
                foreach ($state['pending'] as $k=>$pending) {
                    if ($pending['decision']===null && hash_equals($pending['code'],$pin)) $found=$k;
                }
                if ($found===null) {
                    $state['attempts'][$who]??=['count'=>0,'exp'=>$now+self::TTL];
                    ++$state['attempts'][$who]['count'];
                    return [400,['error'=>'invalid_user_code']];
                }
                unset($state['attempts'][$who]);
                $exp=min($now+self::LIFE, $_SESSION["valid"]);
                foreach (['exp','expires_at','valid_until'] as $key) {
                    if (isset($actor[$key]) && is_int($actor[$key]) && $actor[$key]>0) $exp=min($exp,$actor[$key]);
                }
                $grant=$body['allow']?[
                    'origin'=>origin(), 'exp'=>$exp, 'actor'=>$actor, 'epoch'=>$_SESSION['epoch'],
                ]:false;
                $state['pending'][$found]['decision']=$grant;
                return [200,['accepted'=>$body['allow']]];
            }
            if ($action==='revoke') {
                unset($state['sessions'][self::hash('session',$body['token'])]);
                return [200,['revoked'=>true]];
            }
            if ($expired) return [400,['error'=>'expired_token']];
            if (!isset($state['pending'][$hash])) return [400,['error'=>'invalid_grant']];
            $row=$state['pending'][$hash];
            $early=$row['next']>$now;
            if ($early || $row['decision']===null) {
                $row['interval']+=$early?5:0;
                $row['next']=$now+$row['interval'];
                $state['pending'][$hash]=$row;
                return [400,['error'=>$early?'slow_down':'authorization_pending']];
            }
            unset($state['pending'][$hash]);
            $grant=$row['decision'];
            if (!$grant || !self::current($grant)) return [400,['error'=>'access_denied']];
            $token='dc_'.self::randomToken();
            $state['sessions'][self::hash('session',$token)]=$grant;
            return [200,['access_token'=>$token,'token_type'=>'Bearer','expires_in'=>$grant['exp']-$now]];
        });
    }

    private static function page(?array $actor): string
    {
        $title='Połącz terminal DSLLM';
        $out='<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'.
            '<title>'.$title.'</title><link rel="stylesheet" href="/p0.css"><script defer src="/auth/device.js"></script></head>'.
            '<body><main style="max-width:34rem;margin:5vh auto;padding:1rem"><small>'.h(origin()).'</small><h1>'.$title.'</h1>'.
            '<p>Wpisz tylko kod wyświetlony w terminalu, który samodzielnie uruchamiasz. Nie zatwierdzaj kodu od innej osoby.</p>'.
            '<p>Przyznasz terminalowi uprawnienia konta na maksymalnie 15 minut. Dostęp zakończysz poleceniem logout.</p>';
        if (!$actor || $actor['role']==='guest') {
            $out.='<p><a target="_blank" rel="noopener" href="/auth/start">Zaloguj się</a> w nowej karcie. Następnie wróć tutaj i <a href="/auth/device">odśwież stronę</a>.</p>';
        } elseif (!empty($actor['reviewer']) || !empty($actor['device'])) {
            $out.='<p>Połączenie terminala wymaga aktywnej sesji właściciela konta w przeglądarce.</p>';
        } else {
            $out.='<p>Konto <strong>'.h($actor['sub'].' · '.$actor['role'].' · '.$actor['tenant']).'</strong></p>'.
                '<p><a target="_blank" rel="noopener" href="/auth/start?step_up=1">Potwierdź tożsamość w nowej karcie</a>. Wróć tutaj i w ciągu 5 minut wpisz kod terminala.</p>'.
                '<label for="code">Kod terminala</label><input id="code" maxlength="9" placeholder="BCDF-GHJK" autocomplete="off">'.
                '<div class="row"><button id="yes">Połącz terminal</button><button id="no">Odrzuć</button></div>'.
                '<p role="status" id="status"></p>';
        }
        return $out.'</main></body></html>';
    }

    private static function script(): string
    {
        return <<<'JS'
'use strict';
const byId=id=>document.getElementById(id);
async function submit(allow) {
    const user_code=byId('code').value.trim().toUpperCase();
    const status=byId('status');
    if (!/^[BCDFGHJKLMNPQRSTVWXZ23456789]{4}-?[BCDFGHJKLMNPQRSTVWXZ23456789]{4}$/.test(user_code)) {
        status.textContent='Sprawdź kod z terminala.';
        return;
    }
    byId('yes').disabled=byId('no').disabled=true;
    try {
        const response=await fetch('/auth/device/approve',{method:'POST',
            headers:{'Content-Type':'application/json','X-DSLLM':'1'},
            body:JSON.stringify({user_code,allow})});
        if (!response.ok) throw Error();
        status.textContent=allow?'Zgoda zapisana. Wróć do terminala.':'Odrzucono dostęp.';
        byId('code').value='';
    } catch {
        byId('yes').disabled=byId('no').disabled=false;
        status.textContent='Sprawdź kod i potwierdź ponownie tożsamość na tym samym koncie.';
    }
}
byId('yes')?.addEventListener('click',()=>submit(true));
byId('no')?.addEventListener('click',()=>submit(false));
JS;
    }
}
