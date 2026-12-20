<?php
declare(strict_types=1);
/** HTTP checks from the subscription account. No login, checkout or redirect following. */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
umask(0077);
ini_set('display_errors','0');
require __DIR__.'/Installer.php';

function web35(string $url, int $limit = 2097152): string {
    $context = stream_context_create([
        'http'=>['timeout'=>10, 'method'=>'GET', 'follow_location'=>0, 'ignore_errors'=>true,
                 'header'=>"Accept-Encoding: identity\r\nCache-Control: no-cache\r\nConnection: close\r\n"],
        'ssl'=>['verify_peer'=>true, 'verify_peer_name'=>true],
    ]);
    $raw = @file_get_contents($url, false, $context, 0, $limit + 1);
    $headers = $http_response_header ?? [];
    if (!is_string($raw) || strlen($raw)>$limit || !preg_match('~^HTTP/\S+ 200(?: |$)~',$headers[0]??'')) {
        throw new RuntimeException("Brak poprawnej odpowiedzi z $url. Sprawdź HTTPS, limity, reguły nginx i obsługę ścieżek w PHP.");
    }
    return $raw;
}

try {
    if ($argc!==2 || !str_starts_with($argv[1],'--target=/')) {
        throw new InvalidArgumentException('Użycie: php verify-web.php --target=/pełna/ścieżka/dsllm');
    }
    // Keep the release lock while inspecting the URLs loaded by the already verified app.
    $installer=new Installer35(['probe',$argv[1]]);
    $installer->run();
    $sites=origins();
    foreach (['wdrozenia','application','szybkawycena'] as $site) {
        foreach (['/','/p0.css','/p0.js'] as $path) {
            if (strlen(web35($sites[$site].$path))<100) throw new RuntimeException("Pusty zasób $site $path");
        }
        echo "PASS $site · strona i zasoby\n";
    }
    $origin=$sites['szybkawycena'];
    $integrity=json_decode(file_get_contents(APP_ROOT.'/resources/studio/pwa-integrity.json'),true,32,JSON_THROW_ON_ERROR);
    foreach (Studio::PROFILES as $slug) {
        $base=$origin.'/s/'.$slug.'/app/';
        if (count($integrity[$slug])!==8) throw new RuntimeException('Niepełny manifest');
        foreach($integrity[$slug] as $file=>$digest) {
            $asset=web35($base.($file==='index.html'?'':$file));
            if(!hash_equals($digest,hash('sha256',$asset))) {
                throw new RuntimeException("Niezgodna treść $slug/$file. Sprawdź kierowanie do index.php i pamięć podręczną.");
            }
        }
        $html=web35($origin.'/zakupy/'.$slug);
        if (!hash_equals(hash_file('sha256',APP_ROOT.'/resources/ui/commerce33.html'),hash('sha256',$html))) {
            throw new RuntimeException("Niepoprawny widok zakupów $slug.");
        }
        $response=json_decode(web35($origin.'/api/p1/commerce/'.$slug.'/catalog'),true,32,JSON_THROW_ON_ERROR);
        if (count($response['items']??[])<1) throw new RuntimeException("Brak katalogu $slug");
        echo "PASS $slug · zakup, katalog, PWA 8/8 SHA-256\n";
    }
    echo "WEB35 PASS · 4 domeny, 3 aplikacje, 24 zasoby PWA\n";
} catch(Throwable $e) {
    fwrite(STDERR,"WEB35 STOP · ".$e->getMessage()."\n");
    exit(1);
}
