<?php
declare(strict_types=1);
/** Standalone PHP CLI client. No access to application server files or keys is required. */
if (PHP_SAPI!=='cli') exit(1);
umask(0077);
ini_set('display_errors','0');
ini_set('zend.exception_ignore_args','1');

final class DeviceCli
{
    private const NAME='dsllm-cli';
    private const MAX=8388608;
    private string $session;

    public function __construct(private string $url,private ?string $ca=null)
    {
        if (!preg_match('~\A(?:http://(?:localhost|127\.0\.0\.1):[0-9]{1,5}|https://[a-z0-9][a-z0-9.-]*(?::[0-9]{1,5})?)\z~D',$url)
            || parse_url($url)===false || parse_url($url, PHP_URL_PORT)===0) {
            throw new RuntimeException('Wymagany adres HTTPS portalu albo lokalny adres HTTP z numerem portu.');
        }
        if ($ca!==null && (!is_file($ca) || !is_readable($ca))) throw new RuntimeException('Nie można odczytać zaufanego CA.');
        $home=getenv('DSLLM_DEVICE_HOME') ?: (getenv('HOME') ? rtrim(getenv('HOME'),'/').'/.dsllm34' : '');
        if (!str_starts_with($home,'/') || $home==='/' || is_link($home) || (!is_dir($home) && !@mkdir($home,0700))) {
            throw new RuntimeException('Ustaw DSLLM_DEVICE_HOME na osobny katalog prywatny.');
        }
        if (realpath($home)!==$home || (fileperms($home)&0077) ||
            (function_exists('posix_geteuid') && fileowner($home)!==posix_geteuid())) {
            throw new RuntimeException('Katalog terminala wymaga właściciela użytkownika i praw 0700.');
        }
        $this->session=$home.'/'.hash('sha256',$url).'.session';
        if (is_link($this->session) || (file_exists($this->session) && (
            !is_file($this->session) || (fileperms($this->session)&0077) || filesize($this->session)>4096 ||
            (function_exists('posix_geteuid') && fileowner($this->session)!==posix_geteuid())))) {
            throw new RuntimeException('Nieprawidłowy plik sesji.');
        }
    }

    private function request(string $path,?string $body=null,?string $token=null,bool $poll=false): array
    {
        $headers=['Accept: application/json','Origin: '.$this->url,'X-DSLLM: 1','Connection: close'];
        if ($token!==null) $headers[]='Authorization: Bearer '.$token;
        if ($body!==null) $headers[]='Content-Type: application/json';
        $options=['http'=>['method'=>$body===null?'GET':'POST', 'header'=>implode("\r\n",$headers),
            'content'=>$body??'', 'timeout'=>20, 'follow_location'=>0, 'max_redirects'=>0,'ignore_errors'=>true],
            'ssl'=>['verify_peer'=>true,'verify_peer_name'=>true,'allow_self_signed'=>false]];
        if ($this->ca!==null) $options['ssl']['cafile']=$this->ca;
        $raw=@file_get_contents($this->url.$path,false,stream_context_create($options),0,self::MAX+1);
        $lines=function_exists('http_get_last_response_headers') ? http_get_last_response_headers() : ($http_response_header??[]);
        if (!is_string($raw) || strlen($raw)>self::MAX || !preg_match('/^HTTP\/\S+ (\d{3})/',$lines[0]??'',$match)) {
            throw new RuntimeException('Nie można odczytać odpowiedzi. Sprawdź adres, certyfikat, allow_url_fopen i dostępność serwera.');
        }
        $status=(int)$match[1];
        if ($status!==200 && !($poll && $status===400)) throw new RuntimeException('Odpowiedź HTTP '.$status.'. Sprawdź uprawnienia i sesję.');
        $data=json_decode($raw,true,96,JSON_THROW_ON_ERROR);
        if (!is_array($data)) throw new RuntimeException('Wymagany JSON z obiektem albo tablicą.');
        return $data;
    }

    private function auth(string $action,array $fields=[]): array
    {
        return $this->request('/auth/device/'.$action,json_encode(['client_id'=>self::NAME]+$fields,JSON_THROW_ON_ERROR),null,$action==='token');
    }

    private function read(bool $allowExpired=false): string
    {
        if (!is_file($this->session)) throw new RuntimeException('Użyj najpierw login.');
        $session=json_decode(file_get_contents($this->session),true,4,JSON_THROW_ON_ERROR);
        if (($session['origin']??null)!==$this->url || !is_string($session['token']??null) ||
            !preg_match('/^dc_[a-zA-Z0-9_-]{64}$/D',$session['token'])) throw new RuntimeException('Nieprawidłowa sesja terminala.');
        if (!$allowExpired && ($session['exp']??0)<=time()) throw new RuntimeException('Sesja wygasła. Wykonaj logout i login.');
        return $session['token'];
    }

    public function login(): void
    {
        if (file_exists($this->session)) throw new RuntimeException('Wykonaj najpierw logout dla bieżącego portalu.');
        $start=$this->auth('start');
        if (($start['verification_uri']??'')!==$this->url.'/auth/device' ||
            !preg_match('/^[A-Z0-9]{4}-[A-Z0-9]{4}$/D',$start['user_code']??'') ||
            !preg_match('/^[a-zA-Z0-9_-]{64}$/D',$start['device_code']??'') ||
            ($start['expires_in']??null)!==300 || ($start['interval']??null)!==3) {
            throw new RuntimeException('Nieprawidłowy początek parowania.');
        }
        echo "Otwórz ".$start['verification_uri']."\nZaloguj się, potwierdź tożsamość na tym samym koncie i przepisz kod ".$start['user_code']."\n";
        $deadline=time()+$start['expires_in'];
        $interval=$start['interval'];
        while (time()+$interval<=$deadline) {
            sleep($interval);
            $result=$this->auth('token',[
                'device_code'=>$start['device_code'],'grant_type'=>'urn:ietf:params:oauth:grant-type:device_code',
            ]);
            $status=$result['error']??'';
            if ($status==='authorization_pending') continue;
            if ($status==='slow_down') { $interval+=5;continue; }
            $token=$result['access_token']??'';
            $lifetime=$result['expires_in']??0;
            if ($status!=='' || !preg_match('/^dc_[a-zA-Z0-9_-]{64}$/D',$token) ||
                ($result['token_type']??null)!=='Bearer' || !is_int($lifetime) || $lifetime<=0 || $lifetime>900) {
                throw new RuntimeException('Odmówiono dostępu albo kod wygasł.');
            }
            $data=json_encode(['origin'=>$this->url,'exp'=>time()+$lifetime,'token'=>$token],JSON_THROW_ON_ERROR);
            $out=@fopen($this->session,'xb');
            $success=$out && fwrite($out,$data)===strlen($data) && fflush($out) && fsync($out);
            if ($out) fclose($out);
            if (!$success) {
                if ($out) @unlink($this->session);
                $this->auth('revoke',['token'=>$token]);
                throw new RuntimeException('Błąd zapisu lokalnej sesji.');
            }
            echo "Terminal połączony. Pozostało ".$lifetime." s.\n";
            return;
        }
        throw new RuntimeException('Kod wygasł.');
    }

    public function status(): void
    {
        $me=$this->request('/auth/me',null,$this->read());
        $a=$me['actor']??[];
        if (empty($a['device'])) throw new RuntimeException('Sesja została odwołana. Wykonaj logout i login.');
        echo json_encode(array_intersect_key($a,array_flip(['role','sub','tenant','exp'])),JSON_THROW_ON_ERROR)."\n";
    }

    public function api(string $method,string $path): void
    {
        if (!preg_match('~\A/api/[a-zA-Z0-9/_-]+(?:\?[a-zA-Z0-9_=&.%+-]+)?\z~',$path) ||
            str_contains($path,'//') || strlen($path)>1400) throw new RuntimeException('Wymagana ścieżka /api/… na wybranym portalu.');
        $body=null;
        if ($method==='post') {
            $body=stream_get_contents(STDIN,self::MAX+1);
            if ($body===false || strlen($body)>self::MAX || !is_object(json_decode($body,false,64,JSON_THROW_ON_ERROR))) {
                throw new RuntimeException('Przekaż obiekt JSON na standardowe wejście.');
            }
        }
        echo json_encode($this->request($path,$body,$this->read()),JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR)."\n";
    }

    public function logout(): void
    {
        if (!is_file($this->session)) { echo "Brak lokalnej sesji.\n";return; }
        $result=$this->auth('revoke',['token'=>$this->read(true)]);
        if (($result['revoked']??false)!==true || !unlink($this->session)) throw new RuntimeException('Powtórz logout.');
        echo "Sesja terminala zakończona.\n";
    }
}

if (realpath($_SERVER['SCRIPT_FILENAME']??'')===__FILE__) {
    try {
        $url=getenv('DSLLM_DEVICE_URL') ?: 'http://127.0.0.1:8413';
        $ca=null; $args=[];
        foreach (array_slice($argv,1) as $arg) {
            if (str_starts_with($arg,'--url=')) $url=rtrim(substr($arg,6),'/');
            elseif (str_starts_with($arg,'--ca=')) $ca=substr($arg,5);
            else $args[]=$arg;
        }
        $method=$args[0]??'';
        if (!in_array($method,['login','status','logout','get','post'],true) ||
            count($args)!==(in_array($method,['get','post'],true)?2:1)) {
            echo "php bin/device.php [--url=ADRES] [--ca=PLIK] login | status | logout | get /api/… | post /api/…\n";
            exit($method===''||$method==='--help'?0:2);
        }
        $cli=new DeviceCli($url,$ca);
        if ($method==='get' || $method==='post') $cli->api($method,$args[1]);
        else $cli->$method();
    } catch (Throwable $e) {
        fwrite(STDERR,($e instanceof RuntimeException?$e->getMessage():'Sprawdź dane wejściowe lub środowisko PHP.')."\n");
        exit(1);
    }
}
